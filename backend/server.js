const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const sequelize = require('./database');
const { Song, Playlist } = require('./models');

const app = express();
const PORT = process.env.PORT || 5000;
const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;

app.use(cors());
app.use(express.json());

// Initialize database
async function initializeDatabase() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully');
    await sequelize.sync({ alter: false });
    
    // Seed initial data if database is empty
    const songCount = await Song.count();
    if (songCount === 0) {
      await seedInitialData();
    }
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
}

async function seedInitialData() {
  try {
    const initialSongs = [
      {
        title: 'Midnight Dreams',
        artist: 'Luna Echo',
        album: 'Neon Nights',
        duration: 243,
        genre: 'Electronic',
        cover: 'https://via.placeholder.com/200?text=Midnight+Dreams',
        source: 'local'
      },
      {
        title: 'Electric Soul',
        artist: 'Synth Wave',
        album: 'Digital Hearts',
        duration: 264,
        genre: 'Synthwave',
        cover: 'https://via.placeholder.com/200?text=Electric+Soul',
        source: 'local'
      },
      {
        title: 'Ocean Waves',
        artist: 'Coastal Vibes',
        album: 'Beach Sessions',
        duration: 198,
        genre: 'Ambient',
        cover: 'https://via.placeholder.com/200?text=Ocean+Waves',
        source: 'local'
      },
      {
        title: 'Urban Jungle',
        artist: 'City Beats',
        album: 'Metro Sounds',
        duration: 225,
        genre: 'Hip-Hop',
        cover: 'https://via.placeholder.com/200?text=Urban+Jungle',
        source: 'local'
      },
      {
        title: 'Golden Hour',
        artist: 'Sunset Lovers',
        album: 'Warm Moments',
        duration: 281,
        genre: 'Indie',
        cover: 'https://via.placeholder.com/200?text=Golden+Hour',
        source: 'local'
      }
    ];

    for (const songData of initialSongs) {
      await Song.create(songData);
    }
    console.log('✅ Initial songs seeded (5 songs)');

    await Playlist.create({
      name: 'My Favorites',
      description: 'Songs I love'
    });

    await Playlist.create({
      name: 'Workout Mix',
      description: 'High energy tracks'
    });

    console.log('✅ Initial playlists seeded (2 playlists)');
  } catch (error) {
    console.error('Seeding error:', error.message);
  }
}

