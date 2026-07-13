# Music Streaming App 🎵

A full-stack music streaming application with YouTube integration, persistent database, real-time audio playback, and CI/CD pipeline.

## Features

- 🎶 **Music Library** - Browse, search, and manage songs
- 📋 **Playlists** - Create and organize custom playlists
- 🎥 **YouTube Integration** - Import playlists and channels from YouTube
- ▶️ **Audio Player** - YouTube embed player with controls
- 💾 **Persistent Storage** - PostgreSQL database for songs and playlists
- 🐳 **Docker & Compose** - Easy deployment with containers
- 🔄 **CI/CD Pipeline** - GitHub Actions for testing and Docker builds
- 🎨 **Modern UI** - Dark-themed React frontend

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Git
- YouTube API Key (optional, for imports)

### Run with Docker

```bash
git clone https://github.com/yourusername/music-app.git
cd music-app
cp backend/.env.example backend/.env

# Edit backend/.env with your configuration
docker compose up -d
```

Access the app at **http://localhost:3000**

### Services
- **Frontend**: http://localhost:3000 (React)
- **API**: http://localhost:5000 (Express)
- **Database**: localhost:5432 (PostgreSQL)

## Local Development

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Configure .env with database credentials
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

## Project Structure

```
music-app/
├── backend/
│   ├── models/          # Sequelize models (Song, Playlist)
│   ├── server.js        # Express server
│   ├── database.js      # Database config
│   ├── package.json
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── styles/      # Component styles
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   ├── Dockerfile
│   └── public/
├── docker-compose.yml
├── .github/
│   └── workflows/
│       └── ci-cd.yml    # GitHub Actions workflow
└── DEPLOYMENT.md        # Deployment guide
```

## API Endpoints

### Songs
- `GET /api/songs` - Get all songs
- `GET /api/songs/:id` - Get song by ID
- `GET /api/songs/search/:query` - Search songs

### Playlists
- `GET /api/playlists` - Get all playlists
- `POST /api/playlists` - Create playlist
- `POST /api/playlists/:id/songs/:songId` - Add song
- `DELETE /api/playlists/:id/songs/:songId` - Remove song

### YouTube
- `POST /api/import/youtube-playlist` - Import playlist
- `POST /api/import/youtube-channel` - Import channel
- `GET /api/search/youtube/:query` - Search YouTube

### Health
- `GET /health` - Health check

## Database Schema

### Songs Table
- `id` (UUID) - Primary key
- `title` (String) - Song title
- `artist` (String) - Artist name
- `album` (String) - Album name
- `duration` (Integer) - Duration in seconds
- `genre` (String) - Genre
- `cover` (Text) - Cover image URL
- `youtubeId` (String) - YouTube video ID
- `source` (Enum) - 'local' or 'youtube'
- `createdAt`, `updatedAt` (Timestamps)

### Playlists Table
- `id` (UUID) - Primary key
- `name` (String) - Playlist name
- `description` (Text) - Description
- `createdAt`, `updatedAt` (Timestamps)

### PlaylistSongs (Junction Table)
- `playlistId` (FK) → Playlists
- `songId` (FK) → Songs

## GitHub Actions CI/CD

The workflow (`.github/workflows/ci-cd.yml`) automatically:
1. Runs backend tests with Jest
2. Builds frontend React app
3. Scans for vulnerabilities with Trivy
4. Builds and pushes Docker images to Docker Hub (on main branch)

### Setup GitHub Secrets
```
DOCKER_USERNAME = your_docker_username
DOCKER_PASSWORD = your_docker_token
```

## YouTube Import Setup

1. Get API Key from https://console.cloud.google.com
2. Enable YouTube Data API v3
3. Create OAuth 2.0 API key
4. In app: Click "📥 Import YouTube"
5. Enter API key and save
6. Paste playlist/channel ID and import

## Technologies

**Frontend**
- React 18
- Axios
- CSS3

**Backend**
- Node.js 18
- Express.js
- Sequelize ORM
- PostgreSQL

**DevOps**
- Docker & Docker Compose
- GitHub Actions
- Trivy Security Scanner

## Environment Variables

### Backend (.env)
```
NODE_ENV=development
PORT=5000
DB_HOST=db
DB_PORT=5432
DB_NAME=music_app
DB_USER=postgres
DB_PASSWORD=postgres
YOUTUBE_API_KEY=your_youtube_api_key
```

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment guides.

## License

MIT

## Contributing

1. Fork the repo
2. Create a feature branch
3. Commit changes
4. Push to branch
5. Open a Pull Request

## Support

For issues and questions, create an issue on GitHub or reach out to the maintainers.
