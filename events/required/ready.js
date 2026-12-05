const { Events, ActivityType } = require('discord.js');

module.exports = {
	name: Events.ClientReady,
	once: true,
	/**
	 * @param { import('discord.js').Client } client
	 */
	async execute(client) {
		client.user.setStatus('dnd');
		client.user.setActivity('Joue à chercher le snap d\'Alexiayaya', {
			type: ActivityType.Playing,
		});
		console.log(`Logged in as ${client.user.tag}`);
	},
};
