const { useMainPlayer } = require("discord-player");
const { SlashCommandBuilder, CommandInteraction, EmbedBuilder } = require("discord.js");
const { template } = require("../../utils/embed");

module.exports = {
    data: new SlashCommandBuilder()
        .setName('resume')
        .setDescription('Resume the current track'),
        /**
         * @param { CommandInteraction } interaction
         */
    async execute(interaction) {
        const player = useMainPlayer();
        const queue = player?.nodes.get(interaction.guild);

        if (!queue?.isPlaying()) {
            const embed = EmbedBuilder.from(template)
                .setTitle('Unable to resume')
                .setDescription('There is no active music player for this server');

            return interaction.reply({
                embeds: [embed]
            });
        }

        if (queue.node.isPlaying()) {
            const embed = EmbedBuilder.from(template)
                .setTitle('Nothing to resume')
                .setDescription('The current track is already in a playing state')

            return interaction.reply({
                embeds: [embed]
            });
        } else {
            await queue.node.resume();
            const embed = EmbedBuilder.from(template)
                .setTitle("Playback resumed")
                .setDescription("The track has been resumed successfully.")

            return interaction.reply({
                embeds: [embed]
            });
        }        
    }
}