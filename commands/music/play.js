const { SlashCommandBuilder, EmbedBuilder, MessageFlags, ButtonStyle, ActionRowBuilder, ButtonBuilder } = require('discord.js');
const { useMainPlayer } = require('discord-player');
const { activeSession } = require('../../utils/cache/session.js');
const { newEmbed } = require('../../utils/embed');
const { stringIsAValidUrl, recognizeURL } = require('../../utils/helpers/url.js');
const { searchTitle } = require('../../utils/helpers/youtube_search.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('play')
		.setDescription('Play a music from a streaming service (Youtube, Deezer, Spotify)')
		.setDMPermission(false)
		.addStringOption((option) =>
			option.setName('query')
				.setDescription('YouTube, Deezer or Spotify link or YouTube query')
				.setRequired(true)
				.setAutocomplete(true),
		),
	/**
	 * @param { import('discord.js').CommandInteraction } interaction
	 */
	async autocomplete(interaction) {
		const focusedValue = interaction.options.getFocused();
		if (!focusedValue || stringIsAValidUrl(focusedValue)) {
			return interaction.respond([]);
		}

		try {
			const results = await searchTitle(focusedValue, 25);
			const choices = results.items.map((video) => ({ name: video.title, value: video.title }));

			await interaction.respond(choices);
		}
		catch {
			await interaction.respond([]);
		}
	},
	async execute(interaction) {
		const guildId = interaction.guild.id;
		const player = await useMainPlayer();
		const query = interaction.options.getString('query');
		const noThumbnail = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRpJXYZGXA0Pvs9MZAjdAQSy8t91Ut8Nr6QBqbkmAMFlw&s=10';
		const memberVoiceChannel = interaction.member.voice.channel;

		const skip = new ButtonBuilder()
			.setLabel('Skip')
			.setEmoji('⏩')
			.setCustomId('skip')
			.setStyle(ButtonStyle.Secondary);

		const pauseAndResume = new ButtonBuilder()
			.setLabel('Pause / Resume')
			.setEmoji('⏯️')
			.setCustomId('pauseAndResume')
			.setStyle(ButtonStyle.Secondary);

		const shuffle = new ButtonBuilder()
			.setLabel('Shuffle')
			.setEmoji('🔀')
			.setCustomId('shuffle')
			.setStyle(ButtonStyle.Secondary);

		const stop = new ButtonBuilder()
			.setLabel('Stop')
			.setEmoji('⏹️')
			.setCustomId('stop')
			.setStyle(ButtonStyle.Danger);

		const row = new ActionRowBuilder()
			.addComponents(skip, pauseAndResume, shuffle, stop);

		if (!memberVoiceChannel) {
			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('Not in a voice channel')
				.setDescription('Join a voice channel first, then I can play some music for you.');

			return interaction.reply({
				embeds: [reply],
				flags: [MessageFlags.Ephemeral],
			});
		}

		if (interaction.guild.members.me.voice.channel && interaction.guild.members.me.voice.channel !== memberVoiceChannel) {
			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('I’m already busy')
				.setDescription(`I’m already playing in ${interaction.guild.members.me.voice.channel}. Ask someone there to free me up, or try again later.`);

			return interaction.reply({
				embeds: [reply],
				flags: [MessageFlags.Ephemeral],
			});
		}

		await interaction.deferReply();

		if (!activeSession.get(guildId)) {
			activeSession.createSession(guildId);
		}

		if (stringIsAValidUrl(query)) {
			const reply = EmbedBuilder.from(newEmbed);
			const playlist = await recognizeURL(query);
			console.log(playlist);
			switch (playlist.type) {
			case 'youtube': {
				await player.play(memberVoiceChannel, playlist.url);
				reply.setTitle('Track added to the queue')
					.setDescription('The link has been queued, but I could not fetch its details.');

				if (playlist.data) {
					const thumbnail = playlist.data.thumbnail.thumbnails[0].url ?? noThumbnail;
					reply.setDescription(`**${playlist.data.title}** is now in the queue.`)
						.setThumbnail(thumbnail);
				}

				activeSession.set(guildId, 'playing');

				return interaction.editReply({
					embeds: [reply],
					components: [row],
				});
			}
			case 'deezer-song': {
				await player.play(memberVoiceChannel, playlist.url);
				activeSession.set(guildId, 'playing');

				reply.setTitle('Track added to the queue')
					.setDescription(`**${playlist.data.author} - ${playlist.data.title}** is now in queue`)
					.setThumbnail(playlist.data.thumbnail ?? noThumbnail);

				return interaction.editReply({
					embeds: [reply],
					components: [row],
				});
			}
			case 'deezer-playlist': {
				await player.play(memberVoiceChannel, playlist.url);
				activeSession.set(guildId, 'playing');

				reply.setTitle('Playlist added to the queue')
					.setDescription(`All the tracks of **${playlist.data.title}** are now in queue`)
					.setThumbnail(playlist.data.thumbnail ?? noThumbnail);

				return interaction.editReply({
					embeds: [reply],
					components: [row],
				});
			}
			case 'deezer-album': {
				await player.play(memberVoiceChannel, playlist.url);
				activeSession.set(guildId, 'playing');

				reply.setTitle('Album added to the queue')
					.setDescription(`All the tracks of **${playlist.data.author} - ${playlist.data.title}** are now in queue`)
					.setThumbnail(playlist.data.thumbnail ?? noThumbnail);

				return interaction.editReply({
					embeds: [reply],
					components: [row],
				});
			}
			case 'spotify-song': {
				await player.play(memberVoiceChannel, playlist.url);
				activeSession.set(guildId, 'playing');

				reply.setTitle('Track added to the queue')
					.setDescription(`**${playlist.data.author} - ${playlist.data.title}** is now in the queue.`)
					.setThumbnail(playlist.data?.thumbnail ?? noThumbnail);

				return interaction.editReply({
					embeds: [reply],
					components: [row],
				});
			}
			case 'spotify-playlist': {
				await player.play(memberVoiceChannel, playlist.url);
				activeSession.set(guildId, 'playing');

				reply.setTitle('Playlist queued')
					.setDescription(`**${playlist.data.tracks.length}** ${playlist.data.tracks.length > 1 ? 'tracks' : 'track'} from **${playlist.data.title}** are now in the queue.`)
					.setThumbnail(playlist.data?.thumbnail ?? noThumbnail);

				return interaction.editReply({
					embeds: [reply],
					components: [row],
				});
			}
			case 'spotify-album': {
				await player.play(memberVoiceChannel, playlist.url);
				activeSession.set(guildId, 'playing');

				reply.setTitle('Album added to the queue')
					.setDescription(`All the tracks of **${playlist.data.author.name} - ${playlist.data.title}** are now in queue`)
					.setThumbnail(playlist.data.thumbnail ?? noThumbnail);

				return interaction.editReply({
					embeds: [reply],
					components: [row],
				});
			}

			case 'unsupported':
			default: {
				reply.setTitle('Unsupported link')
					.setDescription('I can only play YouTube, Deezer or Spotify links for now.');

				return interaction.editReply({
					embeds: [reply],
				});
			}
			}
		}

		let results;
		try {
			results = await searchTitle(query, 25);
		}
		catch (error) {
			console.error(error);
			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('Search failed')
				.setDescription('YouTube didn’t answer my search, please try again in a few seconds.');

			return interaction.editReply({
				embeds: [reply],
			});
		}

		const video = results.items.find((item) => item.title === query) ?? results.items[0];

		if (!video) {
			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('No results')
				.setDescription(`I could not find **${query}** on YouTube, try a shorter or more precise search.`);

			return interaction.editReply({
				embeds: [reply],
			});
		}

		try {
			const thumbnail = video.thumbnail.thumbnails[0].url ?? noThumbnail;
			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('Track added to the queue')
				.setDescription(`**${video.title}** is now in the queue.`)
				.setThumbnail(thumbnail);

			await player.play(memberVoiceChannel, 'https://youtu.be/' + video.id);
			activeSession.set(guildId, 'playing');

			return interaction.editReply({
				embeds: [reply],
				components: [row],
			});
		}
		catch (err) {
			const reply = EmbedBuilder.from(newEmbed)
				.setTitle('Could not queue the track')
				.setDescription(`Something went wrong while queueing this track. Try again, or send the maintainer this error: \n\`\`\`${err}\`\`\``);

			return interaction.editReply({
				embeds: [reply],
			});
		}
	},
};