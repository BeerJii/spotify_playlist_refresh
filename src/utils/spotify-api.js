// Spotify API Functions
import { SPOTIFY_API_BASE, LIMITS } from './config.js';

export async function apiFetch(url, accessToken, options = {}) {
  const fullUrl = url.startsWith('http') ? url : SPOTIFY_API_BASE + url;
  const response = await fetch(fullUrl, {
    ...options,
    headers: {
      Authorization: 'Bearer ' + accessToken,
      ...(options.headers || {})
    }
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data.error && data.error.message ? data.error.message : 'Spotify request failed.';
    throw new Error(message);
  }
  return data;
}

export async function getCurrentUser(accessToken) {
  return await apiFetch('/me', accessToken);
}

export async function loadPlaylists(accessToken) {
  let url = '/me/playlists?limit=50';
  const playlists = [];
  while (url && playlists.length < LIMITS.playlists) {
    const data = await apiFetch(url, accessToken);
    playlists.push(...(data.items || []));
    url = data.next;
  }

  console.log('Total playlists loaded:', playlists.length);
  return playlists.slice(0, LIMITS.playlists);
}

export async function loadPlaylistTracks(playlistId, accessToken) {
  let url = '/playlists/' + playlistId + '/tracks?limit=100&fields=items(track(id,name,artists(id,name),album(images),external_urls)),next';
  const tracks = [];
  while (url && tracks.length < LIMITS.playlistTracks) {
    const data = await apiFetch(url, accessToken);
    (data.items || []).forEach((item) => {
      const normalized = normalizeTrack(item.track);
      if (normalized) {
        tracks.push(normalized);
      }
    });
    url = data.next;
  }
  return tracks;
}

export async function searchSpotifyTrack(query, accessToken) {
  const params = new URLSearchParams({
    q: query,
    type: 'track',
    limit: '1'
  });

  const data = await apiFetch('/search?' + params.toString(), accessToken);
  return (data.tracks?.items || []).map(normalizeTrack).filter(Boolean);
}

export async function createPlaylist(userId, name, description, accessToken) {
  const playlistData = {
    name,
    description,
    public: false
  };

  return await apiFetch('/users/' + userId + '/playlists', accessToken, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(playlistData)
  });
}

export async function replacePlaylistTracks(playlistId, trackUris, accessToken) {
  // Clear playlist
  await apiFetch('/playlists/' + playlistId + '/tracks', accessToken, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ uris: [] })
  });

  // Add new tracks
  await apiFetch('/playlists/' + playlistId + '/tracks', accessToken, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ uris: trackUris })
  });
}

export async function addTracksToPlaylist(playlistId, trackUris, accessToken) {
  await apiFetch('/playlists/' + playlistId + '/tracks', accessToken, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ uris: trackUris })
  });
}

function normalizeTrack(track) {
  if (!track || !track.id) {
    return null;
  }
  const artists = (track.artists || []).map((artist) => artist.name).join(', ');
  const artistIds = (track.artists || []).map((artist) => artist.id).filter(Boolean);
  const images = track.album && track.album.images ? track.album.images : [];
  const image = images[1]?.url || images[0]?.url || '';
  return {
    id: track.id,
    name: track.name || 'Unknown track',
    artists: artists || 'Unknown artist',
    artistIds,
    image,
    url: track.external_urls ? track.external_urls.spotify : ''
  };
}
