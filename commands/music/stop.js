const { useMainPlayer } = require("discord-player");
const { SlashCommandBuilder, EmbedBuilder, CommandInteraction } = require("discord.js");
const { template } = require("../../utils/embed");
const activeSessions = require('../../utils/activesessions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('stop')
        .setDescription('Stops the current music and clears the queue'),
    /**
     * @param { CommandInteraction } interaction
     */
    async execute(interaction) {
        const player = useMainPlayer()
        const queue = player?.nodes.get(interaction.guild);

        if (!queue || queue?.node?.isIdle()) {
            const embed = EmbedBuilder.from(template)
                .setTitle('Nothing is playing')
                .setDescription('The player is idle right now, there are no songs in the queue and nothing is currently playing');

            return interaction.reply({
                embeds: [embed]
            });
        }

        activeSessions.set(interaction.guild.id, false);
        await queue.clear();
        await queue.node.stop();
        const embed = EmbedBuilder.from(template)
            .setTitle('Playback stopped')
            .setDescription('The music player has been stopped and the queue has been cleared. You can start a new session anytime by playing a track.');

        return interaction.reply({
            embeds: [embed]
        });
    }
}