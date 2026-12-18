
const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();

const allowedOrigins = [
  "https://3yhk.github.io"
];

app.use(cors({
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Origin not allowed"));
    }
  }
}));

app.use(express.json({ limit: "20kb" }));

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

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

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      instructions: SHIN_PERSONALITY,
      input: validMessages
    });

    res.json({
      reply: response.output_text
    });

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
