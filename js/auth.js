import { getCurrentUser, logout } from "./storage.js";

export function requireAuth() {
  const u = getCurrentUser();
  if (!u) window.location.href = "login.html";
  return u;
}

export function mountTopbar() {
  const who = document.getElementById("whoami");
  const btn = document.getElementById("logoutBtn");
  const u = getCurrentUser();

  if (who) who.textContent = u ? `Hi, ${u.username}` : "Guest";
  if (btn) btn.addEventListener("click", () => {
    logout();
    window.location.href = "index.html";
  });
}

