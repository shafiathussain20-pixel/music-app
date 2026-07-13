import React, { useState } from 'react';
import axios from 'axios';
import '../styles/ImportModal.css';

function ImportModal({ isOpen, onClose, onImportSuccess }) {
  const [importType, setImportType] = useState('playlist');
  const [playlistId, setPlaylistId] = useState('');
  const [channelId, setChannelId] = useState('');
  const [apiKey, setApiKey] = useState(localStorage.getItem('youtubeApiKey') || '');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSaveApiKey = () => {
    if (apiKey.trim()) {
      localStorage.setItem('youtubeApiKey', apiKey);
      setMessage('API key saved!');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleImportPlaylist = async () => {
    if (!playlistId.trim()) {
      setError('Please enter a playlist ID');
      return;
    }
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await axios.post('/api/import/youtube-playlist', {
        playlistId: playlistId.trim()
      });
      
      setMessage(`Imported ${response.data.imported} songs!`);
      setPlaylistId('');
      onImportSuccess?.();
      setTimeout(() => {
        setMessage('');
        onClose();
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Import failed');
    } finally {
      setLoading(false);
    }
  };

  const handleImportChannel = async () => {
    if (!channelId.trim()) {
      setError('Please enter a channel ID');
      return;
    }
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await axios.post('/api/import/youtube-channel', {
        channelId: channelId.trim()
      });
      
      setMessage(`Imported ${response.data.imported} songs!`);
      setChannelId('');
      onImportSuccess?.();
      setTimeout(() => {
        setMessage('');
        onClose();
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Import failed');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal import-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Import from YouTube</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="import-content">
          {/* API Key Section */}
          <div className="api-key-section">
            <h3>YouTube API Key</h3>
            <p className="hint">Get your API key from <a href="https://console.cloud.google.com" target="_blank" rel="noopener noreferrer">Google Cloud Console</a></p>
            <div className="input-group">
              <input
                type="password"
                placeholder="Enter your YouTube API key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                disabled={loading}
              />
              <button onClick={handleSaveApiKey} disabled={loading || !apiKey.trim()} className="btn-save">
                Save Key
              </button>
            </div>
          </div>

          {/* Import Type Selector */}
          <div className="import-type-section">
            <label className="radio-option">
              <input
                type="radio"
                value="playlist"
                checked={importType === 'playlist'}
                onChange={(e) => setImportType(e.target.value)}
                disabled={loading}
              />
              <span>Import Playlist</span>
            </label>
            <label className="radio-option">
              <input
                type="radio"
                value="channel"
                checked={importType === 'channel'}
                onChange={(e) => setImportType(e.target.value)}
                disabled={loading}
              />
              <span>Import Channel</span>
            </label>
          </div>

          {/* Playlist Import */}
          {importType === 'playlist' && (
            <div className="import-input-section">
              <label>Playlist ID</label>
              <p className="hint">Find the playlist ID in the YouTube URL (after list=)</p>
              <input
                type="text"
                placeholder="e.g., PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf"
                value={playlistId}
                onChange={(e) => setPlaylistId(e.target.value)}
                disabled={loading}
              />
              <button
                onClick={handleImportPlaylist}
                disabled={loading || !playlistId.trim()}
                className="btn-import"
              >
                {loading ? 'Importing...' : 'Import Playlist'}
              </button>
            </div>
          )}

          {/* Channel Import */}
          {importType === 'channel' && (
            <div className="import-input-section">
              <label>Channel ID</label>
              <p className="hint">Find the channel ID on the YouTube channel's "About" page</p>
              <input
                type="text"
                placeholder="e.g., UCxxxxxxxxxxxxxxxxxxxxxxxx"
                value={channelId}
                onChange={(e) => setChannelId(e.target.value)}
                disabled={loading}
              />
              <button
                onClick={handleImportChannel}
                disabled={loading || !channelId.trim()}
                className="btn-import"
              >
                {loading ? 'Importing...' : 'Import Channel'}
              </button>
            </div>
          )}

          {/* Messages */}
          {message && <div className="message success">{message}</div>}
          {error && <div className="message error">{error}</div>}
        </div>

        <div className="modal-footer">
          <button onClick={onClose} className="btn-cancel">Close</button>
        </div>
      </div>
    </div>
  );
}

export default ImportModal;
