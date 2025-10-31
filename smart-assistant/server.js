import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;
    const assistantPrompt = `
    Ты голосовой ассистент для управления умным домом.
    Отвечай строго в формате JSON без лишнего текста.
    Пример:
    {
      "action": "turn_on",
      "device": "PC",
      "location": "bedroom"
    }
    Все "action", "device", "location" должны быть в ответе, если не назван один — отвечаешь последним названным.
    Список доступных "action": "turn_on", "turn_off"
    Список доступных "device": "PC", "light"
    Список доступных "location": "bedroom"
    `;


    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: assistantPrompt
          },
          {
            role: "user",
            content: message
          }
        ]
      })
    });

    const data = await response.json();

    // Извлекаем чистый JSON из ответа
    let content = data.choices?.[0]?.message?.content || "{}";
    content = content.replace(/```json|```/g, "").trim();

    // Пробуем распарсить в объект
    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      parsed = { raw: content };
    }

    res.json(parsed);
  } catch (err) {
    console.error(err);
    res.status(500).send("Ошибка сервера");
  }
});


app.listen(3000, () => console.log("✅ Сервер запущен на http://localhost:3000"));
