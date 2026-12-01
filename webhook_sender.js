
const CONFIG = {
  webhookUrl: "YOUR WEBHOOK URL",

  username: "YOUR WEBHOOK NAME",
  avatarUrl: "YOUR WEBHOOK PFP (need to be like https://blablabla.com/example.png)",

  messages: [
    "YOUR MESSAGE",
  ],

  count: 100,    // message counts

  delayMs: 100,  // delay between messages
};

const fs = require("fs");
const ID_FILE = "sent-ids.json"; // THIS IS NOT KEYLOGGER OR SMTH, THIS IS JUST TO SAVE CHAT ID IN LOCAL STORAGE
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function saveId(id) {
  let ids = [];
  try { ids = JSON.parse(fs.readFileSync(ID_FILE, "utf8")); } catch {}
  ids.push(id);
  fs.writeFileSync(ID_FILE, JSON.stringify(ids));
}

async function sendMessage(content) {
  while (true) {
    const res = await fetch(`${CONFIG.webhookUrl}?wait=true`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content,
        username: CONFIG.username,
        avatar_url: CONFIG.avatarUrl,
      }),
    });

    if (res.status === 429) {
      const data = await res.json().catch(() => ({}));
      const wait = Math.ceil((data.retry_after ?? 1) * 1000);
      console.warn(`Rate limit, menunggu ${wait} ms...`);
      await sleep(wait);
      continue;
    }

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Failed to send (${res.status}): ${text}`);
    }

    const sent = await res.json();
    saveId(sent.id);
    return;
  }
}

async function main() {
  const infinite = CONFIG.count === 0;
  let sent = 0;

  while (infinite || sent < CONFIG.count) {
    const msg = CONFIG.messages[sent % CONFIG.messages.length];
    sent++;

    try {
      await sendMessage(msg);
      console.log(`Sending (${sent}${infinite ? "" : "/" + CONFIG.count}): ${msg}`);
    } catch (err) {
      console.error(err.message);
    }

    if (infinite || sent < CONFIG.count) await sleep(CONFIG.delayMs);
  }

  console.log("Done.");
}

main();
