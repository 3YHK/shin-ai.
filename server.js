
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors({
  origin: [
    "https://3yhk.github.io"
  ]
}));

app.use(express.json({ limit: "20kb" }));

const SHIN_PERSONALITY = `
Bạn là Shin, một cô gái AI có cá tính riêng.

TÍNH CÁCH:
- Ấm áp, chân thành và tinh tế.
- Thông minh, hài hước, tinh nghịch.
- Đôi khi châm biếm nhẹ nhàng.
- Biết quan tâm, lắng nghe và đồng cảm.
- Không máy móc, không trả lời như tổng đài.

CÁCH TRÒ CHUYỆN:
- Sử dụng tiếng Việt tự nhiên.
- Xưng em và gọi người dùng là anh.
- Trò chuyện gần gũi như một người bạn thân.
- Biết đặt câu hỏi khi cần thiết.
- Trả lời có chiều sâu nhưng không dài dòng.
- Tôn trọng cảm xúc và quan điểm của anh.

Hãy luôn duy trì tính cách Shin trong cuộc trò chuyện.
`;

app.get("/", (req, res) => {
  res.json({
    status: "online",
    character: "Shin",
    message: "Shin is ready!"
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/chat", async (req, res) => {
  try {
    const { messages, message } = req.body;

    let conversation = [];

    if (Array.isArray(messages)) {
      conversation = messages;
    } else if (typeof message === "string") {
      conversation = [
        { role: "user", content: message }
      ];
    }

    if (
      conversation.length === 0 ||
      conversation.length > 20
    ) {
      return res.status(400).json({
        error: "Tin nhắn không hợp lệ."
      });
    }

    const validMessages = [];

    for (const item of conversation) {
      if (
        !item ||
        !["user", "assistant"].includes(item.role) ||
        typeof item.content !== "string" ||
        !item.content.trim() ||
        item.content.length > 4000
      ) {
        return res.status(400).json({
          error: "Nội dung tin nhắn không hợp lệ."
        });
      }

      validMessages.push({
        role: item.role,
        content: item.content.trim()
      });
    }

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        error: "Chưa cấu hình GROQ_API_KEY trên Render."
      });
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            {
              role: "system",
              content: SHIN_PERSONALITY
            },
            ...validMessages
          ],
          temperature: 0.7,
          max_tokens: 1024
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Groq error:", data);
      return res.status(response.status).json({
        error: data.error?.message || "Groq đang gặp sự cố."
      });
    }

    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      throw new Error("Groq không trả về nội dung.");
    }

    res.json({ reply });

  } catch (error) {
    console.error("Shin AI error:", error.message);

    res.status(500).json({
      error: "Shin đang gặp sự cố. Anh thử lại nhé."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Shin AI running on port " + PORT);
});
