<img src="assets/discord-drive.webp" alt="Discord Drive" width="600">

# Discord Drive

[한국어 README](README_KO.md)

A self-hosted personal cloud drive that stores files as Discord message attachments.

## Overview

Discord Drive is a web-based file manager built with Node.js, Express, SQLite, and discord.js. Each configured user has a separate Discord text channel for file storage. File metadata and folder information are stored locally in SQLite, while file contents are uploaded to Discord as message attachments.

## Features

- Multi-user login with per-user storage channels
- File and folder management
- Chunked upload sessions
- File download and preview for supported formats
- Folder download as a ZIP archive
- Rename and move files or folders
- Recently updated files and sorting
- Trash, restore, and permanent deletion
- SHA-256 file hashes and storage integrity checks
- Administrator controls for integrity checks and missing-file cleanup
- Session-based login with signed cookies
- Login attempt rate limiting and request security headers
- Responsive interface

## Requirements

- Node.js 20 or later
- npm
- A Discord bot and a Discord server with text channels

## Installation

1. Clone or download this repository.

   ```bash
   git clone <repository-url>
   cd discord-drive
   ```

2. Install dependencies.

   ```bash
   npm install
   ```

3. Create your environment file.

   ```bash
   cp .env.example .env
   ```

4. Edit `.env` and configure your Discord bot token, user accounts, channel IDs, and session secret. See [Environment Variables](#environment-variables).

5. Start the application.

   ```bash
   npm start
   ```

6. Open `http://127.0.0.1:5000` (or the host and port you configured) in your browser.

## Setup

### 1. Prepare Discord

- Create a Discord application and bot in the Discord Developer Portal.
- Invite the bot to your server.
- Create one text channel for each configured user.
- Enable the bot's access to those channels with permission to view channels, send messages, read message history, and attach files.
- Copy the bot token and each channel ID for the environment configuration.

### 2. Configure the application

- Copy `.env.example` to `.env`.
- Set `DISCORD_BOT_TOKEN`.
- Configure at least one complete `USER_1_USERNAME`, `USER_1_PASSWORD`, and `USER_1_CHANNEL_ID` group.
- Set `ADMIN_USERS` to the usernames that should have administrator access.
- Replace `SESSION_SECRET` with a random secret containing at least 32 characters.
- Review the host, port, upload limits, and optional HTTPS settings.

### 3. Install and launch

```bash
npm install
npm start
```

Open the configured address in a browser. The SQLite database and its tables are initialized by the application when it starts.

For local development, use `npm run dev`.

## Discord Setup

1. Create an application and bot in the Discord Developer Portal.
2. Add the bot to your Discord server.
3. Create a text channel for each configured user.
4. Copy the bot token into `DISCORD_BOT_TOKEN`.
5. Copy each storage channel ID into the matching `USER_n_CHANNEL_ID` variable.
6. Make sure the bot can view the storage channels, send messages, view message history, and attach files.

The bot uses the Discord `Guilds` intent and accesses the configured channels through the Discord API.

## Environment Variables

| Variable | Description |
| --- | --- |
| `DISCORD_BOT_TOKEN` | Discord bot token |
| `USER_1_USERNAME` | First account username |
| `USER_1_PASSWORD` | First account password (at least 5 characters) |
| `USER_1_CHANNEL_ID` | Storage text channel ID for the first account |
| `USER_2_USERNAME`, `USER_2_PASSWORD`, `USER_2_CHANNEL_ID` | Optional additional account; continue with `USER_3_*`, etc. |
| `ADMIN_USERS` | Comma-separated administrator usernames |
| `SESSION_SECRET` | Cookie-session signing secret; at least 32 characters |
| `HOST` | Bind address; defaults to `127.0.0.1` |
| `PORT` | Port; defaults to `5000` |
| `COOKIE_SECURE` | Set to `1` when using HTTPS cookies |
| `DATABASE_PATH` | SQLite database path; defaults to `data/discord_drive.db` |
| `MAX_UPLOAD_BYTES` | Maximum upload size in bytes; defaults to 1 GiB |
| `UPLOAD_CHUNK_BYTES` | Upload chunk size in bytes |
| `DISCORD_MAX_ATTACHMENT_BYTES` | Maximum attachment chunk size in bytes |
| `LOGIN_WINDOW_SECONDS` | Login rate-limit window |
| `LOGIN_MAX_ATTEMPTS` | Maximum login attempts per window |
| `SSL_ENABLED` | Set to `1` to enable direct HTTPS |
| `SSL_CERT_FILE` | TLS certificate path |
| `SSL_KEY_FILE` | TLS private key path |

At least one complete `USER_1_*` account configuration is required. The first configured account is used as the owner for legacy records without an owner ID. `ADMIN_USERS` controls administrator access; include the relevant usernames.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the server |
| `npm run dev` | Start with Node.js watch mode |

## Project Structure

```text
.
├── .env.example                         # Example environment configuration
├── package.json                         # Project metadata, dependencies, and scripts
├── server.js                            # HTTP/HTTPS server entry point and shutdown handling
├── backend/
│   ├── app.js                            # Express app setup and module registration
│   ├── config/
│   │   └── index.js                      # Environment and user configuration loader
│   ├── database/
│   │   └── index.js                      # SQLite connection, schema, migrations, and triggers
│   ├── middleware/
│   │   ├── auth.js                       # Authentication, ownership, and admin checks
│   │   └── requestSecurity.js            # Security headers and request validation
│   ├── routes/
│   │   ├── admin.routes.js               # Integrity checks and administrator endpoints
│   │   ├── auth.routes.js                # Login, logout, and authenticated page
│   │   ├── download.routes.js            # Folder ZIP downloads and file previews
│   │   ├── files.routes.js               # File and folder CRUD, trash, and downloads
│   │   └── uploads.routes.js             # Chunked upload session endpoints
│   └── services/
│       └── discordStorage.js             # Discord bot connection and attachment storage
├── data/
│   └── .gitkeep                          # Keeps the runtime data directory in Git
└── frontend/
    ├── static/
    │   ├── css/
    │   │   ├── login.css                 # Login page styles
    │   │   ├── responsive.css            # Responsive layout styles
    │   │   └── style.css                 # Main drive interface styles
    │   └── js/
    │       └── app.js                    # Drive UI, API calls, uploads, and previews
    └── templates/
        ├── index.html                    # Main file manager page
        └── login.html                    # Login page
```

## Usage

1. Open the application URL and sign in with a username and password configured in `.env`.
2. Use **New Folder** to create folders and navigate into them from the file list.
3. Select **Upload** to choose files, or **Folder Upload** to select a directory. You can also drag and drop files or folders into the upload area.
4. Use the search field to find files. Change the sort selector to sort by name or modification date.
5. Use the file actions to download, preview supported files, view file details, rename, move, or send files to the trash.
6. Open **Recent Files** to see recently updated files.
7. Open **Trash** to restore deleted files or permanently remove their database records.
8. Use **File Integrity Check** to verify stored file references and content. The administrator-only cleanup action is available to administrators when applicable.
9. Select **Log out** when you finish.

Each account only sees and manages its own files and folders. Keep the SQLite database backed up because it stores the references needed to retrieve file attachments from Discord.

## Data and Storage

- `data/discord_drive.db` stores file metadata, folders, upload sessions, and upload-part information.
- File contents are stored as Discord message attachments in each user's configured channel.
- Large files are split into attachment-sized parts. The database records the Discord message references needed to retrieve them.
- SHA-256 hashes are recorded for file integrity verification.
- Deleting a file moves it to the trash. Permanently deleting it from the trash removes its database record; it does not describe a Discord message cleanup operation.

## Security Notes

- Never commit `.env` or share your Discord bot token, account passwords, or session secret.
- Use a unique, randomly generated `SESSION_SECRET` with at least 32 characters.
- Use HTTPS in production. If TLS terminates at a reverse proxy, configure `COOKIE_SECURE=1` and set the proxy up securely.
- Restrict access to the Discord storage channels and grant the bot only the permissions it needs.
- Back up the SQLite database. The database contains the references required to retrieve files from Discord.
- Discord is being used as the file storage backend; availability and applicable upload limits depend on Discord.

## License

This project is licensed under the MIT License, as declared in `package.json`.
