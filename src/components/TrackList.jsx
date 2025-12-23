import './TrackList.css'

export default function TrackList({ tracks }) {
  if (tracks.length === 0) {
    return (
      <div className="placeholder">
        Select a mix and click renew to see recommendations.
      </div>
    )
  }

  return (
    <div className="track-list">
      {tracks.map((item, index) => (
        <div key={index} className="track-item">
          <div className="track-art">
            {item.track.image ? (
              <img src={item.track.image} alt={item.track.name} />
            ) : (
              <span>{item.track.name[0]?.toUpperCase()}</span>
            )}
          </div>

          <div className="track-meta">
            <h4>{item.track.name}</h4>
            <p>{item.track.artists}</p>
          </div>

          <div className="track-tags">
            {item.track.url && (
              <a
                href={item.track.url}
                target="_blank"
                rel="noreferrer"
                className="track-link"
              >
                Open in Spotify
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
