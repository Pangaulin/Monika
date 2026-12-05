const { pythonWrapper } = require('../../python_wrapper.js');
const { mostAccurateVideo, searchTitle } = require('../youtube/youtube_search.js');

async function getPlaylistTracks(url) {
	const tracks = await pythonWrapper('tracks', url);
	return tracks;
}

async function getPlaylistData(url) {
	const data = await pythonWrapper('data', url);
	return data;
}

async function getTrack(url) {
	const data = await pythonWrapper('track', url);
	return data;
}

async function bridgeToYoutube(title) {
	let search_data;
	const MAX_TRIES = 3;
	let tries = 1;
	while (!search_data && tries <= MAX_TRIES) {
		try {
			search_data = await searchTitle(title);
		}
		catch {
			setTimeout(() => console.log('Rate limited, retrying...'), 1000);
		}
		tries++;

		if (tries > MAX_TRIES) {
			console.log('Rate limited');
			return '';
		}
	}
	const url_to_play = await mostAccurateVideo(search_data, title);

	return url_to_play;
}

module.exports = { getPlaylistData, getPlaylistTracks, getTrack, bridgeToYoutube };