
const CONFIG = {
  webhookUrl: "Your webhook url",

  username: "Your webhook name",
  avatarUrl: "Avatar url for pfp webhook(must be direct link to image)",

  messages: [
    "Your message here",
  ],

  count: 10,        // how many message do you want

  delayMs: 3000,    // delays between one chat
};

const fs = require("fs");
const ID_FILE = "sent-ids.json"; 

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
      throw new Error(`Gagal kirim (${res.status}): ${text}`);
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
      console.log(`Terkirim (${sent}${infinite ? "" : "/" + CONFIG.count}): ${msg}`);
    } catch (err) {
      console.error(err.message);
    }

    if (infinite || sent < CONFIG.count) await sleep(CONFIG.delayMs);
  }

  console.log("Selesai.");
}

main();

hilangkan yang sctipt untuk membuat folder id

Ini script tanpa bagian penyimpanan ID (fungsi saveId, fs, dan file sent-ids.json dihapus):

javascript
const CONFIG = {
  webhookUrl: "Your webhook url",

  username: "Your webhook name",
  avatarUrl: "Avatar url for pfp webhook(must be direct link to image)",

  messages: [
    "Your message here",
  ],

  count: 10,        // how many message do you want

  delayMs: 3000,    // delays between one chat
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function sendMessage(content) {
  while (true) {
    const res = await fetch(CONFIG.webhookUrl, {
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
      console.warn(`Rate limit, waiting ${wait} ms...`);
      await sleep(wait);
      continue;
    }

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Failed to sent (${res.status}): ${text}`);
    }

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
      console.log(`Sent (${sent}${infinite ? "" : "/" + CONFIG.count}): ${msg}`);
    } catch (err) {
      console.error(err.message);
    }

    if (infinite || sent < CONFIG.count) await sleep(CONFIG.delayMs);
  }

  console.log("Selesai.");
}

main();
