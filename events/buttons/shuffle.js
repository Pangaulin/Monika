const { useQueue } = require("discord-player");
const { template } = require("../../utils/embed");
const { ButtonInteraction, EmbedBuilder, Events, MessageFlags } = require("discord.js");

module.exports = {
    name: Events.InteractionCreate,
    /**
     * @param { ButtonInteraction } interaction
     */
    execute(interaction) {
        if (interaction.customId != "shuffle") {
            return;
        }

        const queue = useQueue(interaction.guild)
        const embed = EmbedBuilder.from(template);

        if (!queue) {
            embed.setTitle('Unable to Shuffle Queue')
                .setDescription('You are not playing anything');

            return interaction.reply({
                embeds: [embed],
                flags: MessageFlags.Ephemeral
            });
        }

        if (queue.getSize() < 2) {
            embed.setTitle('Unable to Shuffle Queue')
                .setDescription('There are no tracks in the queue to shuffle');

            return interaction.reply({
                embeds: [embed],
                flags: MessageFlags.Ephemeral
            });
        }

        queue.tracks.shuffle();
        embed.setTitle('Queue Shuffled')
            .setDescription(`Successfully shuffled ${queue.tracks.size} tracks`);

        return interaction.reply({
            embeds: [embed],
            flags: MessageFlags.Ephemeral
        });
    }
}