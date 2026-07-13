import React, { useState, useEffect, useRef } from 'react';
import '../styles/AudioPlayer.css';

function AudioPlayer({ song, isPlaying, onPlayPause, onNext, onPrevious }) {
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const playerRef = useRef(null);
  const [showPlayer, setShowPlayer] = useState(false);

  useEffect(() => {
    if (!song) return;

    if (song.source === 'youtube' && song.youtubeId) {
      setShowPlayer(true);
      loadYouTubeAPI();
    }
  }, [song]);

  const loadYouTubeAPI = () => {
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.body.appendChild(tag);
    }
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!song) {
    return <div className="audio-player empty">Select a song to play</div>;
  }

  return (
    <div className="audio-player">
      <div className="player-content">
        <div className="player-info">
          <img src={song.cover} alt={song.title} className="player-cover" />
          <div className="player-details">
            <h3>{song.title}</h3>
            <p>{song.artist}</p>
            {song.source === 'youtube' && <span className="source-badge">▶ YouTube</span>}
          </div>
        </div>

        <div className="player-controls">
          <button onClick={onPrevious} className="control-btn" title="Previous">
            ⏮
          </button>
          <button
            onClick={() => onPlayPause(!isPlaying)}
            className="control-btn play-btn"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? '⏸' : '▶'}
          </button>
          <button onClick={onNext} className="control-btn" title="Next">
            ⏭
          </button>
        </div>

        <div className="player-progress">
          <span>{formatTime(currentTime)}</span>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}></div>
            <input
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={(e) => setCurrentTime(parseFloat(e.target.value))}
              className="progress-input"
            />
          </div>
          <span>{formatTime(duration)}</span>
        </div>

        <div className="player-volume">
          <span>🔊</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="volume-slider"
          />
        </div>
      </div>

      {song.source === 'youtube' && song.youtubeId && (
        <div className="youtube-player-container">
          <div className="youtube-player">
            <iframe
              ref={playerRef}
              width="100%"
              height="300"
              src={`https://www.youtube.com/embed/${song.youtubeId}?enablejsapi=1&autoplay=${isPlaying ? 1 : 0}`}
              title={song.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      )}
    </div>
  );
}

export default AudioPlayer;
