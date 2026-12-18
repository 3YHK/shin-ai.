
const form = document.getElementById("form");
const input = document.getElementById("input");
const chat = document.getElementById("chat");

function addMessage(text, type) {
  const message = document.createElement("div");
  message.className = "message " + type;
  message.textContent = text;
  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
}

form.addEventListener("submit", async function(event) {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) return;

  addMessage(text, "user");
  input.value = "";

  const loading = document.createElement("div");
  loading.className = "message";
  loading.textContent = "Shin đang suy nghĩ...";
  chat.appendChild(loading);

  try {
    const response = await fetch(
      "https://shin-ai.onrender.com/chat",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: text
        })
      }
    );

    const data = await response.json();

    loading.remove();

    if (!response.ok) {
      throw new Error(data.error || "Có lỗi xảy ra.");
    }

    addMessage(data.reply, "message");

  } catch (error) {
    loading.remove();
    addMessage(
      "Anh ơi, em đang gặp sự cố kết nối. Anh thử lại nhé.",
      "message"
    );
    console.error(error);
  }
});
