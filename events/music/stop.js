const { Events } = require('discord.js');
const stopCommand = require('../../commands/music/stop.js');

module.exports = {
	name: Events.InteractionCreate,
	async execute(interaction) {
		if (!interaction.isButton() || interaction.customId !== 'stop') {
			return;
		}

		return stopCommand.execute(interaction);
	},
};