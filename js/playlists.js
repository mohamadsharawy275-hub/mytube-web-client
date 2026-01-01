import { requireAuth, mountTopbar } from "./auth.js";
import { getUserByUsername } from "./storage.js";

const user = requireAuth();
mountTopbar();

const content = document.getElementById("content");
const full = getUserByUsername(user.username);
const pls = full?.playlists || [];

content.innerHTML = pls.length
  ? `You have <b>${pls.length}</b> playlists. (We'll build full UI next.)`
  : `No playlists yet. Go to <b>Search</b> and add videos.`;
