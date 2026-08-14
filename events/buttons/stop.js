const { ButtonInteraction, EmbedBuilder, Events, MessageFlags } = require("discord.js");
const activeSessions = require('../../utils/activesessions.js');
const { useMainPlayer } = require("discord-player");
const { template } = require("../../utils/embed");

module.exports = {
    name: Events.InteractionCreate,
    /**
     * @param { ButtonInteraction } interaction
     */
    async execute(interaction) {
        if (interaction.customId != "stop") {
            return;
        }

        const player = useMainPlayer()
        const queue = player?.nodes.get(interaction.guild);

        if (!queue || queue?.node?.isIdle()) {
            const embed = EmbedBuilder.from(template)
                .setTitle('Nothing is playing')
                .setDescription('The player is idle right now, there are no songs in the queue and nothing is currently playing');

            return interaction.reply({
                embeds: [embed],
                flags: MessageFlags.Ephemeral
            });
        }

        activeSessions.set(interaction.guild.id, false);
        await queue.clear();
        await queue.node.stop();
        const embed = EmbedBuilder.from(template)
            .setTitle('Playback stopped')
            .setDescription('The music player has been stopped and the queue has been cleared. You can start a new session anytime by playing a track.');

        return interaction.reply({
            embeds: [embed],
            flags: MessageFlags.Ephemeral
        });
    }
}