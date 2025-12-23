import { useState } from 'react'
import PlaylistCard from './PlaylistCard'
import './PlaylistGrid.css'

export default function PlaylistGrid({ playlists, selectedPlaylist, onSelect, onRenew }) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredPlaylists = playlists.filter(playlist =>
    playlist.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <section className="panel playlists-panel">
      <div className="panel-header">
        <div>
          <h2>Your playlists</h2>
          <p className="muted">
            {playlists.length > 0
              ? `${filteredPlaylists.length} of ${playlists.length} playlist${playlists.length !== 1 ? 's' : ''}`
              : 'Loading playlists...'}
          </p>
        </div>
        {playlists.length > 5 && (
          <div className="panel-controls">
            <label className="select">
              Search
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find a playlist..."
              />
            </label>
          </div>
        )}
      </div>

      <div className="playlist-grid">
        {filteredPlaylists.length === 0 ? (
          <div className="placeholder">No playlists found.</div>
        ) : (
          filteredPlaylists.map((playlist, index) => (
            <PlaylistCard
              key={playlist.id}
              playlist={playlist}
              index={index}
              isSelected={selectedPlaylist?.id === playlist.id}
              onSelect={() => onSelect(playlist.id)}
              onRenew={() => onRenew(playlist.id)}
            />
          ))
        )}
      </div>
    </section>
  )
}
