
const form = document.getElementById("form");
const input = document.getElementById("input");
const chat = document.getElementById("chat");

const API_URL = "https://shin-ai.onrender.com/chat";

let conversation = [];

function addMessage(text, type) {
  const message = document.createElement("div");

  message.className = "message " + type;
  message.textContent = text;

  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;

  return message;
}

form.addEventListener("submit", async function(event) {
  event.preventDefault();

  const text = input.value.trim();

  if (!text || input.disabled) return;

  addMessage(text, "user");
  input.value = "";
  input.disabled = true;

  const loading = addMessage(
    "Shin đang suy nghĩ...",
    "message"
  );

  conversation.push({
    role: "user",
    content: text
  });

  // Giữ tối đa 20 tin nhắn gần nhất.
  if (conversation.length > 20) {
    conversation = conversation.slice(-20);
  }

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: conversation
      })
    });

    const data = await response.json();

    loading.remove();

    if (!response.ok) {
      throw new Error(
        data.error || "Không thể kết nối AI."
      );
    }

    if (!data.reply) {
      throw new Error("Shin chưa có câu trả lời.");
    }

    conversation.push({
      role: "assistant",
      content: data.reply
    });

    addMessage(data.reply, "message");

  } catch (error) {
    loading.remove();

    // Bỏ tin nhắn chưa được xử lý thành công.
    conversation.pop();

    addMessage(
      "Anh ơi, em đang gặp sự cố kết nối. Anh thử lại nhé.",
      "message"
    );

    console.error("Shin connection error:", error);

  } finally {
    input.disabled = false;
    input.focus();
  }
});
