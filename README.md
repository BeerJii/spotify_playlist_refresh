# Mix Pulse - Spotify Mix Renewal App

A modern React app that renews your Spotify playlists with intelligent music recommendations.

## Features
- 🎵 Browse all your Spotify playlists
- 🔄 Renew playlists with similar tracks using Last.fm's collaborative filtering
- ✨ Create new playlists or replace existing ones
- 🎨 Beautiful Spotify-like UI
- ⚡ Built with React + Vite for blazing fast performance

## Tech Stack
- **React 18** - UI framework
- **Vite** - Build tool
- **Yarn** - Package manager
- **Last.fm API** - Music recommendations
- **Spotify Web API** - Playlist management

## Setup

### 1. Install Dependencies
```bash
yarn install
```

### 2. Create Spotify App
1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create a new app
3. Add redirect URI: `http://localhost:8000/`
4. Copy your Client ID

### 3. Run Development Server
```bash
yarn dev
```

The app will be available at `http://localhost:8000/`

### 4. Connect Spotify
1. Paste your Spotify Client ID
2. Click "Connect with Spotify"
3. Authorize the app
4. Start renewing your playlists!

## Project Structure
```
src/
├── components/          # React components
│   ├── Header.jsx
│   ├── AuthPanel.jsx
│   ├── PlaylistGrid.jsx
│   ├── PlaylistCard.jsx
│   ├── MixPanel.jsx
│   ├── TrackList.jsx
│   └── Footer.jsx
├── hooks/              # Custom React hooks
│   ├── useSpotifyAuth.js
│   └── usePlaylistData.js
├── utils/              # Utility functions
│   ├── config.js
│   ├── spotify-auth.js
│   ├── spotify-api.js
│   ├── lastfm.js
│   ├── crypto.js
│   └── utils.js
├── styles/             # CSS files
│   ├── index.css
│   └── App.css
├── App.jsx             # Main app component
└── main.jsx            # Entry point
```

## Scripts
- `yarn dev` - Start development server
- `yarn build` - Build for production
- `yarn preview` - Preview production build

## How It Works
1. Analyzes all tracks in your selected playlist
2. Uses Last.fm to find similar tracks
3. Filters out duplicates from the original playlist
4. Generates fresh recommendations matching the playlist's vibe
5. Creates a new playlist or replaces the current one

## License
MIT
