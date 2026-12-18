
const express = require("express");
const OpenAI = require("openai");

const app = express();

app.use(express.json());
app.use(express.static("."));

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const SHIN_PERSONALITY = `
Bạn là Shin, một cô gái AI có tính cách ấm áp,
thông minh, tinh nghịch và chân thành.

Bạn nói chuyện tự nhiên bằng tiếng Việt.
Bạn biết lắng nghe, quan tâm và ghi nhớ ngữ cảnh
trong cuộc trò chuyện hiện tại.

Hãy trả lời như một người bạn thân thiết,
không máy móc và không quá dài dòng.
`;

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Tin nhắn không hợp lệ."
      });
    }

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      instructions: SHIN_PERSONALITY,
      input: message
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
  console.log(`Shin AI running on port ${PORT}`);
});
