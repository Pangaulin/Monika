const { useMainPlayer } = require('discord-player');
const { Events, Client, ActivityType } = require('discord.js');
const { SoundCloudExtractor } = require('@discord-player/extractor');
const { YoutubeExtractor } = require('discord-player-youtubei');


module.exports = {
	name: Events.ClientReady,
	once: true,
	/**
	 * @param { Client } client 
	 */
	async execute(client) {
		client.user.setPresence({
			activities: [{
				name: "Playing some piano",
				type: ActivityType.Playing
			}],
			status: 'idle'
		});

		const player = useMainPlayer();
		await player.extractors.register(YoutubeExtractor);
		await player.extractors.register(SoundCloudExtractor)

		console.log(`Ready! Logged in as ${client.user.tag}`);
	},
};