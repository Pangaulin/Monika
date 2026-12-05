const { getPlaylistTracks, getTrack, getPlaylistData } = require('../services/spotify/spotify.js');
const { getVideoByURL } = require('../services/youtube/youtube_search.js');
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

	if (urlObj.hostname.includes('youtu')) {
		const data = await getVideoByURL(rawUrl);
		return { type: 'youtube', url: rawUrl, data: data };
	}
	else if (urlObj.hostname.includes('spotify.com')) {
		if (rawUrl.includes('playlist')) {
			const playlist_data = await getPlaylistData(rawUrl);
			const tracks = await getPlaylistTracks(rawUrl);
			return { type: 'spotify-playlist', data: playlist_data, tracks: tracks };
		}
		else if (rawUrl.includes('track')) {
			const track = await getTrack(rawUrl);
			return { type: 'spotify-track', track: track };
		}
		else {
			return { type: 'unsupported' };
		}
	}
	else if (urlObj.hostname.includes('deezer')) {
		// This converts the shortened link to the final Deezer link to be supported by the metadata library
		if (urlObj.hostname.includes('link.deezer.com/s/')) {
			const response = await fetch(rawUrl, {
				redirect: 'manual',
			});

			rawUrl = response.headers.get('location');
		}

		const data = (await parseInfo(rawUrl)) ?? undefined;
		switch (data.linktype) {
		case 'playlist': {
			const cover = 'https://cdn-images.dzcdn.net/images/cover/' + data.linkinfo.PLAYLIST_PICTURE + '/500x500-000000-80-0-0.jpg';
			return { type: 'deezer-playlist', url: rawUrl, data: [data.linkinfo.TITLE, cover] };
		}
		case 'album': {
			const cover = 'https://cdn-images.dzcdn.net/images/cover/' + data.linkinfo.ALB_PICTURE + '/500x500-000000-80-0-0.jpg';
			return { type: 'deezer-album', url: rawUrl, data: [data.linkinfo.ART_NAME, data.linkinfo.ALB_TITLE, cover] };
		}
		case 'track': {
			const cover = 'https://cdn-images.dzcdn.net/images/cover/' + data.tracks[0].ALB_PICTURE + '/500x500-000000-80-0-0.jpg';
			return { type: 'deezer-track', url: rawUrl, data: [data.tracks[0].ART_NAME, data.tracks[0].SNG_TITLE, cover] };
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