const USERS_KEY = "2-users";

export function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
  catch { return []; }
}

export function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function findUser(username) {
  const u = username.trim().toLowerCase();
  return getUsers().find(x => x.username.toLowerCase() === u);
}

export function setCurrentUser(user) {
  sessionStorage.setItem("currentUser", JSON.stringify(user));
}

export function getCurrentUser() {
  try { return JSON.parse(sessionStorage.getItem("currentUser")); }
  catch { return null; }
}

export function logout() {
  sessionStorage.removeItem("currentUser");
}

/* helpers for playlists updates */
export function getUserByUsername(username) {
  const u = username.trim().toLowerCase();
  return getUsers().find(x => x.username.toLowerCase() === u) || null;
}

export function updateUser(username, patchFn) {
  const users = getUsers();
  const idx = users.findIndex(u => u.username.toLowerCase() === username.trim().toLowerCase());
  if (idx === -1) return false;

  const copy = (typeof structuredClone === "function")
    ? structuredClone(users[idx])
    : JSON.parse(JSON.stringify(users[idx]));

  patchFn(copy);
  users[idx] = copy;
  saveUsers(users);
  return true;
}

