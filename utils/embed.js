const { EmbedBuilder } = require('discord.js');

const template = new EmbedBuilder()
    .setColor('#a7584b')
    .setTimestamp()
    .setFooter({
        iconURL: "https://cdn.discordapp.com/avatars/1516666547740082246/8def8d9c3008e451652259eb1051f22e.webp?size=96",
        text: 'Powered by Pangaulin <3'
    });

module.exports = { template };