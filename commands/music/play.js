const { CommandInteraction, SlashCommandBuilder, EmbedBuilder, Embed, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { useMainPlayer, useQueue } = require('discord-player');
const yts = require('yt-search');
const fetch = require('isomorphic-unfetch');
const { getPreview, getDetails } = require('spotify-url-info')(fetch);
const { URL } = require('url');
const { template } = require('../../utils/embed.js');
const activeSessions = require('../../utils/activesessions.js');
const cache = require('../../utils/cache.js');
const { getVoiceConnection } = require("@discordjs/voice");

async function searchYoutubeVideo(track) {
    const video = await yts(track);

    if (!video?.videos?.length) {
        return null;
    }

    let preferred = null;

    const isBadQuery = /video|mv|music video|slowed|reverb|tiktok|speed up|clip/i.test(track);

    if (!isBadQuery) {
        preferred = video.videos.find(v =>
            /audio|official audio|topic/i.test(v.title) &&
            !/video|mv|music video|lyrics|slowed|reverb|tiktok|speed up|clip|8D|4D/i.test(v.title)
        );
    }

    return preferred || video.videos[0];
}

function stringIsAValidUrl(s) {
    try {
        let input = s.trim();

        if (!/^https?:\/\//i.test(input)) {
            input = "https://" + input;
        }

        const url = new URL(input);

        return ["http:", "https:"].includes(url.protocol);
    } catch (err) {
        return false;
    }
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('play')
        .setDescription('Play a song from a search query or a URL')
        .addStringOption((option) =>
            option.setName('query')
                .setDescription('Song name or URL (YouTube or Spotify). Searches YouTube for the track.')
                .setAutocomplete(true)
                .setRequired(true)
        ),
    /**
     * @param { CommandInteraction } interaction
     */
    async autocomplete(interaction) {
        const focusedValue = interaction.options.getFocused();

        if (!focusedValue) {
            return interaction.respond([]);
        }

        const r = await yts(focusedValue);
        const choices = r.videos
            .slice(0, 25)
            .map(v => ({ name: v.title, value: v.title }));

		await interaction.respond(choices);
    },
    async execute(interaction) {
        const musicToPlay = interaction.options.getString('query');
        const player = useMainPlayer();
        let queue = player.nodes.get(interaction.guild);
        activeSessions.set(interaction.guild.id, true);

        if (interaction.member.voice.channel == null) {
            const embed = EmbedBuilder.from(template)
                .setTitle('You are not connected to a voice channel')
                .setDescription('Please join a voice channel before using this command.');
            
            return interaction.reply({
                embeds: [embed]
            });
        }

        if (!queue) {
            queue = await player.nodes.create(interaction.guild)
        }

        if (getVoiceConnection(interaction.guild.id)) {
            const embed = EmbedBuilder.from(template)
                .setTitle('Already in use')
                .setDescription('This bot is currently being used in another voice channel. Please wait until it becomes available')

            return interaction.reply({
                embeds: [embed]
            });
        }

        const skip = new ButtonBuilder()
            .setCustomId('skip')
            .setLabel('Skip')
            .setEmoji('⏩')
            .setStyle(ButtonStyle.Primary)
            .setDisabled(false);

        const pause = new ButtonBuilder()
            .setCustomId('paume')
            .setLabel('Pause / Resume')
            .setEmoji('⏯️')
            .setStyle(ButtonStyle.Primary)
            .setDisabled(false);

        const stop = new ButtonBuilder()
            .setCustomId('stop')
            .setLabel('Stop')
            .setEmoji('⏹️')
            .setStyle(ButtonStyle.Danger)
            .setDisabled(false);

        const shuffle = new ButtonBuilder()
            .setCustomId('shuffle')
            .setLabel('Shuffle')
            .setEmoji('🔀')
            .setStyle(ButtonStyle.Primary)
            .setDisabled(false);

        const row = new ActionRowBuilder().addComponents(skip, pause, shuffle, stop);

        await interaction.deferReply();

        let videoURL = null;
        let videoData = null;
        if (stringIsAValidUrl(musicToPlay)) {
            videoURL = musicToPlay;

            const url = new URL(videoURL);
            let videoId = null;

            if (url.hostname.includes("youtube.com")) {
                videoId = url.searchParams.get("v");
            }
            else if (url.hostname === "youtu.be") {
                videoId = url.pathname.split("/")[1];
            }
            if (videoId) {
                videoData = await yts({ videoId });
                videoURL = `https://www.youtube.com/watch?v=${videoId}`;
            }
            else if (url.hostname.includes("spotify.com")) {
                videoData = null;
                videoURL = musicToPlay;
            }
            else {
                const embed = EmbedBuilder.from(template)
                .setTitle('Unsupported URL')
                .setDescription('Only YouTube and Spotify URLs are supported for now. You can also type a song name to search instead')

                return interaction.editReply({
                    embeds: [embed]
                });
            }
        }
        else {
            videoData = await searchYoutubeVideo(musicToPlay);
            videoURL = videoData?.url;
        }

        let spotifyData;
        if (videoURL != null) {
            const url = new URL(videoURL);
            if (url.host.includes("spotify.com")) {
                if (url.pathname.includes("/track/")) {
                    try {
                        spotifyData = await getPreview(videoURL);
                    } catch (err) {
                        const embed = EmbedBuilder.from(template)
                            .setTitle('No results found')
                            .setDescription('This Spotify link couldn’t be processed. Try another URL or use a search query');
                        return interaction.editReply({
                            embeds: [embed]
                        });
                    }
                    if (!spotifyData?.artist || !spotifyData?.track) {
                        const embed = EmbedBuilder.from(template) 
                            .setTitle('Invalid Spotify track')
                            .setDescription('Unable to retrieve the track information from this Spotify URL');
                        
                        return interaction.editReply({
                            embeds: [embed]
                        });
                    }
                    videoData = await searchYoutubeVideo(`${spotifyData.artist} - ${spotifyData.track}`);
                    videoURL = videoData.url;
                }
                else if (url.pathname.includes("playlist")) {
                    let playlist;
                    shuffle.setDisabled(true);

                    try {
                        playlist = await getDetails(url);
                    } catch (error) {
                        const embed = EmbedBuilder.from(template)
                            .setTitle('Invalid Spotify playlist')
                            .setDescription('This Spotify link couldn’t be processed. Try another URL or use a search query.');

                        return interaction.editReply({ embeds: [embed] });
                    }

                    const tracks = playlist.tracks;
                    let tracksLength = tracks.length;
                    
                    if (!tracks || tracks.length === 0) {
                        const embed = EmbedBuilder.from(template)
                            .setTitle('Empty playlist')
                            .setDescription('No tracks were found in this playlist.');

                        return interaction.editReply({ embeds: [embed] });
                    }

                    const embed = EmbedBuilder.from(template)
                        .setTitle('Adding Playlist...')
                        .setDescription(`Please wait while **${tracksLength} tracks** are being added to the queue. It may take some time due to YouTube limitations.`)
                    
                    if (playlist?.preview?.image) {
                        embed.setThumbnail(playlist.preview.image);
                    }

                    if (tracksLength == 100) {
                        embed.setAuthor({ name: "Due to Spotify's limitations, only the first 100 tracks from this playlist can be added." });
                    }

                    interaction.editReply({
                        embeds: [embed],
                        components: [row]
                    });

                    for (const track of tracks) {
                        if (!activeSessions.get(interaction.guild.id)) {
                            embed.setTitle('Playlist stopped')
                                .setDescription('The current playlist has been **stopped** and all pending tracks will no longer be added to the queue');
                            
                            return interaction.editReply({
                                embeds: [embed]
                            });
                        }

                        let wait = true;
                        const trackMetadata = `${track.artist} - ${track.name}`
                        if (cache.has(trackMetadata)) {
                            videoURL = cache.get(trackMetadata);
                            wait = false;
                        } else {
                            videoData = await searchYoutubeVideo(trackMetadata);
                            videoURL = videoData?.url;
                            if (videoURL) {
                                cache.set(trackMetadata, videoURL);
                            }
                        }

                        if (videoURL && activeSessions.get(interaction.guild.id)) {
                            await player.play(interaction.member.voice.channel, videoURL, {
                                nodeOptions: {
                                metadata: {
                                    channel: interaction.channel
                                    },
                                },
                            });
                        } else {
                            tracksLength -= 1;
                        }
                        if (wait) await new Promise(r => setTimeout(r, 2500));
                    }

                    embed.setTitle('Playlist Queued')
                        .setDescription(
                            `Successfully added **${tracks.length} ${tracks.length === 1 ? 'track' : 'tracks'}** to the queue.`
                        );

                    shuffle.setDisabled(false);

                    return interaction.editReply({ 
                        embeds: [embed],
                        components: [row]
                    });
                }
            }
        }

        if (!videoURL) {
            const embed = EmbedBuilder.from(template)
                .setTitle('No results found')
                .setDescription('We couldn’t find a playable result for your request. Try using a different link or refine your search query.');
            return interaction.editReply({
                embeds: [embed]
            });
        }

        const embed = EmbedBuilder.from(template)
        try {
            if (!queue.isEmpty() || queue.isPlaying()) {
                embed.setTitle('Added to the queue')
                    .setDescription(`Added **${videoData.title ?? "Bad Title"}** to the queue`);

                if (spotifyData?.track && spotifyData?.artist) {
                    embed.setDescription(`Sucessfully added **${spotifyData.track}** by **${spotifyData.artist}** to the queue`)
                        .setThumbnail(spotifyData?.image);
                }
            }
            else {
                embed.setTitle('Playback Started')
                    .setDescription(`Currently listening to **${videoData?.title ?? videoURL}**`)

                if (spotifyData?.track && spotifyData?.artist) {
                    embed.setDescription(`Currently listening to **${spotifyData.track}** by **${spotifyData.artist}**`)
                        .setThumbnail(spotifyData?.image);
                }
            }

            const nowPlaying = await player.play(interaction.member.voice.channel, videoURL, {
                    nodeOptions: {
                        metadata: {
                            channel: interaction.channel
                        },
                    },
                });
        }
        catch (error) {
            const embed = EmbedBuilder.from(template)
                .setTitle('An error has occurred')
                .setDescription('Unable to start playback');
            console.error(error);
            return interaction.editReply({
                embeds: [embed]
            });
        }
        
        return interaction.editReply({
            embeds: [embed],
            components: [row]
        });
    }
}