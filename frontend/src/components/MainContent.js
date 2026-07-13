import React, { useState } from 'react';
import '../styles/MainContent.css';

function MainContent({
  currentView,
  songs,
  playlists,
  searchResults,
  searchQuery,
  currentSong,
  onSongSelect,
  onAddToPlaylist,
}) {
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);

  const renderSongList = (songList, title) => (
    <div className="content-section">
      <h2>{title}</h2>
      <div className="songs-list">
        {songList.map((song) => (
          <div
            key={song.id}
            className={`song-card ${currentSong?.id === song.id ? 'active' : ''}`}
            onClick={() => onSongSelect(song)}
          >
            <img src={song.cover} alt={song.title} />
            <div className="song-info">
              <h3>{song.title}</h3>
              <p>{song.artist}</p>
              <span className="song-album">{song.album}</span>
            </div>
            <div className="song-actions">
              <select
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  if (e.target.value) {
                    onAddToPlaylist(e.target.value, song.id);
                    e.target.value = '';
                  }
                }}
              >
                <option value="">Add to playlist</option>
                {playlists.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (currentView === 'home') {
    return <div className="main-content">{renderSongList(songs, 'All Songs')}</div>;
  }

  if (currentView === 'library') {
    return <div className="main-content">{renderSongList(songs, 'My Library')}</div>;
  }

  if (currentView === 'search') {
    return (
      <div className="main-content">
        {renderSongList(
          searchResults,
          `Search Results for "${searchQuery}" (${searchResults.length})`
        )}
      </div>
    );
  }

  if (currentView.startsWith('playlist-')) {
    const playlistId = currentView.split('-')[1];
    const playlist = playlists.find((p) => p.id === playlistId);
    if (!playlist) return <div className="main-content">Playlist not found</div>;

    return (
      <div className="main-content">
        <div className="playlist-header">
          <h2>{playlist.name}</h2>
          <p>{playlist.description}</p>
          <p className="song-count">{playlist.songs?.length || 0} songs</p>
        </div>
        {playlist.songs && playlist.songs.length > 0 ? (
          renderSongList(playlist.songs, 'Songs')
        ) : (
          <p className="empty-message">No songs in this playlist yet</p>
        )}
      </div>
    );
  }

  return <div className="main-content">Select a view</div>;
}

export default MainContent;
