import { useState } from 'react'
import TrackList from './TrackList'
import './MixPanel.css'

export default function MixPanel({ selectedPlaylist, recommendations, onSaveNew, onReplace, status }) {
  const [trackCount, setTrackCount] = useState(50)

  return (
    <section className="panel mix-panel">
      <div className="panel-header">
        <div>
          <h2>Renewed mix</h2>
          <p className="muted">Fresh tracks that match the vibe of your selected mix.</p>
        </div>
        <div className="panel-controls">
          <label className="select">
            Min tracks
            <input
              type="number"
              min="30"
              max="200"
              value={trackCount}
              onChange={(e) => setTrackCount(e.target.value)}
            />
          </label>
          {recommendations.length > 0 && (
            <>
              <button onClick={onSaveNew} className="primary">
                Create New Playlist
              </button>
              <button onClick={onReplace} className="primary">
                Replace Current
              </button>
            </>
          )}
        </div>
      </div>

      {selectedPlaylist ? (
        <div className="selected-playlist">
          {selectedPlaylist.images?.[0]?.url && (
            <img src={selectedPlaylist.images[0].url} alt={selectedPlaylist.name} />
          )}
          <div>
            <h3>{selectedPlaylist.name}</h3>
            <p>{selectedPlaylist.trackCount} tracks in this mix.</p>
          </div>
        </div>
      ) : (
        <div className="placeholder">
          Select a mix and click renew to see fresh recommendations.
        </div>
      )}

      {status && (
        <div className={`status ${status.type}`}>
          {status.message}
        </div>
      )}

      <TrackList tracks={recommendations} />
    </section>
  )
}
