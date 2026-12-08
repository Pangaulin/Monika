# Monika

Monika is a Discord music bot. This version is a full rewrite of the old bot.

## Features

- Plays YouTube videos, playlists or text searches, with autocomplete in `/play`. YouTube music links are not supported.
- Plays Deezer tracks, playlists and albums, including `link.deezer.com` short links.
- Plays Spotify tracks playlists and albums, by bridging tracks to YouTube Music.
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

- `index.js`: entry point. Loads commands and events, registers the YouTube, Spotify and Deezer extractors, and connects to Discord.
- `deploy.js`: registers slash commands with Discord.
- `commands/`: command files.
- `events/`: Discord event and button handlers.
- `utils/`: URL helpers and YouTube services, per-server playback state and the embed template.

## Installation

1. Install Node.js 22+ and FFmpeg.
2. Run `npm ci`.
3. Create `config.json` at the project root. It is Git-ignored, so never commit it.

   ```json
   {
     "token": "Discord bot token",
     "clientId": "Discord application ID",
     "deezerDecryptionKey": "Deezer extractor decryption key",
     "deezerARL": "ARL cookie of the Deezer account used for the catalog"
   }
   ```
4. Run `node deploy.js` once to register the commands, then `node --openssl-legacy-provider index.js` to start the bot.

## TO-DO list

- [ ] Add `/queue` command to display the current tracks in the queue.
- [ ] Add `/volume` command to change the player volume.
- [x] ~~Fix YouTube metadata.~~
- [x] ~~Add explicit support to YouTube playlists.~~
- [x] ~~Remove session.js, which was used for the legacy Spotify-to-YouTube bridge.~~
- [x] ~~Migrate all Spotify bridging to [discord-spotify-player](https://github.com/iTsMaaT/discord-player-spotify). This will eliminate the need for Python.~~
