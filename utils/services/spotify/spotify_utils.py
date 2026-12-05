import sys
import json
from spotify_scraper import SpotifyClient

if len(sys.argv) != 3:
    # The message has to go to stderr with a non-zero exit code, otherwise node
    # reads it back as JSON and fails with a SyntaxError instead of the real reason
    print(f"This function was waiting for 2 arguments, but it received {len(sys.argv) - 1}", file=sys.stderr)
    sys.exit(2)

def get_track(url: str):
    with SpotifyClient() as client:
        track = client.get_track(url)
        artists = []
        for artist in track.artists:
            artists.append(artist.name)
        artists = ", ".join(artists)
        return [f'{artists} - {track.name}', track.images[0].url if track.images else None]

def get_playlist_tracks(url: str) -> list:
    tracks = []
    with SpotifyClient() as client:
        playlist = client.get_playlist(url, max_tracks=None).tracks
        for element in playlist:
            try:
                if element.track is None:
                    continue
                artists = []
                for artist in element.track.artists:
                    artists.append(artist.name)
                artists = ", ".join(artists)
                tracks.append([f'{artists} - {element.track.name}', element.track.images[0].url if element.track.images else None])
            except Exception as error:
                print(f"Skipping a track of the playlist: {error}", file=sys.stderr)
    return tracks

def get_playlist_data(url: str) -> list:
    with SpotifyClient() as client:
        playlist = client.get_playlist(url, max_tracks=0)
        return [playlist.name, playlist.images[0].url if playlist.images else None, playlist.total_tracks, playlist.share_url]

if __name__ == "__main__":
    use = sys.argv[1]
    url = sys.argv[2]

    if use == 'tracks':
        data = get_playlist_tracks(url)
    elif use == 'data':
        data = get_playlist_data(url)
    elif use == 'track':
        data = get_track(url)
    else:
        print(f"Unknown option {use!r}, expected 'tracks', 'data' or 'track'", file=sys.stderr)
        sys.exit(2)

    print(json.dumps(data))
    sys.stdout.flush()
