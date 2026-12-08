const { useTimeline } = require('discord-player');
const { EmbedBuilder, SlashCommandBuilder, MessageFlags, InteractionContextType } = require('discord.js');
const { newEmbed } = require('../../utils/embed');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('pause')
		.setDescription('Pause the current track')
		.setContexts(InteractionContextType.Guild),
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

		if (interaction.member.voice.channel !== interaction.guild.members.me.voice.channel) {
			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('Not my voice channel')
				.setDescription('Only someone listening from my voice channel can pause the playback.');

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

		if (timeline.paused) {
			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('Nothing to pause')
				.setDescription('The player is already paused, use `/resume` to keep the music going.');

			return interaction.reply({
				embeds: [reply],
				flags: [MessageFlags.Ephemeral],
			});
		}

		timeline.pause();
		const reply = EmbedBuilder.from(newEmbed)
			.setTitle('Playback paused')
			.setDescription('The current track is on hold, use `/resume` when you’re ready.');

		return interaction.reply({
			embeds: [reply],
			flags: [MessageFlags.Ephemeral],
		});
	},
};
