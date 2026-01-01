import { requireAuth, mountTopbar } from "./auth.js";
import { searchVideos } from "./youtube.js";
import { getUserByUsername, updateUser } from "./storage.js";

const user = requireAuth();
mountTopbar();

const form = document.getElementById("searchForm");
const qInput = document.getElementById("q");
const msg = document.getElementById("msg");
const resultsEl = document.getElementById("results");

// modal
const overlay = document.getElementById("modalOverlay");
const plSelect = document.getElementById("plSelect");
const newPlName = document.getElementById("newPlName");
const modalTitle = document.getElementById("modalTitle");
const modalMsg = document.getElementById("modalMsg");
const closeModalBtn = document.getElementById("closeModal");
const confirmAddBtn = document.getElementById("confirmAdd");

let pendingVideo = null;

function setMsg(text, type="") { msg.className = `msg ${type}`; msg.textContent = text; }
function setModalMsg(text, type="") { modalMsg.className = `msg ${type}`; modalMsg.textContent = text; }
const fmt = (n) => new Intl.NumberFormat().format(n);

function ensurePlaylists() {
  updateUser(user.username, u => { if (!Array.isArray(u.playlists)) u.playlists = []; });
}
function getPlaylists() {
  const full = getUserByUsername(user.username);
  return full?.playlists || [];
}

function openModal(video) {
  pendingVideo = video;
  modalTitle.textContent = video.title;
  newPlName.value = "";
  setModalMsg("Choose or create a playlist.");

  const pls = getPlaylists();
  plSelect.innerHTML = "";
  const opt0 = document.createElement("option");
  opt0.value = "";
  opt0.textContent = "— Select —";
  plSelect.appendChild(opt0);

  for (const p of pls) {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = p.name;
    plSelect.appendChild(opt);
  }

  overlay.style.display = "block";
}
function closeModal(){ overlay.style.display = "none"; pendingVideo = null; }

function createPlaylist(name) {
  const id = crypto?.randomUUID ? crypto.randomUUID() : `pl_${Date.now()}`;
  return { id, name, items: [] };
}

function addVideoToPlaylist(plId, v) {
  updateUser(user.username, u => {
    const pl = (u.playlists || []).find(p => p.id === plId);
    if (!pl) return;
    if (!Array.isArray(pl.items)) pl.items = [];
    if (pl.items.some(x => x.id === v.id)) return;
    pl.items.push({ id:v.id, title:v.title, thumb:v.thumb, channel:v.channel, views:v.views });
  });
}

function render(videos) {
  if (!videos.length) { resultsEl.innerHTML = `<div class="msg">No results.</div>`; return; }

  const table = document.createElement("table");
  table.className = "table";

  for (const v of videos) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.className = "rowCard";
    td.style.display = "flex";
    td.style.justifyContent = "space-between";
    td.style.alignItems = "center";
    td.style.gap = "12px";

    const left = document.createElement("div");
    left.style.display = "flex";
    left.style.gap = "12px";
    left.style.alignItems = "center";

    const img = document.createElement("img");
    img.src = v.thumb;
    img.alt = v.title;
    img.style.width = "120px";
    img.style.height = "68px";
    img.style.objectFit = "cover";
    img.style.borderRadius = "12px";
    img.style.border = "1px solid rgba(255,255,255,.12)";

    const meta = document.createElement("div");
    meta.innerHTML = `
      <div style="font-weight:800; font-size:14px; margin-bottom:6px;">${escapeHtml(v.title)}</div>
      <div class="small">${escapeHtml(v.channel)} • <b>${fmt(v.views)}</b> views</div>
    `;

    left.appendChild(img);
    left.appendChild(meta);

    const addBtn = document.createElement("button");
    addBtn.className = "btn ghost";
    addBtn.type = "button";
    addBtn.textContent = "Add to playlist";
    addBtn.addEventListener("click", () => openModal(v));

    td.appendChild(left);
    td.appendChild(addBtn);
    tr.appendChild(td);
    table.appendChild(tr);
  }

  resultsEl.innerHTML = "";
  resultsEl.appendChild(table);
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")
    .replaceAll('"',"&quot;").replaceAll("'","&#039;");
}

async function doSearch(q) {
  q = q.trim();
  if (!q) { setMsg("Type something to search.", "bad"); resultsEl.innerHTML=""; return; }

  setMsg("Searching…");
  resultsEl.innerHTML = `<div class="msg">Loading…</div>`;
  try {
    const videos = await searchVideos(q, 10);
    setMsg(`Results for "${q}"`, "ok");
    render(videos);
  } catch (e) {
    setMsg(e?.message || "Search failed.", "bad");
    resultsEl.innerHTML = "";
  }
}

/* modal events */
closeModalBtn.addEventListener("click", closeModal);
overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });

confirmAddBtn.addEventListener("click", () => {
  if (!pendingVideo) return;
  ensurePlaylists();

  const newName = newPlName.value.trim();
  const selected = plSelect.value;

  if (newName) {
    const pl = createPlaylist(newName);
    updateUser(user.username, u => u.playlists.push(pl));
    addVideoToPlaylist(pl.id, pendingVideo);
    setModalMsg(`Added to "${newName}".`, "ok");
    setTimeout(closeModal, 400);
    return;
  }

  if (!selected) { setModalMsg("Pick a playlist or type a new one.", "bad"); return; }
  addVideoToPlaylist(selected, pendingVideo);
  setModalMsg("Added!", "ok");
  setTimeout(closeModal, 300);
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  doSearch(qInput.value);
});
