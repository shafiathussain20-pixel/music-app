import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import AudioPlayer from './components/AudioPlayer';
import Sidebar from './components/Sidebar';
import MainContent from './components/MainContent';
import ImportModal from './components/ImportModal';

function App() {
  const [songs, setSongs] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentView, setCurrentView] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showImportModal, setShowImportModal] = useState(false);

  useEffect(() => {
    fetchSongs();
    fetchPlaylists();
  }, []);

  const fetchSongs = async () => {
    try {
      const response = await axios.get('/api/songs');
      setSongs(response.data);
    } catch (error) {
      console.error('Error fetching songs:', error);
    }
  };

  const fetchPlaylists = async () => {
    try {
      const response = await axios.get('/api/playlists');
      setPlaylists(response.data);
    } catch (error) {
      console.error('Error fetching playlists:', error);
    }
  };

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (query.trim()) {
      try {
        const response = await axios.get(`/api/songs/search/${query}`);
        setSearchResults(response.data);
        setCurrentView('search');
      } catch (error) {
        console.error('Error searching:', error);
      }
    }
  };

  const handleAddPlaylist = async (name, description) => {
    try {
      await axios.post('/api/playlists', { name, description });
      fetchPlaylists();
    } catch (error) {
      console.error('Error creating playlist:', error);
    }
  };

  const handleAddToPlaylist = async (playlistId, songId) => {
    try {
      await axios.post(`/api/playlists/${playlistId}/songs/${songId}`);
      fetchPlaylists();
    } catch (error) {
      console.error('Error adding song to playlist:', error);
    }
  };

  return (
    <div className="app">
      <div className="app-container">
        <Sidebar
          playlists={playlists}
          onNavigate={setCurrentView}
          onSearch={handleSearch}
          onAddPlaylist={handleAddPlaylist}
          onImport={() => setShowImportModal(true)}
        />
        <MainContent
          currentView={currentView}
          songs={songs}
          playlists={playlists}
          searchResults={searchResults}
          searchQuery={searchQuery}
          currentSong={currentSong}
          onSongSelect={setCurrentSong}
          onAddToPlaylist={handleAddToPlaylist}
        />
      </div>
      <AudioPlayer
        song={currentSong}
        isPlaying={isPlaying}
        onPlayPause={setIsPlaying}
        onNext={() => {
          const currentIndex = songs.findIndex(s => s.id === currentSong?.id);
          if (currentIndex < songs.length - 1) {
            setCurrentSong(songs[currentIndex + 1]);
          }
        }}
        onPrevious={() => {
          const currentIndex = songs.findIndex(s => s.id === currentSong?.id);
          if (currentIndex > 0) {
            setCurrentSong(songs[currentIndex - 1]);
          }
        }}
      />
      <ImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImportSuccess={fetchSongs}
      />
    </div>
  );
}

export default App;
