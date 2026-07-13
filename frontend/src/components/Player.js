import React from 'react';
import '../styles/Player.css';

function Player({ song, isPlaying, onPlayPause, onNext, onPrevious }) {
  const formatTime = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!song) {
    return <div className="player empty">Select a song to play</div>;
  }

  return (
    <div className="player">
      <div className="player-content">
        <div className="player-info">
          <img src={song.cover} alt={song.title} className="player-cover" />
          <div className="player-details">
            <h3>{song.title}</h3>
            <p>{song.artist}</p>
          </div>
        </div>
        <div className="player-controls">
          <button onClick={onPrevious} className="control-btn">⏮</button>
          <button onClick={() => onPlayPause(!isPlaying)} className="control-btn play-btn">
            {isPlaying ? '⏸' : '▶'}
          </button>
          <button onClick={onNext} className="control-btn">⏭</button>
        </div>
        <div className="player-progress">
          <span>0:00</span>
          <div className="progress-bar">
            <div className="progress-fill"></div>
          </div>
          <span>{formatTime(song.duration)}</span>
        </div>
      </div>
    </div>
  );
}

export default Player;
