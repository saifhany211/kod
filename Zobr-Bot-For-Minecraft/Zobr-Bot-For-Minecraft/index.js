require('events').EventEmitter.defaultMaxListeners = 20;
const mineflayer = require('mineflayer');
const fs = require('fs');

let bot;
let reconnectPending = false;
let moveInterval;
let messageInterval;

function loadConfig() {
  try {
    const config = JSON.parse(fs.readFileSync('config.json', 'utf8'));
    const [host, port] = config.ip.includes(':') 
      ? config.ip.split(':') 
      : [config.ip, config.port || '25565'];
    
    return {
      host: host,
      port: parseInt(port),
      username: config.name.trim(),
      auth: 'offline'
    };
  } catch (err) {
    console.error('Error loading config:', err.message);
    process.exit(1);
  }
}

function startAntiAFK() {
  if (moveInterval) clearInterval(moveInterval);
  
  moveInterval = setInterval(() => {
    if (!bot) return;
    
    try {
      const yaw = Math.random() * Math.PI * 2;
      bot.look(yaw, 0, true);
      
      if (Math.random() > 0.5) {
        bot.setControlState('forward', true);
        setTimeout(() => {
          if (bot) bot.setControlState('forward', false);
        }, 500);
      }
      
      if (Math.random() > 0.7) {
        bot.setControlState('jump', true);
        setTimeout(() => {
          if (bot) bot.setControlState('jump', false);
        }, 100);
      }
    } catch (err) {
      // Ignore movement errors
    }
  }, 3000);
}

function sendChatMessage(message) {
  if (!bot || !message || typeof message !== 'string') return;
  
  try {
    bot.chat(String(message));
  } catch (err) {
    console.error('Chat error:', err.message);
  }
}

function handleCommand(username, message) {
  if (!bot || !message) return;
  
  const msg = message.toLowerCase().trim();
  
  // Check if message starts with trigger words
  if (!msg.startsWith('hey zobr') && !msg.startsWith('zobr')) {
    return; // Ignore messages that don't start with trigger words
  }
  
  // Remove trigger word to get the actual command
  let command = msg.replace(/^hey zobr\s*/i, '').replace(/^zobr\s*/i, '').trim();
  
  console.log(`${username} said: ${message} -> Command: ${command}`);
  
  try {
    if (command.includes('sleep')) {
      sendChatMessage('Okay');
      setTimeout(() => {
        const bed = bot.findBlock({
          matching: block => bot.isABed(block),
          maxDistance: 4
        });
        
        if (bed) {
          bot.sleep(bed).then(() => {
            sendChatMessage('Good night!');
          }).catch(() => {
            sendChatMessage('Cannot sleep right now');
          });
        } else {
          sendChatMessage('No bed nearby');
        }
      }, 500);
    }
    else if (command.includes('wake') || command.includes('wakeup')) {
      sendChatMessage('Okay');
      setTimeout(() => {
        if (bot.isSleeping) {
          bot.wake();
          sendChatMessage('Good morning!');
        } else {
          sendChatMessage('I am already awake');
        }
      }, 500);
    }
    else if (command.includes('jump')) {
      sendChatMessage('Okay');
      setTimeout(() => {
        bot.setControlState('jump', true);
        setTimeout(() => {
          if (bot) bot.setControlState('jump', false);
        }, 100);
      }, 500);
    }
    else if (command.includes('stop')) {
      sendChatMessage('Okay');
      setTimeout(() => {
        bot.clearControlStates();
        sendChatMessage('Stopped');
      }, 500);
    }
    else if (command.includes('stats') || command.includes('health')) {
      sendChatMessage('Okay');
      setTimeout(() => {
        sendChatMessage(`Health: ${Math.floor(bot.health)}/20, Food: ${Math.floor(bot.food)}/20`);
      }, 500);
    }
    else if (command.includes('coords') || command.includes('position') || command.includes('pos') || command.includes('where')) {
      sendChatMessage('Okay');
      setTimeout(() => {
        const pos = bot.entity.position;
        sendChatMessage(`X: ${Math.floor(pos.x)}, Y: ${Math.floor(pos.y)}, Z: ${Math.floor(pos.z)}`);
      }, 500);
    }
    else if (command.includes('help') || command.includes('commands')) {
      sendChatMessage('Say: hey zobr [command]');
      setTimeout(() => {
        sendChatMessage('Commands: sleep, wake, jump, stop, stats, coords');
      }, 500);
    }
    else if (command.length === 0) {
      // Just "hey zobr" or "zobr" with no command
      const greetings = ['Yes?', 'Hi!', 'What?', 'Hey!', 'Yo!'];
      const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
      sendChatMessage(randomGreeting);
    }
    else {
      // Someone said something to the bot but it's not a recognized command
      const responses = [
        'I don\'t understand that',
        'What do you mean?',
        'Say "help" for commands',
        'Huh?',
        'I can\'t do that',
        'Not sure what you want'
      ];
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      sendChatMessage(randomResponse);
    }
  } catch (err) {
    console.error('Command error:', err.message);
    sendChatMessage('Error: ' + err.message);
  }
}

