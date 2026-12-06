const { useMainPlayer } = require('discord-player');
const { getVideoByURL } = require('./youtube_search.js');
const { parseInfo } = require('gerdur-core');

function toAbsoluteUrl(value) {
	const input = value.trim();

	return /^https?:\/\//i.test(input) ? input : `https://${input}`;
}

function stringIsAValidUrl(s) {
	try {
		const url = new URL(toAbsoluteUrl(s));

		return ['http:', 'https:'].includes(url.protocol);
	}
	catch {
		return false;
	}
}

async function recognizeURL(url) {
	let rawUrl = toAbsoluteUrl(url);
	const urlObj = new URL(rawUrl);

	if (urlObj.hostname.includes('youtu') && !urlObj.hostname.includes('music.youtube.com')) {
		const data = await getVideoByURL(rawUrl);
		await console.log('data ', data);
		return { type: 'youtube', url: rawUrl, data: data };
	}
	else if (urlObj.hostname.includes('spotify.com')) {
		const player = useMainPlayer();
		const data = await player.search(rawUrl);
		switch (data.queryType) {
		case 'spotifySong': {
			return { type: 'spotify-song', url: rawUrl, data: data.tracks[0] };
		}
		case 'spotifyAlbum': {
			return { type: 'spotify-album', url: rawUrl, data: data.playlist };
		}
		case 'spotifyPlaylist': {
			return { type: 'spotify-playlist', url: rawUrl, data: data.playlist };
		}
		default: {
			return { type: 'unsupported' };
		}
		}
	}
	else if (urlObj.hostname.includes('deezer')) {
		// This converts the shortened link to the final Deezer link to be supported by the metadata library
		if (urlObj.hostname.includes('link.deezer.com')) {
			const response = await fetch(rawUrl, {
				redirect: 'follow',
			});

			rawUrl = response.url;
		}

		const data = (await parseInfo(rawUrl)) ?? undefined;
		switch (data.linktype) {
		case 'playlist': {
			const cover = 'https://cdn-images.dzcdn.net/images/cover/' + data.linkinfo.PLAYLIST_PICTURE + '/500x500-000000-80-0-0.jpg';
			return { type: 'deezer-playlist', url: rawUrl, data: { title: data.linkinfo.TITLE, thumbnail: cover } };
		}
		case 'album': {
			const cover = 'https://cdn-images.dzcdn.net/images/cover/' + data.linkinfo.ALB_PICTURE + '/500x500-000000-80-0-0.jpg';
			return { type: 'deezer-album', url: rawUrl, data: { author: data.linkinfo.ART_NAME, title: data.linkinfo.ALB_TITLE, thumbnail: cover } };
		}
		case 'track': {
			const cover = 'https://cdn-images.dzcdn.net/images/cover/' + data.tracks[0].ALB_PICTURE + '/500x500-000000-80-0-0.jpg';
			return { type: 'deezer-song', url: rawUrl, data: { author: data.tracks[0].ART_NAME, title: data.tracks[0].SNG_TITLE, thumbnail: cover } };
		}
		case 'unsupported':
		default: {
			return { type: 'unsupported' };
		}
		}
	}
	else {
		return { type: 'unsupported' };
	}
}

module.exports = { recognizeURL, stringIsAValidUrl };