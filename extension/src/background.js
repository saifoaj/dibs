// Background worker: wires the brain to extension storage and messages.
importScripts("brain.js");
try {
  importScripts("../config.local.js"); // optional, gitignored: self.DIBS_CONFIG = { geminiKey }
} catch (e) {
  /* no local config: the key can be pasted on the keep-list page, or the rules sorter is used */
}

const storage = {
  get: (key) => chrome.storage.local.get(key).then((r) => r[key]),
  set: (key, value) => chrome.storage.local.set({ [key]: value }),
};

const brain = self.Dibs.createBrain(storage, { geminiKey: (self.DIBS_CONFIG && self.DIBS_CONFIG.geminiKey) || "" });

// First install: open the page where you choose your keep list.
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") chrome.tabs.create({ url: chrome.runtime.getURL("src/welcome.html") });
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  // Development only: lets the extension reload itself after a code change. Needs dev: true in the
  // gitignored config.local.js, so it does nothing in a normal install.
  if (msg && msg.type === "devReload") {
    sendResponse({ ok: true });
    if (self.DIBS_CONFIG && self.DIBS_CONFIG.dev) setTimeout(() => chrome.runtime.reload(), 50);
    return false;
  }
  brain
    .handle(msg)
    .then(sendResponse)
    .catch((e) => sendResponse({ error: String(e) }));
  return true; // async response
});
