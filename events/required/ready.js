const { Events, ActivityType } = require('discord.js');

module.exports = {
	name: Events.ClientReady,
	once: true,
	/**
	 * @param { import('discord.js').Client } client
	 */
	async execute(client) {
		client.user.setStatus('dnd');
		client.user.setActivity('Doki Doki Literature Club!', {
			type: ActivityType.Playing,
		});
		console.log(`Logged in as ${client.user.tag}`);
	},
};
