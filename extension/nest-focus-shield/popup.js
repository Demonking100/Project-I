const toggleBtn = document.getElementById("toggleBtn");
const statusEl = document.getElementById("status");
const ytStudy = document.getElementById("ytStudy");
const siteInput = document.getElementById("siteInput");
const addBtn = document.getElementById("addBtn");
const siteList = document.getElementById("siteList");

async function render() {
  const { active = false, sites = [], youtubeStudyOnly = true } =
    await chrome.storage.local.get(["active", "sites", "youtubeStudyOnly"]);

  statusEl.textContent = active ? "Shield is ACTIVE" : "Shield is currently OFF";
  toggleBtn.textContent = active ? "Disable Focus Shield" : "Enable Focus Shield";
  toggleBtn.classList.toggle("on", active);
  ytStudy.checked = youtubeStudyOnly;

  siteList.innerHTML = "";
  sites.forEach((s) => {
    const div = document.createElement("div");
    div.className = "item";
    div.innerHTML = `<span>${s}</span><a href="#" data-site="${s}">Remove</a>`;
    div.querySelector("a").addEventListener("click", async (e) => {
      e.preventDefault();
      await chrome.storage.local.set({ sites: sites.filter((x) => x !== s) });
      render();
    });
    siteList.appendChild(div);
  });
}

toggleBtn.addEventListener("click", async () => {
  const { active = false } = await chrome.storage.local.get(["active"]);
  await chrome.storage.local.set({ active: !active });
  render();
});

ytStudy.addEventListener("change", async () => {
  await chrome.storage.local.set({ youtubeStudyOnly: ytStudy.checked });
});

addBtn.addEventListener("click", async () => {
  const val = siteInput.value.trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0];
  if (!val) return;
  const { sites = [] } = await chrome.storage.local.get(["sites"]);
  if (!sites.includes(val)) {
    await chrome.storage.local.set({ sites: [...sites, val] });
  }
  siteInput.value = "";
  render();
});

render();
