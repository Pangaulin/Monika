const { Events } = require('discord.js');
const skipCommand = require('../../commands/music/skip.js');

module.exports = {
	name: Events.InteractionCreate,
	async execute(interaction) {
		if (!interaction.isButton() || interaction.customId !== 'skip') {
			return;
		}

		return skipCommand.execute(interaction);
	},
};