function startMessageSending() {
  if (messageInterval) clearInterval(messageInterval);
  
  messageInterval = setInterval(() => {
    if (!bot) return;
    
    sendChatMessage('Kosom Zain');
    
    setTimeout(() => {
      sendChatMessage('Sevo Be7b Joo');
    }, 1000);
    
    setTimeout(() => {
      sendChatMessage('Sevo Gamed');
    }, 2000);
  }, 5 * 60 * 1000);
}

function stopIntervals() {
  if (moveInterval) {
    clearInterval(moveInterval);
    moveInterval = null;
  }
  if (messageInterval) {
    clearInterval(messageInterval);
    messageInterval = null;
  }
}

function startBot() {
  try {
    console.log('Starting bot...');
    
    const config = loadConfig();
    bot = mineflayer.createBot(config);

    bot._client.on('error', () => {});
    bot._client.on('end', () => {});

    bot.on('login', () => {
      console.log(`Bot logged in to ${config.host}:${config.port}`);
    });

    bot.on('spawn', () => {
      console.log('Bot spawned in game');
      
      bot._client.removeAllListeners('error');
      bot._client.on('error', () => {});
      
      startAntiAFK();
      startMessageSending();
      
      try {
        const config = JSON.parse(fs.readFileSync('config.json', 'utf8'));
        if (config.loginmsg && typeof config.loginmsg === 'string') {
          setTimeout(() => {
            sendChatMessage(config.loginmsg);
          }, 2000);
        }
      } catch (err) {
        // Ignore config errors
      }
    });

    // Listen to chat event (primary method)
    bot.on('chat', (username, message) => {
      if (username === bot.username) return; // Ignore self
      
      console.log(`[CHAT EVENT] ${username}: ${message}`);
      handleCommand(username, message);
    });
    
    // Listen to whisper event
    bot.on('whisper', (username, message) => {
      console.log(`[WHISPER EVENT] ${username}: ${message}`);
      handleCommand(username, message);
    });
    
    // Fallback: messagestr event for servers with custom chat
    bot.on('messagestr', (message) => {
      console.log(`[RAW MESSAGE]: ${message}`);
      
      try {
        // Skip system messages and bot's own messages
        if (message.includes('joined the game') || 
            message.includes('left the game') ||
            message.includes('ZobrBOT') ||
            message.startsWith('[') && message.includes(']')) {
          return;
        }
        
        // Try multiple chat patterns
        const patterns = [
          /<(.+?)>\s*(.+)/,
          /\[(.+?)\]\s*(.+)/,
          /(.+?)\s*whispers.*?:\s*(.+)/i,
          /(.+?)\s*>>\s*(.+)/,
          /(.+?):\s*(.+)/,
          /§.(.+?)§.\s*(.+)/
        ];
        
        for (let i = 0; i < patterns.length; i++) {
          const match = message.match(patterns[i]);
          if (match && match[1] && match[2]) {
            const username = match[1].trim().replace(/§./g, '');
            const msg = match[2].trim();
            
            // Avoid processing bot's own messages
            if (username.toLowerCase().includes('zobr')) continue;
            
            console.log(`[MESSAGESTR DETECTED] ${username}: ${msg}`);
            handleCommand(username, msg);
            break;
          }
        }
      } catch (err) {
        console.error('Message parsing error:', err.message);
      }
    });

    bot.on('error', () => {
      // Suppress all bot errors silently
    });

    bot.on('kicked', (reason) => {
      console.log('Bot was kicked:', reason);
      cleanup();
      scheduleReconnect();
    });

    bot.on('end', (reason) => {
      console.log('Bot disconnected, reconnecting...');
      cleanup();
      scheduleReconnect();
    });

    bot.on('death', () => {
      console.log('Bot died, respawning...');
      setTimeout(() => {
        if (bot) bot.respawn();
      }, 1000);
    });

  } catch (err) {
    console.error('Error starting bot:', err.message);
    console.log('Retrying connection...');
    scheduleReconnect();
  }
}

function cleanup() {
  stopIntervals();
  if (bot) {
    try {
      bot.quit();
    } catch (err) {
      // Ignore quit errors
    }
    bot = null;
  }
}

function scheduleReconnect() {
  if (reconnectPending) return;
  
  reconnectPending = true;
  console.log('Bot will reconnect in 5 seconds...');
  
  setTimeout(() => {
    reconnectPending = false;
    startBot();
  }, 5000);
}

process.on('uncaughtException', (err) => {
  if (err.message && err.message.includes('chat format')) {
    // Silently ignore chat format errors
    return;
  }
  console.error('Uncaught error:', err.message);
  cleanup();
  scheduleReconnect();
});

process.on('SIGINT', () => {
  console.log('Received stop signal, reconnecting instead...');
  cleanup();
  setTimeout(() => {
    startBot();
  }, 3000);
});

process.on('SIGTERM', () => {
  console.log('Received termination signal, reconnecting instead...');
  cleanup();
  setTimeout(() => {
    startBot();
  }, 3000);
});

startBot();
