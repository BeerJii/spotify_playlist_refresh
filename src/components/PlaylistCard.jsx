import './PlaylistCard.css'

export default function PlaylistCard({ playlist, index, isSelected, onSelect, onRenew }) {
  const image = playlist.images?.[0]?.url
  const trackCount = playlist.tracks?.total || 0

  return (
    <div
      className={`playlist-card ${isSelected ? 'selected' : ''}`}
      style={{ '--i': index }}
      onClick={onSelect}
    >
      <div className="playlist-art">
        {image ? (
          <img src={image} alt={playlist.name} />
        ) : (
          <span>{playlist.name[0]?.toUpperCase()}</span>
        )}
      </div>

      <div className="playlist-meta">
        <h3>{playlist.name}</h3>
        <span>{trackCount} tracks</span>
      </div>

      <button
        className="renew-btn"
        onClick={(e) => {
          e.stopPropagation()
          onRenew()
        }}
        title="Renew this mix"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
          <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
        </svg>
      </button>
    </div>
  )
}
