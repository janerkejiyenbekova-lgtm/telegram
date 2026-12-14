# Telegram Web Clone — React + TypeScript + Express + Socket.IO

A pixel-accurate Telegram Web-inspired messaging application built with React 18, TypeScript, Tailwind CSS, Zustand, Socket.IO, Express, and MongoDB (with automatic in-memory and localStorage Demo Mode fallbacks).

## Features
- **Telegram Web Desktop & Mobile UI**: 350px left sidebar, folder tabs (`All Chats`, `Personal`, `Groups`, `Channels`), Archived Chats, pinned chats, muted indicators, read receipts, date separators, typing indicators, and optional right info panel.
- **Full Messaging**: Real-time text, emoji picker, image/video attachments with lightbox, document downloads, voice message recording & waveform playback, reply, forward, edit, delete, copy, pin, reactions, multi-select, and in-chat search.
- **Complete Music Player**: HTML5 Audio API player with mini-player and full-screen player, MP3/audio upload, waveform visualization, seek bar, volume & mute, playback speed (`0.5x`–`2x`), shuffle & repeat, playlist management, download, and share-to-chat.
- **Contacts, Groups & Channels**: User profiles, edit profile, add contacts, block/unblock users, create groups & channels, and member management.
- **Dark & Light Themes**: Authentic Telegram Web light and night themes.

## Running Locally
```bash
npm install
npm run dev:all
```
- Frontend: `http://localhost:5173`
- Backend API & Socket.IO: `http://localhost:3001`

To connect MongoDB, set `MONGODB_URI` in `.env` (optional — if omitted, the server automatically uses a seeded in-memory store, and the frontend also supports 1-click **Instant Demo Mode**).
