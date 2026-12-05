const { useQueue } = require('discord-player');
const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { activeSession } = require('../../utils/cache/session');
const { newEmbed } = require('../../utils/embed');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('stop')
		.setDescription('Stop the player and clear the current queue')
		.setDMPermission(false),
	/**
	 * @param { import('discord.js').CommandInteraction } interaction
	 */
	async execute(interaction) {
		const guildId = interaction.guild.id;
		const queue = useQueue(guildId);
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
				.setTitle('Nothing to stop')
				.setDescription('Nothing is playing right now.');

			return interaction.reply({
				embeds: [reply],
				flags: [MessageFlags.Ephemeral],
			});
		}

		if (interaction.member.voice.channel !== interaction.guild.members.me.voice.channel) {
			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('Not my voice channel')
				.setDescription('Only someone listening from my voice channel can stop the player.');

			return interaction.reply({
				embeds: [reply],
				flags: [MessageFlags.Ephemeral],
			});
		}

		if (!queue) {
			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('Playback already stopped')
				.setDescription('The queue is already gone, so there is nothing to stop.');

			return interaction.reply({
				embeds: [reply],
				flags: [MessageFlags.Ephemeral],
			});
		}

		try {
			activeSession.set(guildId, 'inactive');
			queue.delete();

			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('Player stopped')
				.setDescription('Playback stopped and the queue has been cleared.');

			return interaction.reply({
				embeds: [reply],
				flags: [MessageFlags.Ephemeral],
			});
		}
		catch (err) {
			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('Could not stop the player')
				.setDescription(`Something went wrong while stopping the player. Send the maintainer this error: ||\n\`\`\`${err}\`\`\`||`);

			return interaction.reply({
				embeds: [reply],
				flags: [MessageFlags.Ephemeral],
			});
		}
	},
};
