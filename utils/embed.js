const { EmbedBuilder } = require('discord.js');

/**
 * Base embed shared by every reply (colour, footer, timestamp).
 * Clone it with `EmbedBuilder.from(newEmbed)` before adding a title or a description.
 */
const newEmbed = new EmbedBuilder()
	.setColor('#f59bec')
	.setFooter({
		text: 'Just Monika. Made by Pangaulin <3',
		iconURL: 'https://cdn.discordapp.com/avatars/1516666547740082246/8def8d9c3008e451652259eb1051f22e.webp?size=96',
	})
	.setTimestamp();

module.exports = { newEmbed };
