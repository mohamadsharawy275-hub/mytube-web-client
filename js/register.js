import { getUsers, saveUsers, findUser } from "./storage.js";

const form = document.getElementById("regForm");
const msg = document.getElementById("msg");

function setMsg(text, type="") {
  msg.className = `msg ${type}`;
  msg.textContent = text;
}
const hasNumber = (s) => /\d/.test(s);

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const password2 = document.getElementById("password2").value;
  const firstName = document.getElementById("firstName").value.trim();
  const avatar = document.getElementById("avatar").value.trim();

  if (!username || !password || !password2 || !firstName || !avatar) {
    setMsg("Please fill in all fields.", "bad");
    return;
  }
  if (findUser(username)) {
    setMsg("Username already exists. Choose another.", "bad");
    return;
  }
  if (password.length < 6 || !hasNumber(password)) {
    setMsg("Password must be 6+ chars and include at least one number.", "bad");
    return;
  }
  if (password !== password2) {
    setMsg("Passwords do not match.", "bad");
    return;
  }

  const users = getUsers();
  users.push({ username, password, firstName, avatar, playlists: [] });
  saveUsers(users);

  setMsg("Account created! Redirecting to login…", "ok");
  setTimeout(() => window.location.href = "login.html", 500);
});
