const { Client, Collection, GatewayIntentBits } = require('discord.js');
const { Player } = require('discord-player');
const { YoutubeExtractor } = require('discord-player-youtubei');
const { SpotifyExtractor } = require('discord-player-spotify');
const { DeezerExtractor, NodeDecryptor } = require('discord-player-deezer');
const { initDeezerApi } = require('gerdur-core');
const fs = require('node:fs');
const process = require('node:process');
const path = require('node:path');
const { token, deezerDecryptionKey, deezerARL } = require('./config.json');
const { activeSession } = require('./utils/cache/session');


const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates] });
const player = new Player(client);

async function loadPlayerExtractors() {
	await player.extractors.register(SpotifyExtractor);
	await player.extractors.register(YoutubeExtractor, {
		bridge: 'yt-music',
		createQuery: (track) => `${track.title} by ${track.author}`,
	});
	await player.extractors.register(DeezerExtractor, {
		decryptionKey: deezerDecryptionKey,
		arl: deezerARL,
		decryptor: NodeDecryptor,
	});
	await initDeezerApi(deezerARL);
}

client.commands = new Collection();

const foldersPath = path.join(__dirname, 'commands');
const commandFolders = fs.readdirSync(foldersPath);

for (const folder of commandFolders) {
	const commandsPath = path.join(foldersPath, folder);
	const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));
	for (const file of commandFiles) {
		const filePath = path.join(commandsPath, file);
		const command = require(filePath);
		if ('data' in command && 'execute' in command) {
			client.commands.set(command.data.name, command);
		}
		else {
			console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
		}
	}
}

const eventsFoldersPath = path.join(__dirname, 'events');
const eventsFolders = fs.readdirSync(eventsFoldersPath);

for (const folder of eventsFolders) {
	const eventsPath = path.join(eventsFoldersPath, folder);
	const eventFiles = fs.readdirSync(eventsPath).filter((file) => file.endsWith('.js'));
	for (const file of eventFiles) {
		const filePath = path.join(eventsPath, file);
		const event = require(filePath);
		const run = (...args) => Promise.resolve().then(() => event.execute(...args)).catch(console.error);
		if (event.once) {
			client.once(event.name, run);
		}
		else {
			client.on(event.name, run);
		}
	}
}

player.events.on('playerFinish', (queue) => {
	if (queue.isEmpty()) {
		queue.delete();
	}
});

player.events.on('queueDelete', (queue) => {
	activeSession.set(queue.guild.id, 'inactive');
});

/*
	The extractors must be ready before the first `/play`, and both steps have to be
	caught: otherwise a rejected promise here takes the bot down on startup.
*/
loadPlayerExtractors()
	.catch((error) => console.error('Could not load the player extractors:', error))
	.then(() => client.login(token))
	.catch((error) => {
		console.error('Could not log in to Discord:', error);
		process.exit(1);
	});