import { useState, useEffect } from 'react'
import { defaultRedirect } from '../utils/spotify-auth'
import './AuthPanel.css'

export default function AuthPanel({ isAuthenticated, user, onAuth, onClearSession, status }) {
  const [clientId, setClientId] = useState(localStorage.getItem('spotify_client_id') || '')
  const [redirectUri, setRedirectUri] = useState(localStorage.getItem('spotify_redirect_uri') || defaultRedirect())

  useEffect(() => {
    // Update redirect URI if it's still using localhost or wrong port
    if (redirectUri.includes('localhost') || !redirectUri.includes(window.location.port)) {
      const correctUri = defaultRedirect()
      setRedirectUri(correctUri)
      localStorage.setItem('spotify_redirect_uri', correctUri)
    }
  }, [])

  const handleConnect = () => {
    onAuth(clientId, redirectUri)
  }

  return (
    <section className="panel auth-panel">
      <div className="panel-header">
        <div>
          <h2>Connect Spotify</h2>
          <p>Use your client ID and redirect URI from Spotify Developer Dashboard.</p>
        </div>
        <div className="chip">PKCE</div>
      </div>

      {!isAuthenticated ? (
        <>
          <div className="form-grid">
            <label>
              Client ID
              <input
                type="text"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                placeholder="Paste your Spotify client ID"
                autoComplete="off"
              />
            </label>
            <label>
              Redirect URI
              <input
                type="text"
                value={redirectUri}
                onChange={(e) => setRedirectUri(e.target.value)}
                placeholder="http://localhost:8000/"
                autoComplete="off"
              />
            </label>
          </div>
          <div className="actions">
            <button onClick={handleConnect} className="primary">
              Connect with Spotify
            </button>
          </div>
        </>
      ) : (
        <div className="actions">
          <button onClick={onClearSession} className="ghost">
            Clear session
          </button>
        </div>
      )}

      {status && (
        <div className={`status ${status.type}`}>
          {status.message}
        </div>
      )}
    </section>
  )
}
