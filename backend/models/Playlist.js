const { DataTypes } = require('sequelize');
const sequelize = require('../database');
const Song = require('./Song');

const Playlist = sequelize.define('Playlist', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: true,
  underscored: true
});

Playlist.belongsToMany(Song, {
  through: 'PlaylistSongs',
  foreignKey: 'playlist_id',
  otherKey: 'song_id'
});

Song.belongsToMany(Playlist, {
  through: 'PlaylistSongs',
  foreignKey: 'song_id',
  otherKey: 'playlist_id'
});

module.exports = Playlist;
