const { Events } = require('discord.js');
const shuffleCommand = require('../../commands/music/shuffle.js');

module.exports = {
	name: Events.InteractionCreate,
	async execute(interaction) {
		if (!interaction.isButton() || interaction.customId !== 'shuffle') {
			return;
		}

		return shuffleCommand.execute(interaction);
	},
};
