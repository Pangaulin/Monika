const { useQueue } = require("discord-player");
const { SlashCommandBuilder, CommandInteraction, EmbedBuilder } = require("discord.js");
const { template } = require("../../utils/embed");

module.exports = {
    data: new SlashCommandBuilder()
        .setName('skip')
        .setDescription('Let you go to the next track'),
    /**
     * @param { CommandInteraction } interaction
     */
    async execute(interaction) {
        const queue = useQueue(interaction.guild);

        const embed = EmbedBuilder.from(template)
            .setTitle('Skipping the track')
            .setDescription('The current track has been skipped successfully');

        if (!queue || !queue.isPlaying()) {
            embed.setTitle('Unable to Fetch Queue')
                .setDescription('No tracks are currently available to skip.');

            return interaction.reply({
                embeds: [embed]
            });
        }

        if (queue.getSize() == 0) {
            embed.setDescription('The queue is empty. No more tracks to play');
        } 
        
        await queue.node.skip();
        
        return interaction.reply({
            embeds: [embed]
        });
    }
}