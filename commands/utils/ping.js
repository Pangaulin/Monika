const { SlashCommandBuilder, MessageFlags, EmbedBuilder } = require('discord.js');
const { newEmbed } = require('../../utils/embed.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('ping')
		.setDescription('Just a debug command')
		.setDMPermission(false),
	/**
	 * @param { CommandInteraction } interaction
	 */
	execute(interaction) {
		const latency = interaction.client.ws.ping;

		const embed = EmbedBuilder.from(newEmbed)
			.setTitle('Pong! 🏓')
			.setDescription(`Latency: **${latency} ms**`);

		return interaction.reply({
			embeds: [embed],
			flags: [MessageFlags.Ephemeral],
		});
	},
};
