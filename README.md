# Monika

Monika is a Discord music bot. This version is a full rewrite of the old bot.

## Features

- Plays YouTube links or text searches, with autocomplete in `/play`.
- Plays Deezer tracks, playlists and albums, including `link.deezer.com` short links.
- Plays Spotify tracks and playlists by matching each track to a YouTube video. The matcher scores candidates and rejects remixes, slowed versions, covers and karaoke. Matches are cached.
- Controls playback with slash commands or the buttons under the now-playing message: skip, pause/resume, shuffle, stop.
- Requires users to be in the bot's voice channel to control it.
- Sends errors and control confirmations as ephemeral messages.

## Commands

| Command    | Description                                                         |
|------------|---------------------------------------------------------------------|
| `/play`    | Add a track or playlist (YouTube, Spotify or Deezer link, or text) |
| `/pause`   | Pause playback                                                      |
| `/resume`  | Resume playback                                                     |
| `/skip`    | Skip to the next track                                              |
| `/shuffle` | Toggle queue shuffle                                                |
| `/stop`    | Stop playback and clear the queue                                   |
| `/ping`    | Show bot latency                                                    |

## Project structure

- `index.js`: entry point. Loads commands and events, registers the YouTube and Deezer extractors, and connects to Discord.
- `deploy.js`: registers slash commands with Discord.
- `commands/`: one file per command.
- `events/`: Discord event and button handlers.
- `utils/`: URL helpers, Spotify and YouTube services, the Python Spotify wrapper, the title-to-video cache, per-server playback state and the embed template.

## Installation

1. Install Node.js 22+ and FFmpeg.
2. Run `npm ci`.
3. Create a Python virtual environment in `.venv` and install `spotifyscraper`. The bot calls `.venv/bin/python` directly.
4. Create `config.json` at the project root. It is Git-ignored, so never commit it.

   ```json
   {
     "token": "Discord bot token",
     "clientId": "Discord application ID",
     "deezerDecryptionKey": "Deezer extractor decryption key",
     "deezerARL": "ARL cookie of the Deezer account used for the catalog"
   }
   ```
5. Run `node deploy.js` once to register the commands, then `node index.js` to start the bot.

## TO-DO list

- [ ] Add `/queue` command to display the current tracks in the queue.
- [ ] Add `/volume` command to change the player volume.
- [ ] Migrate all Spotify bridging to [discord-spotify-player](https://github.com/iTsMaaT/discord-player-spotify). This will eliminate the need for Python.