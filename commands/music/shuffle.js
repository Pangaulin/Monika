const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { activeSession } = require('../../utils/cache/session');
const { newEmbed } = require('../../utils/embed');
const { useQueue } = require('discord-player');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('shuffle')
		.setDescription('Shuffle the current queue')
		.setDMPermission(false),
	/**
	 * @param { import('discord.js').CommandInteraction } interaction
	 */
	execute(interaction) {
		const memberVoiceChannel = interaction.member.voice.channel;
		const guildId = interaction.guild.id;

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
				.setTitle('Nothing to shuffle')
				.setDescription('There is no playback running, so the queue can\'t be shuffled.');

			return interaction.reply({
				embeds: [reply],
				flags: [MessageFlags.Ephemeral],
			});
		}

		if (memberVoiceChannel !== interaction.guild.members.me.voice.channel) {
			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('Not my voice channel')
				.setDescription('Only someone listening from my voice channel can shuffle the queue.');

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

		queue.toggleShuffle();
		const reply = EmbedBuilder.from(newEmbed)
			.setTitle('Queue shuffled')
			.setDescription('Auto-shuffle is now on: upcoming tracks will be picked at random.');

		if (!queue.isShuffling) {
			reply.setTitle('Shuffle disabled')
				.setDescription('Auto-shuffle is now off: upcoming tracks will play in order.');
		}

		return interaction.reply({
			embeds: [reply],
			flags: [MessageFlags.Ephemeral],
		});
	},
};
