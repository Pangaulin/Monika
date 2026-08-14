const { useMainPlayer } = require("discord-player");
const { SlashCommandBuilder, CommandInteraction, EmbedBuilder } = require("discord.js");
const { template } = require("../../utils/embed");

module.exports = {
    data: new SlashCommandBuilder()
        .setName('pause')
        .setDescription('Pause the current track'),
        /**
         * @param { CommandInteraction } interaction
         */
    async execute(interaction) {
        const player = useMainPlayer();
        const queue = player?.nodes.get(interaction.guild);

        if (!queue?.isPlaying()) {
            const embed = EmbedBuilder.from(template)
                .setTitle('Unable to Pause')
                .setDescription('There is no active music player for this server');

            return interaction.reply({
                embeds: [embed]
            });
        }

        if (queue.node.isPaused()) {
            const embed = EmbedBuilder.from(template)
                .setTitle('Nothing to Pause')
                .setDescription('The current track is already in a paused state')

            return interaction.reply({
                embeds: [embed]
            });
        } else {
            await queue.node.pause();
            const embed = EmbedBuilder.from(template)
                .setTitle("Playback Paused")
                .setDescription("The track has been paused successfully.")

            return interaction.reply({
                embeds: [embed]
            });
        }        
    }
}