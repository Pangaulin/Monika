const { CommandInteraction, SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { template } = require('../../utils/embed.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Pong ! 🏓'),
    /**
     * @param { CommandInteraction } interaction
     */
    async execute(interaction) {
        let ping = await interaction.client.ws.ping;
        const embed = EmbedBuilder.from(template).setDescription(`Pong ! 🏓 \`${ping} ms\``);

        return interaction.reply({
            embeds: [embed]
        });
    },
}