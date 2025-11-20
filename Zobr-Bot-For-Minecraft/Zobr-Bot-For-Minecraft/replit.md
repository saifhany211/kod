# Minecraft Bot Project

## Overview
This is an advanced Minecraft bot that stays online 24/7, moves to avoid AFK kicks, sends automatic messages, and responds to chat commands.

## Recent Changes (November 16, 2025)
- Completely rebuilt bot using direct mineflayer instead of mineboty
- Removed all startup banner messages - only shows "Starting bot..."
- Fixed all errors and chat parsing issues
- Implemented anti-AFK movement system (looks around, walks, jumps every 3 seconds)
- Added automatic message sending every 5 minutes
- Implemented ultra-persistent reconnection (never gives up, reconnects every 5 seconds)
- Added interactive chat command system
- Bot now understands and responds to commands in Minecraft chat

## Current Features

### 24/7 Operation
- Bot stays online continuously
- Auto-reconnects every 5 seconds if disconnected
- Never stops trying to reconnect, even if server is offline
- Handles all errors gracefully

### Anti-AFK System
- Automatically looks around randomly
- Walks forward occasionally
- Jumps randomly
- Prevents AFK kick every 3 seconds

### Automatic Messages
Every 5 minutes, the bot sends:
1. "Kosom Zain"
2. "Sevo Be7b Joo" (1 second later)
3. "Sevo Gamed" (2 seconds later)

### Interactive Commands
Players can type these commands in chat to control the bot:

| Command | Description |
|---------|-------------|
| `sleep` | Bot finds nearby bed and sleeps |
| `wake` or `wakeup` | Bot wakes up from sleep |
| `jump` | Bot jumps once |
| `stop` | Bot stops all movement |
| `stats` | Shows bot's health and food levels |
| `coords` or `pos` | Shows bot's current position |
| `help` or `commands` | Lists all available commands |

## Project Structure
- `index.js` - Main bot code with all features
- `config.json` - Bot configuration (server IP, port, bot name, login message)
- `package.json` - Node.js dependencies

## Configuration
- Server: Love-jqo9.aternos.me:54047
- Bot name: ZobrBOT
- Login message: "ana bot"

## Dependencies
- mineflayer v4.20.1 (supports Minecraft 1.17.1)

## Technical Details
- Suppresses chat format parsing errors to prevent crashes
- Uses messagestr event for reliable chat parsing
- Handles all error cases gracefully
- Never crashes or stops running
