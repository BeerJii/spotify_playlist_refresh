import { useState, useEffect } from 'react'
import { loadPlaylists, loadPlaylistTracks, createPlaylist, replacePlaylistTracks, addTracksToPlaylist, getCurrentUser } from '../utils/spotify-api'
import { getLastFmRecommendations } from '../utils/lastfm'

export function usePlaylistData(isAuthenticated, accessToken) {
  const [playlists, setPlaylists] = useState([])
  const [selectedPlaylist, setSelectedPlaylist] = useState(null)
  const [playlistTracks, setPlaylistTracks] = useState(new Map())
  const [recommendations, setRecommendations] = useState([])
  const [currentPlaylistId, setCurrentPlaylistId] = useState(null)
  const [status, setStatus] = useState(null)

  useEffect(() => {
    if (isAuthenticated && accessToken) {
      loadAllPlaylists()
    }
  }, [isAuthenticated, accessToken])

  async function loadAllPlaylists() {
    try {
      const data = await loadPlaylists(accessToken)
      setPlaylists(data)
    } catch (err) {
      setStatus({ type: 'error', message: err.message })
    }
  }

  async function selectPlaylist(playlistId) {
    const playlist = playlists.find(p => p.id === playlistId)
    if (!playlist) return

    setSelectedPlaylist(playlist)
    setStatus({ type: 'success', message: 'Loading mix tracks...' })

    try {
      let tracks = playlistTracks.get(playlistId)
      if (!tracks) {
        tracks = await loadPlaylistTracks(playlistId, accessToken)
        setPlaylistTracks(prev => new Map(prev).set(playlistId, tracks))
      }

      const playlistWithTracks = { ...playlist, trackCount: tracks.length }
      setSelectedPlaylist(playlistWithTracks)
      setStatus({ type: 'success', message: 'Mix loaded. Click renew to get fresh recommendations.' })
    } catch (err) {
      setStatus({ type: 'error', message: err.message })
    }
  }

  async function renewMix(playlistId) {
    const playlist = playlists.find(p => p.id === playlistId)
    if (!playlist) return

    setSelectedPlaylist(playlist)
    setStatus({ type: 'success', message: 'Loading playlist...' })

    try {
      let tracks = playlistTracks.get(playlistId)
      if (!tracks) {
        tracks = await loadPlaylistTracks(playlistId, accessToken)
        setPlaylistTracks(prev => new Map(prev).set(playlistId, tracks))
      }

      if (!tracks.length) {
        setStatus({ type: 'error', message: 'No tracks found in this playlist.' })
        return
      }

      const targetCount = Math.max(tracks.length, 50)
      setStatus({ type: 'success', message: `Analyzing all ${tracks.length} tracks in the playlist...` })

      setCurrentPlaylistId(playlistId)
      const recs = await getLastFmRecommendations(tracks, targetCount * 2, accessToken)

      // Filter duplicates
      const existingTrackIds = new Set(tracks.map(t => t.id))
      const existingTrackNames = new Set(tracks.map(t => (t.name + t.artists).toLowerCase()))

      const freshOnly = recs.filter(track => {
        const trackKey = (track.name + track.artists).toLowerCase()
        return !existingTrackIds.has(track.id) && !existingTrackNames.has(trackKey)
      })

      const fresh = freshOnly.slice(0, targetCount).map(track => ({ type: 'new', track }))
      setRecommendations(fresh)

      const msg = fresh.length >= tracks.length
        ? `Found ${fresh.length} NEW tracks (original: ${tracks.length})!`
        : `Found ${fresh.length} NEW tracks (wanted ${targetCount}, filtered out duplicates)`
      setStatus({ type: 'success', message: msg })
    } catch (err) {
      setStatus({ type: 'error', message: err.message })
    }
  }

  async function savePlaylist() {
    if (!recommendations.length || !selectedPlaylist) return

    try {
      setStatus({ type: 'success', message: 'Creating new playlist...' })
      const user = await getCurrentUser(accessToken)
      const playlistName = `Renewed: ${selectedPlaylist.name}`
      const description = `Renewed with ${recommendations.length} tracks - Similar to ${selectedPlaylist.name}`

      const newPlaylist = await createPlaylist(user.id, playlistName, description, accessToken)
      const trackUris = recommendations.map(item => `spotify:track:${item.track.id}`)
      await addTracksToPlaylist(newPlaylist.id, trackUris, accessToken)

      setStatus({ type: 'success', message: `Created "${playlistName}" with ${trackUris.length} tracks!` })

      // Refresh playlists
      setTimeout(() => loadAllPlaylists(), 1000)
    } catch (err) {
      setStatus({ type: 'error', message: `Failed to save: ${err.message}` })
    }
  }

  async function replacePlaylist() {
    if (!recommendations.length || !currentPlaylistId) return

    try {
      setStatus({ type: 'success', message: 'Replacing playlist tracks...' })
      const trackUris = recommendations.map(item => `spotify:track:${item.track.id}`)
      await replacePlaylistTracks(currentPlaylistId, trackUris, accessToken)
      setStatus({ type: 'success', message: `Playlist replaced with ${trackUris.length} new tracks!` })
    } catch (err) {
      setStatus({ type: 'error', message: `Failed to save: ${err.message}` })
    }
  }

  return {
    playlists,
    selectedPlaylist,
    selectPlaylist,
    renewMix,
    recommendations,
    savePlaylist,
    replacePlaylist,
    status
  }
}
