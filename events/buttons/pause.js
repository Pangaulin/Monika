const { useMainPlayer } = require("discord-player");
const { ButtonInteraction, EmbedBuilder, Events, MessageFlags } = require("discord.js");
const { template } = require("../../utils/embed");

module.exports = {
    name: Events.InteractionCreate,
    /**
     * @param { ButtonInteraction } interaction
     */
    async execute(interaction) {
        if (interaction.customId != "paume") {
            return;
        }

        const player = useMainPlayer();
        const queue = player?.nodes.get(interaction.guild);

        if (!queue?.isPlaying()) {
            const embed = EmbedBuilder.from(template)
                .setTitle('Unable to pause / resume')
                .setDescription('There is no active music player for this server');

            return interaction.reply({
                embeds: [embed],
                flags: MessageFlags.Ephemeral
            });
        }

        if (queue.node.isPaused()) {
            const embed = EmbedBuilder.from(template)
                .setTitle('Resumed Playback')
                .setDescription('The music has been resumed and is now playing again.')

            await queue.node.resume();

            return interaction.reply({
                embeds: [embed],
                flags: MessageFlags.Ephemeral
            });
        } else {
            await queue.node.pause();
            const embed = EmbedBuilder.from(template)
                .setTitle("Playback Paused")
                .setDescription("The track has been paused successfully.")

            return interaction.reply({
                embeds: [embed],
                flags: MessageFlags.Ephemeral
            });
        }
    }
}