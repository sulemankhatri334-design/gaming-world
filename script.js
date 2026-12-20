
// Gaming World: shared demo game logic
// Demo coins are stored in this browser only. They have no cash value.

let walletCoins = Number(localStorage.getItem("walletCoins"));
if (!Number.isFinite(walletCoins) || walletCoins < 0) walletCoins = 1000;

let isSpinning = false;

function updateWallet() {
  const balance = document.getElementById("wallet-balance");
  if (balance) balance.textContent = walletCoins;
  localStorage.setItem("walletCoins", String(walletCoins));
  updateLeaderboard();
}

function addGameCoins(points) {
  walletCoins += points;
  updateWallet();
}

function spinWheel() {
  if (isSpinning) return;

  const wheel = document.getElementById("wheel");
  const result = document.getElementById("spin-message");
  const button = document.getElementById("spin-button");
  if (!wheel || !result) return;

  isSpinning = true;
  if (button) button.disabled = true;
  result.textContent = "Spinning...";

  const points = Math.floor(Math.random() * 100) + 1;
  wheel.classList.remove("spin-animation");
  void wheel.offsetWidth;
  wheel.classList.add("spin-animation");

  window.setTimeout(() => {
    addGameCoins(points);
    result.textContent = `You won ${points} demo coins!`;
    wheel.classList.remove("spin-animation");
    if (button) button.disabled = false;
    isSpinning = false;
  }, 2000);
}

function playCard() {
  const result = document.getElementById("card-result");
  const message = document.getElementById("card-message");
  if (!result) return;
  const cards = ["A ♥", "K ♠", "Q ♦", "J ♣", "10 ♥", "9 ♠", "7 ♦"];
  const card = cards[Math.floor(Math.random() * cards.length)];
  result.textContent = card;
  addGameCoins(20);
  if (message) message.textContent = "You earned 20 demo coins!";
}

function playTarget() {
  const result = document.getElementById("target-result");
  const message = document.getElementById("target-message");
  if (!result) return;
  const points = Math.floor(Math.random() * 50) + 1;
  result.textContent = "🎯";
  addGameCoins(points);
  if (message) message.textContent = `Great shot! You earned ${points} demo coins.`;
}

function claimBonus() {
  const message = document.getElementById("bonus-message");
  if (!message) return;
  const today = new Date().toDateString();
  if (localStorage.getItem("lastBonusDate") === today) {
    message.textContent = "You already claimed today's bonus!";
    return;
  }
  addGameCoins(100);
  localStorage.setItem("lastBonusDate", today);
  message.textContent = "Congratulations! 100 demo coins added!";
}

function claimStreak() {
  const message = document.getElementById("streak-message");
  const count = document.getElementById("streak-count");
  if (!message || !count) return;
  const today = new Date().toDateString();
  const lastClaim = localStorage.getItem("lastStreakDate");
  if (lastClaim === today) {
    message.textContent = "You have already claimed today's streak reward!";
    return;
  }
  let streak = Number(localStorage.getItem("dailyStreak")) || 0;
  if (lastClaim) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (lastClaim !== yesterday.toDateString()) streak = 0;
  }
  streak += 1;
  const reward = streak * 50;
  localStorage.setItem("dailyStreak", String(streak));
  localStorage.setItem("lastStreakDate", today);
  addGameCoins(reward);
  count.textContent = `Your Streak: ${streak} Days`;
  message.textContent = `Congratulations! You received ${reward} demo coins!`;
}

function saveProfile() {
  const input = document.getElementById("player-name");
  const message = document.getElementById("profile-message");
  if (!input || !message) return;
  const name = input.value.trim();
  if (!name) {
    message.textContent = "Please enter your name!";
    return;
  }
  localStorage.setItem("playerName", name);
  message.textContent = `Welcome, ${name}!`;
  updateLeaderboard();
}

function updateLeaderboard() {
  const board = document.querySelector(".leaderboard-box");
  if (!board) return;
  const name = localStorage.getItem("playerName") || "Player";
  board.innerHTML = `<p>🥇 ${escapeHtml(name)} - ${walletCoins} Coins</p>
    <p>🥈 Player Two - 1800 Coins</p>
    <p>🥉 Player Three - 1200 Coins</p>`;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function registerUser() {
  const nameInput = document.getElementById("account-name");
  const emailInput = document.getElementById("account-email");
  const passwordInput = document.getElementById("account-password");
  const message = document.getElementById("account-message");
  if (!nameInput || !emailInput || !passwordInput || !message) return;
  const name = nameInput.value.trim();
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;
  if (!name || !email || !password) {
    message.textContent = "Please fill in all fields.";
    return;
  }
  if (password.length < 6) {
    message.textContent = "Password must be at least 6 characters.";
    return;
  }
  localStorage.setItem("gamingUser", JSON.stringify({ name, email, password }));
  message.textContent = "Registration successful. You can now log in.";
}

function loginUser() {
  const emailInput = document.getElementById("account-email");
  const passwordInput = document.getElementById("account-password");
  const message = document.getElementById("account-message");
  const logoutButton = document.getElementById("logout-btn");
  if (!emailInput || !passwordInput || !message) return;
  const savedUser = JSON.parse(localStorage.getItem("gamingUser") || "null");
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;
  if (!savedUser) {
    message.textContent = "Please register a new demo account first.";
    return;
  }
  if (email === savedUser.email && password === savedUser.password) {
    localStorage.setItem("loggedInUser", savedUser.name);
    message.textContent = `Welcome back, ${savedUser.name}!`;
    if (logoutButton) logoutButton.hidden = false;
  } else {
    message.textContent = "Email or password is incorrect.";
  }
}

function logoutUser() {
  localStorage.removeItem("loggedInUser");
  const message = document.getElementById("account-message");
  const logoutButton = document.getElementById("logout-btn");
  if (message) message.textContent = "You are logged out.";
  if (logoutButton) logoutButton.hidden = true;
}

window.addEventListener("DOMContentLoaded", () => {
  updateWallet();
  const savedName = localStorage.getItem("playerName");
  const nameInput = document.getElementById("player-name");
  const profileMessage = document.getElementById("profile-message");
  if (savedName && nameInput) nameInput.value = savedName;
  if (savedName && profileMessage) profileMessage.textContent = `Welcome, ${savedName}!`;
  const streakCount = document.getElementById("streak-count");
  if (streakCount) {
    const streak = Number(localStorage.getItem("dailyStreak")) || 0;
    streakCount.textContent = `Your Streak: ${streak} Days`;
  }
  const accountMessage = document.getElementById("account-message");
  const logoutButton = document.getElementById("logout-btn");
  const loggedInUser = localStorage.getItem("loggedInUser");
  if (loggedInUser && accountMessage) {
    accountMessage.textContent = `Logged in as ${loggedInUser}.`;
    if (logoutButton) logoutButton.hidden = false;
  }
});
