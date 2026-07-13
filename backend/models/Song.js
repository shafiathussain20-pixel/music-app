const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Song = sequelize.define('Song', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  artist: {
    type: DataTypes.STRING,
    allowNull: false
  },
  album: {
    type: DataTypes.STRING
  },
  duration: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  genre: {
    type: DataTypes.STRING
  },
  cover: {
    type: DataTypes.TEXT
  },
  youtubeId: {
    type: DataTypes.STRING
  },
  source: {
    type: DataTypes.ENUM('local', 'youtube'),
    defaultValue: 'local'
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: true,
  underscored: true
});

module.exports = Song;
