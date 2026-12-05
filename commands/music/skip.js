const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { activeSession } = require('../../utils/cache/session');
const { newEmbed } = require('../../utils/embed');
const { useQueue } = require('discord-player');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('skip')
		.setDescription('Skip the current track')
		.setDMPermission(false),
	/**
	 * @param { import('discord.js').CommandInteraction } interaction
	 */
	execute(interaction) {
		const guildId = interaction.guild.id;
		const memberVoiceChannel = interaction.member.voice.channel;

		if (!memberVoiceChannel) {
			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('Not in a voice channel')
				.setDescription('Join a voice channel first, then try again.');

			return interaction.reply({
				embeds: [reply],
				flags: [MessageFlags.Ephemeral],
			});
		}

		if (!activeSession.get(guildId) || activeSession.getState(guildId) === 'inactive') {
			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('Nothing to skip')
				.setDescription('Nothing is playing right now.');

			return interaction.reply({
				embeds: [reply],
				flags: [MessageFlags.Ephemeral],
			});
		}

		if (memberVoiceChannel !== interaction.guild.members.me.voice.channel) {
			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('Not my voice channel')
				.setDescription('Only someone listening from my voice channel can skip a track.');

			return interaction.reply({
				embeds: [reply],
				flags: [MessageFlags.Ephemeral],
			});
		}

		const queue = useQueue(guildId);

		if (!queue) {
			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('Playback already stopped')
				.setDescription('There is no queue anymore, use `/play` to start some music.');

			return interaction.reply({
				embeds: [reply],
				flags: [MessageFlags.Ephemeral],
			});
		}

		const reply = EmbedBuilder.from(newEmbed)
			.setTitle('Track skipped')
			.setDescription('Moving on to the next track.');

		if (queue.getSize() === 0) {
			reply.setDescription('The queue is empty, so playback has stopped.');
		}

		queue.node.skip();

		return interaction.reply({
			embeds: [reply],
			flags: [MessageFlags.Ephemeral],
		});
	},
};
