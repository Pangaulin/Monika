const { Events } = require('discord.js');
const { activeSession } = require('../../utils/cache/session.js');
const pauseCommand = require('../../commands/music/pause.js');
const resumeCommand = require('../../commands/music/resume.js');

module.exports = {
	name: Events.InteractionCreate,
	async execute(interaction) {
		if (!interaction.isButton() || interaction.customId !== 'pauseAndResume') {
			return;
		}

		const state = activeSession.getState(interaction.guild.id);
		const command = state === 'paused' ? resumeCommand : pauseCommand;

		return command.execute(interaction);
	},
};