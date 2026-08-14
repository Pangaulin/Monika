const { useMainPlayer } = require('discord-player');
const { Events, Client, ActivityType } = require('discord.js');
const { DefaultExtractors, SoundCloudExtractor } = require('@discord-player/extractor');
const { SpotifyExtractor } = require('discord-player-spotify');
const { YoutubeExtractor } = require('discord-player-youtubei');
const { DeezerExtractor, NodeDecryptor } = require('discord-player-deezer');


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