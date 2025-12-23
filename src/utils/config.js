// API Configuration
export const SPOTIFY_AUTH_URL = 'https://accounts.spotify.com/authorize';
export const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';
export const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

export const LASTFM_API_KEY = 'e9470225ef06962836e626f3d415ffd4';
export const LASTFM_API_BASE = 'https://ws.audioscrobbler.com/2.0/';

export const SCOPES = [
  'playlist-read-private',
  'playlist-read-collaborative',
  'user-top-read',
  'playlist-modify-public',
  'playlist-modify-private'
];

export const LIMITS = {
  playlists: 50,
  rankPlaylists: 20,
  playlistTracks: 120
};
