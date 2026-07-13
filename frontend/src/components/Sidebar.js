import React, { useState } from 'react';
import '../styles/Sidebar.css';

function Sidebar({ playlists, onNavigate, onSearch, onAddPlaylist, onImport }) {
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [playlistName, setPlaylistName] = useState('');
  const [playlistDesc, setPlaylistDesc] = useState('');

  const handleCreatePlaylist = () => {
    if (playlistName.trim()) {
      onAddPlaylist(playlistName, playlistDesc);
      setPlaylistName('');
      setPlaylistDesc('');
      setShowPlaylistModal(false);
    }
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h1>🎵 Music App</h1>
      </div>

      <div className="search-box">
        <input
          type="text"
          placeholder="Search songs, artists..."
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>

      <nav className="sidebar-nav">
        <button className="nav-item" onClick={() => onNavigate('home')}>
          🏠 Home
        </button>
        <button className="nav-item" onClick={() => onNavigate('library')}>
          📚 Library
        </button>
        <button className="nav-item import-btn" onClick={onImport}>
          📥 Import YouTube
        </button>
      </nav>

      <div className="playlists-section">
        <div className="playlists-header">
          <h3>Playlists</h3>
          <button
            className="add-btn"
            onClick={() => setShowPlaylistModal(true)}
            title="Create new playlist"
          >
            +
          </button>
        </div>
        <div className="playlists-list">
          {playlists.map((playlist) => (
            <button
              key={playlist.id}
              className="playlist-item"
              onClick={() => onNavigate(`playlist-${playlist.id}`)}
            >
              {playlist.name}
            </button>
          ))}
        </div>
      </div>

      {showPlaylistModal && (
        <div className="modal-overlay" onClick={() => setShowPlaylistModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Create Playlist</h2>
            <input
              type="text"
              placeholder="Playlist name"
              value={playlistName}
              onChange={(e) => setPlaylistName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleCreatePlaylist()}
            />
            <textarea
              placeholder="Description (optional)"
              value={playlistDesc}
              onChange={(e) => setPlaylistDesc(e.target.value)}
            />
            <div className="modal-buttons">
              <button onClick={handleCreatePlaylist} className="btn-primary">
                Create
              </button>
              <button onClick={() => setShowPlaylistModal(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Sidebar;
