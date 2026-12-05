const { Events, MessageFlags, EmbedBuilder } = require('discord.js');
const { newEmbed } = require('../../utils/embed');

module.exports = {
	name: Events.InteractionCreate,
	async execute(interaction) {
		const command = interaction.client.commands.get(interaction.commandName);

		if (interaction.isButton()) {
			return;
		}

		if (interaction.isChatInputCommand()) {
			try {
				await command.execute(interaction);
			}
			catch (error) {
				const errEmbed = EmbedBuilder.from(newEmbed)
					.setTitle('An error occured')
					.setDescription(`There was an error while executing this command! Please contact the bot maintainer with this error code (or figure it yourself) : \n\`\`\`${error}\`\`\``);

				console.error(error);
				if (interaction.replied || interaction.deferred) {
					await interaction.followUp({
						embeds: [errEmbed],
						flags: [MessageFlags.Ephemeral],
					});
				}
				else {
					await interaction.reply({
						embeds: [errEmbed],
						flags: [MessageFlags.Ephemeral],
					});
				}
			}
		}
		else if (interaction.isAutocomplete()) {
			try {
				await command.autocomplete(interaction);
			}
			catch (error) {
				console.error(error);
			}
		}

		if (!command) {
			console.error(`No command matching ${interaction.commandName} was found.`);
			return;
		}
	},
};
