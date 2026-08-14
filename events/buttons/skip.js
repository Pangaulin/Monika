const { useQueue } = require("discord-player");
const { ButtonInteraction, EmbedBuilder, Events, MessageFlags } = require("discord.js");
const { template } = require("../../utils/embed");

module.exports = {
    name: Events.InteractionCreate,
    /**
     * @param { ButtonInteraction } interaction
     */
    execute(interaction) {
        if (interaction.customId != "skip") {
            return;
        }

        const queue = useQueue(interaction.guild);

        const embed = EmbedBuilder.from(template)
            .setTitle('Skipping the track')
            .setDescription('The current track has been skipped successfully');

        if (!queue || !queue.isPlaying()) {
            embed.setTitle('Unable to Fetch Queue')
                .setDescription('No tracks are currently available to skip.');

            return interaction.reply({
                embeds: [embed],
                flags: MessageFlags.Ephemeral
            });
        }

        if (queue.getSize() == 0) {
            embed.setDescription('The queue is empty. No more tracks to play');
        } 
        
        queue.node.skip();
        
        return interaction.reply({
            embeds: [embed],
            flags: MessageFlags.Ephemeral
        });
    }
}