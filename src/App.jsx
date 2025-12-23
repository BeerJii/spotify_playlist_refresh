import { useState, useEffect } from 'react'
import Header from './components/Header'
import AuthPanel from './components/AuthPanel'
import PlaylistGrid from './components/PlaylistGrid'
import MixPanel from './components/MixPanel'
import Footer from './components/Footer'
import { useSpotifyAuth } from './hooks/useSpotifyAuth'
import { usePlaylistData } from './hooks/usePlaylistData'
import './styles/App.css'

function App() {
  const {
    isAuthenticated,
    user,
    accessToken,
    handleAuth,
    handleClearSession,
    authStatus
  } = useSpotifyAuth()

  const {
    playlists,
    selectedPlaylist,
    selectPlaylist,
    renewMix,
    recommendations,
    savePlaylist,
    replacePlaylist,
    status
  } = usePlaylistData(isAuthenticated, accessToken)

  return (
    <div className="app">
      <Header />

      <main className="main-content">
        <AuthPanel
          isAuthenticated={isAuthenticated}
          user={user}
          onAuth={handleAuth}
          onClearSession={handleClearSession}
          status={authStatus}
        />

        {isAuthenticated && (
          <>
            <PlaylistGrid
              playlists={playlists}
              selectedPlaylist={selectedPlaylist}
              onSelect={selectPlaylist}
              onRenew={renewMix}
            />

            <MixPanel
              selectedPlaylist={selectedPlaylist}
              recommendations={recommendations}
              onSaveNew={savePlaylist}
              onReplace={replacePlaylist}
              status={status}
            />
          </>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default App
