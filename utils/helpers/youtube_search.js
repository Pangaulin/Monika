const { getVideoId } = require('discord-player-youtubei');
const youtubesearchapi = require('youtube-search-api');

async function searchTitle(title, max = 20) {
	const results = await youtubesearchapi.GetListByKeyword(title, false, max, [{ type: 'video' }]);
	return results;
}

async function getVideoByURL(url) {
	/*
		`getVideoId` throws on anything that is not a plain video link (playlist, channel,
		http://, music.youtube.com…), so the whole lookup has to stay inside this try
	*/
	try {
		const id = await getVideoId(url);

		return await youtubesearchapi.GetVideoDetails(id);
	}
	catch {
		return undefined;
	}
}

module.exports = { searchTitle, getVideoByURL };