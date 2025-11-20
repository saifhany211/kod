# Minecraft Bot Project

## Overview
This is a custom Minecraft bot built with Mineflayer (v4.33.0) that connects to Minecraft servers and stays online 24/7. The bot features automatic reconnection, player interaction, and pathfinding capabilities.

## Recent Changes (November 16, 2025)
- **Major Overhaul**: Replaced mineboty with custom Mineflayer implementation for better stability
- Updated to Mineflayer v4.33.0 for Minecraft 1.21.1 support
- Added Express web server on port 5000 to keep the bot alive continuously
- Implemented comprehensive auto-reconnect system:
  - Handles disconnections, kicks, and errors
  - Automatic respawn on death
  - 10-second reconnect delay
  - Never leaves the server
- Added pathfinder plugin for advanced movement
- Bot automatically tries to eat food when health is low
- Responds to chat commands: "come here" or "تعال" to make bot come to player
- Fixed all EventEmitter warnings
- Bot is now running successfully on server

## Bot Features
✅ **Always Online** - Web server keeps the bot alive 24/7
✅ **Auto-Reconnect** - Reconnects automatically if disconnected for any reason
✅ **Auto-Respawn** - Respawns immediately after death
✅ **Pathfinding** - Can navigate to players and locations
✅ **Health Management** - Eats food automatically when health is low
✅ **Chat Commands** - Responds to player commands
✅ **Minecraft 1.21.1 Support** - Works with latest Minecraft versions

## Project Structure
- `index.js` - Main bot code with Mineflayer implementation
- `package.json` - Node.js dependencies (Express, Mineflayer, Pathfinder)
- Web status page available at port 5000 showing bot status

## Configuration
- **Server**: Love-jqo9.aternos.me:54047
- **Bot Name**: ZobrBOT
- **Minecraft Version**: Auto-detect (supports 1.8 - 1.21.1)
- **Auth Type**: Offline (cracked server)

## Available Commands (In-Game)
- Say **"come here"** or **"تعال"** - Bot will pathfind to you

## Dependencies
- express v4.18.2 - Web server to keep bot alive
- mineflayer v4.33.0 - Minecraft bot framework
- mineflayer-pathfinder v2.4.4 - Advanced pathfinding

## Status
✅ Bot is currently **RUNNING** and connected to the server
✅ Position: (295.5, 63, 364.5)
✅ Auto-reconnect: **ENABLED**
✅ Web server: **RUNNING** on port 5000

## For 24/7 Operation
The bot is already configured to stay online as long as this Repl is running. The web server on port 5000 keeps the process alive continuously. The bot will automatically reconnect if it gets disconnected, kicked, or crashes.
