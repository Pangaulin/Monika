const { useMainPlayer } = require('discord-player');

function toAbsoluteUrl(value) {
	const input = value.trim();

	return /^https?:\/\//i.test(input) ? input : `https://${input}`;
}

function stringIsAValidUrl(value) {
	if (typeof value !== 'string' || !value.trim()) {
		return false;
	}

	try {
		const url = new URL(toAbsoluteUrl(value));

		return (
			['http:', 'https:'].includes(url.protocol) &&
			/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(url.hostname)
		);
	}
	catch {
		return false;
	}
}

async function recognizeURL(url) {
	const rawUrl = toAbsoluteUrl(url);
	const urlObj = new URL(rawUrl);
	const player = useMainPlayer();
	const data = await player.search(rawUrl);
	console.log(data);
	if ((urlObj.hostname.includes('youtu') && !urlObj.hostname.includes('music.youtube.com')) || urlObj.hostname.includes('deezer') || urlObj.hostname.includes('spotify')) {
		if (!data.playlist && data.hasTracks()) {
			return { type: 'song', url: rawUrl, data: data.tracks[0] };
		}
		else if (data.playlist) {
			return { type: data.playlist.type, url: rawUrl, data: data.playlist };
		}
	}

	return { type: 'unsupported' };
}

module.exports = { recognizeURL, stringIsAValidUrl };