// Get all songs
app.get('/api/songs', async (req, res) => {
  try {
    const songs = await Song.findAll();
    res.json(songs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search songs
app.get('/api/songs/search/:query', async (req, res) => {
  try {
    const query = req.params.query.toLowerCase();
    const { Op } = require('sequelize');
    
    const results = await Song.findAll({
      where: {
        [Op.or]: [
          sequelize.where(sequelize.fn('LOWER', sequelize.col('title')), Op.like, `%${query}%`),
          sequelize.where(sequelize.fn('LOWER', sequelize.col('artist')), Op.like, `%${query}%`),
          sequelize.where(sequelize.fn('LOWER', sequelize.col('album')), Op.like, `%${query}%`)
        ]
      }
    });
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get song by ID
app.get('/api/songs/:id', async (req, res) => {
  try {
    const song = await Song.findByPk(req.params.id);
    if (!song) return res.status(404).json({ error: 'Song not found' });
    res.json(song);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all playlists
app.get('/api/playlists', async (req, res) => {
  try {
    const playlists = await Playlist.findAll({
      include: [Song]
    });
    res.json(playlists);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create playlist
app.post('/api/playlists', async (req, res) => {
  try {
    const { name, description } = req.body;
    const playlist = await Playlist.create({ name, description });
    res.json(playlist);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add song to playlist
app.post('/api/playlists/:id/songs/:songId', async (req, res) => {
  try {
    const playlist = await Playlist.findByPk(req.params.id);
    if (!playlist) return res.status(404).json({ error: 'Playlist not found' });
    
    const song = await Song.findByPk(req.params.songId);
    if (!song) return res.status(404).json({ error: 'Song not found' });
    
    await playlist.addSong(song);
    const updatedPlaylist = await Playlist.findByPk(req.params.id, { include: [Song] });
    res.json(updatedPlaylist);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove song from playlist
app.delete('/api/playlists/:id/songs/:songId', async (req, res) => {
  try {
    const playlist = await Playlist.findByPk(req.params.id);
    if (!playlist) return res.status(404).json({ error: 'Playlist not found' });
    
    await playlist.removeSong(req.params.songId);
    const updatedPlaylist = await Playlist.findByPk(req.params.id, { include: [Song] });
    res.json(updatedPlaylist);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Import YouTube playlist
app.post('/api/import/youtube-playlist', async (req, res) => {
  try {
    const { playlistId } = req.body;
    if (!YOUTUBE_API_KEY) {
      return res.status(400).json({ error: 'YouTube API key not configured' });
    }
    if (!playlistId) {
      return res.status(400).json({ error: 'Playlist ID required' });
    }

    let importedSongs = [];
    let nextPageToken = null;

    do {
      try {
        const playlistItemsUrl = `https://www.googleapis.com/youtube/v3/playlistItems?key=${YOUTUBE_API_KEY}&playlistId=${playlistId}&part=snippet,contentDetails&maxResults=50&pageToken=${nextPageToken || ''}`;
        
        const response = await axios.get(playlistItemsUrl);
        const items = response.data.items || [];

        for (const item of items) {
          const snippet = item.snippet;
          const videoId = snippet.resourceId?.videoId;

          if (videoId && snippet.title !== 'Private video' && snippet.title !== 'Deleted video') {
            const song = await Song.create({
              title: snippet.title,
              artist: snippet.channelTitle,
              album: 'YouTube Playlist',
              youtubeId: videoId,
              duration: 0,
              genre: 'Imported',
              cover: snippet.thumbnails?.medium?.url || 'https://via.placeholder.com/200?text=YouTube+Music',
              source: 'youtube'
            });
            importedSongs.push(song);
          }
        }

        nextPageToken = response.data.nextPageToken;
      } catch (apiError) {
        console.error('YouTube API error:', apiError.message);
        return res.status(400).json({
          error: 'Invalid playlist ID or API error',
          details: apiError.message
        });
      }
    } while (nextPageToken);

    res.json({
      success: true,
      imported: importedSongs.length,
      songs: importedSongs
    });
  } catch (error) {
    console.error('Import error:', error);
    res.status(500).json({ error: 'Import failed', details: error.message });
  }
});

// Import YouTube channel
app.post('/api/import/youtube-channel', async (req, res) => {
  try {
    const { channelId } = req.body;
    if (!YOUTUBE_API_KEY) {
      return res.status(400).json({ error: 'YouTube API key not configured' });
    }
    if (!channelId) {
      return res.status(400).json({ error: 'Channel ID required' });
    }

    const channelUrl = `https://www.googleapis.com/youtube/v3/channels?key=${YOUTUBE_API_KEY}&id=${channelId}&part=contentDetails`;
    const channelResponse = await axios.get(channelUrl);
    const uploadsPlaylistId = channelResponse.data.items[0]?.contentDetails?.relatedPlaylists?.uploads;

    if (!uploadsPlaylistId) {
      return res.status(400).json({ error: 'Could not find uploads playlist' });
    }

    const playlistItemsUrl = `https://www.googleapis.com/youtube/v3/playlistItems?key=${YOUTUBE_API_KEY}&playlistId=${uploadsPlaylistId}&part=snippet&maxResults=50`;
    const response = await axios.get(playlistItemsUrl);
    const items = response.data.items || [];
    let importedSongs = [];

    for (const item of items) {
      const snippet = item.snippet;
      const videoId = snippet.resourceId?.videoId;

      if (videoId) {
        const song = await Song.create({
          title: snippet.title,
          artist: snippet.channelTitle,
          album: 'Channel Uploads',
          youtubeId: videoId,
          duration: 0,
          genre: 'Imported',
          cover: snippet.thumbnails?.medium?.url || 'https://via.placeholder.com/200?text=Channel+Music',
          source: 'youtube'
        });
        importedSongs.push(song);
      }
    }

    res.json({
      success: true,
      imported: importedSongs.length,
      songs: importedSongs
    });
  } catch (error) {
    console.error('Channel import error:', error);
    res.status(500).json({ error: 'Channel import failed', details: error.message });
  }
});

// Search YouTube
app.get('/api/search/youtube/:query', async (req, res) => {
  try {
    const { query } = req.params;
    if (!YOUTUBE_API_KEY) {
      return res.status(400).json({ error: 'YouTube API key not configured' });
    }

    const searchUrl = `https://www.googleapis.com/youtube/v3/search?key=${YOUTUBE_API_KEY}&q=${encodeURIComponent(query)}&part=snippet&type=video&maxResults=10`;
    const response = await axios.get(searchUrl);
    const items = response.data.items || [];

    const results = items.map(item => ({
      videoId: item.id.videoId,
      title: item.snippet.title,
      artist: item.snippet.channelTitle,
      cover: item.snippet.thumbnails?.medium?.url,
      description: item.snippet.description
    }));

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: 'Search failed', details: error.message });
  }
});

// Initialize and start server
initializeDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Music app backend running on port ${PORT}`);
  });
});

module.exports = app;
