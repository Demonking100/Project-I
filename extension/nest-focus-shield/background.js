const DEFAULT_SITES = [
  "instagram.com",
  "tiktok.com",
  "reddit.com",
  "x.com",
  "twitter.com",
  "netflix.com",
  "twitch.tv",
  "facebook.com"
];

async function syncRules() {
  const { active = false, sites = DEFAULT_SITES, youtubeStudyOnly = true } =
    await chrome.storage.local.get(["active", "sites", "youtubeStudyOnly"]);

  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  const removeRuleIds = existing.map((r) => r.id);

  if (!active) {
    await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds });
    return;
  }

  const addRules = [];
  let id = 1;
  const redirectUrl = chrome.runtime.getURL("blocked.html");

  for (const domain of sites) {
    const clean = domain.trim().toLowerCase();
    if (!clean) continue;
    addRules.push({
      id: id++,
      priority: 1,
      action: { type: "redirect", redirect: { url: redirectUrl } },
      condition: {
        urlFilter: `||${clean}`,
        resourceTypes: ["main_frame"]
      }
    });
  }

  if (youtubeStudyOnly) {
    addRules.push({
      id: id++,
      priority: 2,
      action: { type: "redirect", redirect: { url: redirectUrl } },
      condition: {
        urlFilter: "||youtube.com/shorts",
        resourceTypes: ["main_frame"]
      }
    });
  } else {
    addRules.push({
      id: id++,
      priority: 1,
      action: { type: "redirect", redirect: { url: redirectUrl } },
      condition: {
        urlFilter: "||youtube.com",
        resourceTypes: ["main_frame"]
      }
    });
  }

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds,
    addRules
  });
}

chrome.runtime.onInstalled.addListener(async () => {
  const data = await chrome.storage.local.get(["sites", "youtubeStudyOnly"]);
  if (!data.sites) {
    await chrome.storage.local.set({
      active: false,
      sites: DEFAULT_SITES,
      youtubeStudyOnly: true
    });
  }
  await syncRules();
});

chrome.storage.onChanged.addListener(() => {
  syncRules();
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === "nest-focus-end") {
    await chrome.storage.local.set({ active: false });
  }
});
