require("events").EventEmitter.defaultMaxListeners = 20;
const mineflayer = require("mineflayer");
const {
  pathfinder,
  Movements,
  goals: { GoalNear },
} = require("mineflayer-pathfinder");
const express = require("express");

const app = express();
const PORT = 5000;

let reconnectPending = false;
let bot = null;

const config = {
  host: "Love-jqo9.aternos.me",
  port: 54047,
  username: "BezBOT",
  version: false,
  auth: "offline",
};

app.get("/", (req, res) => {
  const status =
    bot && bot.player
      ? `Bot is online on server! Position: ${bot.player.position}`
      : "Bot is connecting...";
  res.send(`
    <html>
      <head><title>Minecraft Bot Status</title></head>
      <body style="font-family: Arial; padding: 20px;">
        <h1>🤖 Minecraft Bot Status</h1>
        <p><strong>Status:</strong> ${status}</p>
        <p><strong>Bot Name:</strong> ${config.username}</p>
        <p><strong>Server:</strong> ${config.host}:${config.port}</p>
        <p><strong>Auto-reconnect:</strong> ✓ Enabled</p>
        <p><strong>Server Time:</strong> ${new Date().toLocaleString()}</p>
        <hr>
        <p>البوت سيبقى متصل دائماً ولن يغادر السيرفر أبداً</p>
      </body>
    </html>
  `);
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`✓ Web server running on port ${PORT} - Bot stays alive 24/7`);
});

function startBot() {
  try {
    console.log("⟳ Connecting bot to server...");

    bot = mineflayer.createBot(config);
    bot.loadPlugin(pathfinder);

    bot.once("spawn", () => {
      console.log("✓✓✓ Bot successfully spawned in the server!");
      console.log("✓ Bot will stay online forever");
      console.log(`✓ Position: ${bot.entity.position}`);

      const mcData = require("minecraft-data")(bot.version);
      const defaultMove = new Movements(bot, mcData);
      bot.pathfinder.setMovements(defaultMove);

      setTimeout(() => {
        bot.chat("kosom zain");
        console.log("✓ Sent login message to chat");
      }, 2000);

      setInterval(() => {
        if (!bot.pathfinder.isMoving() && Math.random() < 0.3) {
          const randomX = bot.entity.position.x + (Math.random() * 20 - 10);
          const randomZ = bot.entity.position.z + (Math.random() * 20 - 10);
          const randomY = bot.entity.position.y;

          bot.pathfinder.setGoal(new GoalNear(randomX, randomY, randomZ, 1));
          console.log(
            `🚶 Moving randomly to (${Math.floor(randomX)}, ${Math.floor(randomY)}, ${Math.floor(randomZ)})`,
          );
        }
      }, 15000);

      setInterval(() => {
        if (
          bot.time &&
          bot.time.timeOfDay > 13000 &&
          bot.time.timeOfDay < 23000
        ) {
          if (!bot.isSleeping) {
            const bed = bot.findBlock({
              matching: (block) => bot.isABed(block),
              maxDistance: 32,
            });
            if (bed) {
              bot
                .sleep(bed)
                .then(() => {
                  console.log("💤 Bot is sleeping");
                })
                .catch(() => {});
            }
          }
        } else if (bot.isSleeping) {
          bot.wake().catch(() => {});
        }
      }, 5000);

      setInterval(() => {
        if (bot.food < 18 && !bot.isSleeping) {
          tryEatFood();
        }
      }, 3000);
    });

    function tryEatFood() {
      const foodItems = bot.inventory.items().filter((item) => {
        return (
          item.name.includes("beef") ||
          item.name.includes("porkchop") ||
          item.name.includes("chicken") ||
          item.name.includes("mutton") ||
          item.name.includes("rabbit") ||
          item.name.includes("bread") ||
          item.name.includes("carrot") ||
          item.name.includes("potato") ||
          item.name.includes("apple") ||
          item.name.includes("melon") ||
          item.name.includes("cookie") ||
          item.name.includes("fish") ||
          item.name.includes("salmon") ||
          item.name.includes("cod")
        );
      });

      if (foodItems.length > 0) {
        const food = foodItems[0];
        bot
          .equip(food, "hand")
          .then(() => {
            bot.consume((err) => {
              if (!err) {
                console.log(
                  `🍖 Bot ate ${food.name} (Food level: ${bot.food}/20)`,
                );
              }
            });
          })
          .catch(() => {});
      } else {
        if (bot.food < 10) {
          console.log("⚠ Bot is hungry but no food in inventory!");
        }
      }
    }

    bot.on("login", () => {
      console.log("✓ Bot logged into server");
      console.log(`✓ Username: ${bot.username}`);
    });

    bot.on("end", (reason) => {
      console.log("⚠ Bot disconnected. Reason:", reason || "Unknown");
      bot = null;
      scheduleReconnect();
    });

    bot.on("kicked", (reason) => {
      console.log(
        "⚠ Bot was kicked. Reason:",
        JSON.parse(reason).text || reason,
      );
      bot = null;
      scheduleReconnect();
    });

    bot.on("error", (err) => {
      console.error("⚠ Connection error:", err.message);
      if (
        err.message.includes("ECONNREFUSED") ||
        err.message.includes("ENOTFOUND")
      ) {
        console.log("⚠ Server appears to be offline");
      }
    });

    bot.on("death", () => {
      console.log("⚠ Bot died, respawning...");
      bot.respawn();
    });

    bot.on("health", () => {
      if (bot.health < 8) {
        console.log(
          `⚠ Critical health: ${bot.health}/20, Food: ${bot.food}/20`,
        );
        if (bot.food < 18) {
          tryEatFood();
        }
      }
    });

    bot.on("chat", (username, message) => {
      console.log(`<${username}> ${message}`);

      if (
        message.toLowerCase().includes("come here") ||
        message.toLowerCase().includes("تعال")
      ) {
        const player = bot.players[username];
        if (player && player.entity) {
          const target = player.entity.position;
          bot.pathfinder.setGoal(new GoalNear(target.x, target.y, target.z, 2));
          bot.chat(`Coming to you, ${username}!`);
        }
      }
    });
  } catch (err) {
    console.error("⚠ Error starting bot:", err.message);
    bot = null;
    scheduleReconnect();
  }
}

function scheduleReconnect() {
  if (reconnectPending) return;

  reconnectPending = true;
  console.log("⟳ Bot will reconnect in 10 seconds...");

  setTimeout(() => {
    reconnectPending = false;
    startBot();
  }, 10000);
}

process.on("uncaughtException", (err) => {
  console.error("⚠ Uncaught exception:", err.message);
  if (bot) bot.end();
  bot = null;
  scheduleReconnect();
});

process.on("unhandledRejection", (err) => {
  console.error("⚠ Unhandled rejection:", err);
});

console.log("========================================");
console.log("🤖 Minecraft Bot Launcher Started");
console.log("✓ Bot: " + config.username);
console.log("✓ Server: " + config.host + ":" + config.port);
console.log("✓ Auto-reconnect: ON");
console.log("✓ Will stay connected 24/7");
console.log("✓ Never leaves the server");
console.log("========================================");

startBot();
