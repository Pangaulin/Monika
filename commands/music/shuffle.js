const { useQueue } = require("discord-player");
const { SlashCommandBuilder, CommandInteraction, EmbedBuilder } = require("discord.js");
const { template } = require("../../utils/embed");

module.exports = {
    data: new SlashCommandBuilder()
        .setName('shuffle')
        .setDescription('Shuffle the current music queue'),
    /**
     * @param { CommandInteraction } interaction
     */
    execute(interaction) {
        const queue = useQueue(interaction.guild)
        const embed = EmbedBuilder.from(template);

        if (!queue) {
            embed.setTitle('Unable to Shuffle Queue')
                .setDescription('You are not playing anything');

            return interaction.reply({
                embeds: [embed]
            });
        }

        if (queue.getSize() < 2) {
            embed.setTitle('Unable to Shuffle Queue')
                .setDescription('There are no tracks in the queue to shuffle');

            return interaction.reply({
                embeds: [embed]
            });
        }

        queue.tracks.shuffle();
        embed.setTitle('Queue Shuffled')
            .setDescription(`Successfully shuffled ${queue.tracks.size} tracks`);

        return interaction.reply({
            embeds: [embed]
        });
    }
}