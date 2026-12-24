const name = (prompt("Enter your name") || "Guest").trim().slice(0, 40);
const chatServerUrl = window.CHAT_SERVER_URL || `${window.location.protocol}//${window.location.hostname}:3000/chat`;
const socket = io(chatServerUrl);

const messageBox = document.querySelector(".message-box");
const messageInput = document.querySelector("#text-input");
const sendButton = document.querySelector("#send-button");

function getAllMessages() {
  socket.emit("findAllMessages");
}

socket.on("findAllMessages", data => {
  try {
    const messages = typeof data === "string" ? JSON.parse(data) : data;
    if (!Array.isArray(messages)) return;
    messageBox.replaceChildren();
    messages.forEach(addMessage);
  } catch (error) {
    console.error("Unable to read chat history:", error);
  }
});

function sendMessage() {
  const message = messageInput.value.trim();
  if (!message) return;

  socket.emit("createMessage", { name, message });
  messageInput.value = "";
  messageInput.focus();
}

function addMessage(message) {
  if (!message || typeof message !== "object") return;

  const line = document.createElement("p");
  const author = String(message.name ?? "Unknown");
  const content = String(message.message ?? "");
  line.textContent = `[${author}] : ${content}`;
  messageBox.appendChild(line);
  messageBox.scrollTop = messageBox.scrollHeight;
}

socket.on("message", payload => {
  try {
    addMessage(typeof payload === "string" ? JSON.parse(payload) : payload);
  } catch (error) {
    console.error("Unable to display incoming message:", error);
  }
});

socket.on("createMessage", addMessage);
socket.on("connect", getAllMessages);
socket.on("connect_error", error => {
  console.error("Chat connection failed:", error.message);
});

sendButton.addEventListener("click", sendMessage);
messageInput.addEventListener("keydown", event => {
  if (event.key === "Enter") sendMessage();
});
