const { SlashCommandBuilder, EmbedBuilder, MessageFlags, ButtonStyle, ActionRowBuilder, ButtonBuilder } = require('discord.js');
const { useMainPlayer } = require('discord-player');
const { cache } = require('../../utils/cache/cache.js');
const { activeSession } = require('../../utils/cache/session.js');
const { newEmbed } = require('../../utils/embed');
const { stringIsAValidUrl, recognizeURL } = require('../../utils/helpers/url.js');
const { bridgeToYoutube } = require('../../utils/services/spotify/spotify.js');
const { searchTitle } = require('../../utils/services/youtube/youtube_search.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('play')
		.setDescription('Play a music from a streaming service (Youtube / Spotify)')
		.setDMPermission(false)
		.addStringOption((option) =>
			option.setName('query')
				.setDescription('Youtube / Spotify link or YouTube query')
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
			case 'deezer-track': {
				await player.play(memberVoiceChannel, playlist.url);
				activeSession.set(guildId, 'playing');

				reply.setTitle('Track added to the queue')
					.setDescription(`**${playlist.data[0]} - ${playlist.data[1]}** is now in queue`)
					.setThumbnail(playlist.data[2]);

				return interaction.editReply({
					embeds: [reply],
					components: [row],
				});
			}
			case 'deezer-playlist': {
				await player.play(memberVoiceChannel, playlist.url);
				activeSession.set(guildId, 'playing');

				reply.setTitle('Playlist added to the queue')
					.setDescription(`All the tracks of **${playlist.data[0]}** are now in queue`)
					.setThumbnail(playlist.data[1]);

				return interaction.editReply({
					embeds: [reply],
					components: [row],
				});
			}
			case 'deezer-album': {
				await player.play(memberVoiceChannel, playlist.url);
				activeSession.set(guildId, 'playing');

				reply.setTitle('Album added to the queue')
					.setDescription(`All the tracks of **${playlist.data[0]} - ${playlist.data[1]}** are now in queue`)
					.setThumbnail(playlist.data[2]);

				return interaction.editReply({
					embeds: [reply],
					components: [row],
				});
			}
			case 'spotify-playlist': {
				const titles = extractPlaylistTitles(playlist.tracks);
				const thumbnail = playlist.data[1] ?? noThumbnail;
				reply.setTitle('Adding the playlist to the queue…')
					.setDescription('Every track is fetched one by one, so this can take a little while, due to API limitations.')
					.setThumbnail(thumbnail);

				await interaction.editReply({
					embeds: [reply],
					components: [row],
				});

				activeSession.set(guildId, 'playing');
				for (const title of titles) {
					let url_to_play = cache.get(title);
					if (!url_to_play) {
						url_to_play = await bridgeToYoutube(title);
					}

					// Spaghetti code, do not do this at home
					// If the playback got stopped while we're adding the tracks (the session
					// goes back to "inactive" as soon as the queue is deleted), stop queuing tracks
					const state = activeSession.getState(guildId);
					if (!state || state === 'inactive') {
						reply.setTitle('Queueing cancelled')
							.setDescription('Playback was stopped while I was adding tracks, so I stopped there.');

						return interaction.editReply({
							embeds: [reply],
							components: [row],
						});
					}

					try {
						await player.play(memberVoiceChannel, url_to_play);
					}
					catch {
						console.log(`Couldn't add "${title}" to the queue`);
					}
				}
				reply.setTitle('Playlist queued')
					.setDescription(`All the tracks of **${playlist.data[0]}** are now in the queue.`);

				return interaction.editReply({
					embeds: [reply],
					components: [row],
				});
			}
			case 'spotify-track': {
				const title = playlist.track[0];
				const url_to_play = await bridgeToYoutube(title);
				const thumbnail = playlist.track[1] ?? noThumbnail;

				if (!url_to_play) {
					reply.setTitle('Track not found on YouTube')
						.setDescription('I could not find this track on YouTube (due to YouTube search limitations), try pasting a YouTube link instead.')
						.setThumbnail(playlist.track[1]);

					return interaction.editReply({
						embeds: [reply],
					});
				}

				await player.play(memberVoiceChannel, url_to_play);
				activeSession.set(guildId, 'playing');

				reply.setTitle('Track added to the queue')
					.setDescription(`**${title}** is now in the queue.`)
					.setThumbnail(thumbnail);

				return interaction.editReply({
					embeds: [reply],
					components: [row],
				});
			}
			case 'unsupported':
			default: {
				reply.setTitle('Unsupported link')
					.setDescription('I can only play YouTube and Spotify links for now.');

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

function extractPlaylistTitles(tracks) {
	return tracks.map((track) => track[0]);
}
