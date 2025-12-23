// Last.fm Integration
import { LASTFM_API_KEY, LASTFM_API_BASE } from './config.js';
import { unique } from './utils.js';
import { searchSpotifyTrack } from './spotify-api.js';

export async function getLastFmRecommendations(tracks, count, accessToken) {
  const similarTracks = [];
  const sampledTracks = tracks;

  console.log('Analyzing', sampledTracks.length, 'tracks to find', count, 'recommendations...');

  let processed = 0;
  for (const track of sampledTracks) {
    processed++;
    if (processed % 10 === 0) {
      console.log('Processed', processed, '/', sampledTracks.length, 'tracks...');
    }

    try {
      const params = new URLSearchParams({
        method: 'track.getsimilar',
        artist: track.artists,
        track: track.name,
        api_key: LASTFM_API_KEY,
        format: 'json',
        limit: '15'
      });

      const response = await fetch(LASTFM_API_BASE + '?' + params.toString());
      const data = await response.json();

      if (data.similartracks && data.similartracks.track) {
        const similar = Array.isArray(data.similartracks.track)
          ? data.similartracks.track
          : [data.similartracks.track];

        similarTracks.push(...similar.slice(0, 8));
      }
    } catch (err) {
      console.warn('Last.fm error for track:', track.name, err);
    }

    await new Promise(resolve => setTimeout(resolve, 50));
  }

  console.log('Found', similarTracks.length, 'similar tracks');

  // Search for these tracks on Spotify
  const spotifyTracks = [];
  const uniqueTracks = unique(similarTracks.map(t => t.artist?.name + ' ' + t.name));

  console.log('Searching Spotify for', uniqueTracks.length, 'unique similar tracks...');

  for (const query of uniqueTracks) {
    try {
      const searchResults = await searchSpotifyTrack(query, accessToken);
      if (searchResults.length > 0) {
        spotifyTracks.push(searchResults[0]);
      }

      if (spotifyTracks.length >= count) {
        break;
      }
    } catch (err) {
      console.warn('Spotify search error:', err);
    }
  }

  console.log('Final result:', spotifyTracks.length, 'tracks found (requested:', count, ')');
  return spotifyTracks;
}
