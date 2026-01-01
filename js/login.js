import { findUser, setCurrentUser } from "./storage.js";

const form = document.getElementById("loginForm");
const msg = document.getElementById("msg");

function setMsg(text, type="") {
  msg.className = `msg ${type}`;
  msg.textContent = text;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  if (!username || !password) {
    setMsg("Please enter username and password.", "bad");
    return;
  }

  const user = findUser(username);
  if (!user || user.password !== password) {
    setMsg("Invalid username or password.", "bad");
    return;
  }

  setCurrentUser({ username: user.username, firstName: user.firstName, avatar: user.avatar });
  setMsg("Login successful! Redirecting…", "ok");
  setTimeout(() => window.location.href = "search.html", 400);
});
