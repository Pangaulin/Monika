const { useTimeline } = require('discord-player');
const { EmbedBuilder, SlashCommandBuilder, MessageFlags } = require('discord.js');
const { activeSession } = require('../../utils/cache/session');
const { newEmbed } = require('../../utils/embed');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('resume')
		.setDescription('Resume the current track')
		.setDMPermission(false),
	/**
	 * @param { import('discord.js').CommandInteraction } interaction
	 */
	execute(interaction) {
		const guildId = interaction.guild.id;
		const memberVoiceChannel = interaction.member.voice.channel;
		const timeline = useTimeline({ node: guildId });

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
				.setTitle('Nothing to resume')
				.setDescription('There is no paused playback to resume.');

			return interaction.reply({
				embeds: [reply],
				flags: [MessageFlags.Ephemeral],
			});
		}

		if (interaction.member.voice.channel !== interaction.guild.members.me.voice.channel) {
			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('Not my voice channel')
				.setDescription('Only someone listening from my voice channel can resume the playback.');

			return interaction.reply({
				embeds: [reply],
				flags: [MessageFlags.Ephemeral],
			});
		}

		if (activeSession.getState(guildId) === 'playing') {
			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('Nothing to resume')
				.setDescription('A track is already playing, use `/pause` if you want to stop it.');

			return interaction.reply({
				embeds: [reply],
				flags: [MessageFlags.Ephemeral],
			});
		}

		if (!timeline) {
			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('Playback already stopped')
				.setDescription('There is no player running anymore, use `/play` to start some music.');

			return interaction.reply({
				embeds: [reply],
				flags: [MessageFlags.Ephemeral],
			});
		}

		timeline.resume();
		activeSession.set(guildId, 'playing');

		const reply = EmbedBuilder.from(newEmbed)
			.setTitle('Playback resumed')
			.setDescription('The music is playing again, enjoy!');

		return interaction.reply({
			embeds: [reply],
			flags: [MessageFlags.Ephemeral],
		});
	},
};
