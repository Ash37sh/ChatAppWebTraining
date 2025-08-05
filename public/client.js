const socket = io();

// Elements
const form = document.getElementById("chat-form");
const input = document.getElementById("message-input");
const messages = document.getElementById("messages");

// Send message
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const msg = input.value;
  socket.emit("chatMessage", msg);
  input.value = "";
});

// Receive message
socket.on("chatMessage", (msg) => {
  const div = document.createElement("div");
  div.textContent = msg;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
});
