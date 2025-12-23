import { useState, useEffect } from 'react'
import { startAuth, handleAuthRedirect, hasValidToken, restoreSession, clearSession, loadConfig } from '../utils/spotify-auth'
import { getCurrentUser } from '../utils/spotify-api'

export function useSpotifyAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null)
  const [authStatus, setAuthStatus] = useState(null)
  const [accessToken, setAccessToken] = useState('')
  const [clientId, setClientId] = useState('')
  const [redirectUri, setRedirectUri] = useState('')

  useEffect(() => {
    initAuth()
  }, [])

  async function initAuth() {
    const config = loadConfig()
    setClientId(config.clientId)
    setRedirectUri(config.redirectUri)

    const session = restoreSession()
    setAccessToken(session.accessToken)

    try {
      const tokenData = await handleAuthRedirect(config.clientId, config.redirectUri)
      if (tokenData) {
        setAccessToken(tokenData.accessToken)
      }
    } catch (err) {
      setAuthStatus({ type: 'error', message: err.message })
      return
    }

    const session2 = restoreSession()
    if (hasValidToken(session2.expiresAt)) {
      await loadUser(session2.accessToken)
    } else {
      setAuthStatus({ type: '', message: 'Connect to load your playlists.' })
    }
  }

  async function loadUser(token) {
    try {
      setAuthStatus({ type: 'success', message: 'Loading your Spotify data...' })
      const profile = await getCurrentUser(token)
      setUser(profile)
      setIsAuthenticated(true)
      const displayName = profile.display_name || profile.id || 'Spotify user'
      setAuthStatus({ type: 'success', message: `Connected as ${displayName}.` })
    } catch (err) {
      setAuthStatus({ type: 'error', message: err.message })
    }
  }

  async function handleAuth(clientId, redirectUri) {
    try {
      await startAuth(clientId, redirectUri)
    } catch (err) {
      setAuthStatus({ type: 'error', message: err.message })
    }
  }

  function handleClearSession() {
    clearSession()
    setIsAuthenticated(false)
    setUser(null)
    setAccessToken('')
    setAuthStatus({ type: 'success', message: 'Session cleared. Connect again.' })
  }

  return {
    isAuthenticated,
    user,
    accessToken,
    handleAuth,
    handleClearSession,
    authStatus
  }
}
