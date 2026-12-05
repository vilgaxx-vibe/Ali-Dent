import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  buildClinicSystemInstruction,
  getLocalFallbackReply,
  sanitizeApiHistory,
} from './src/utils/aiClinicHelper.ts';
import type { ChatTurn } from './src/utils/aiClinicHelper.ts';
import type { Lang } from './src/data/dentalData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const REQUEST_TIMEOUT_MS = 12000;

function getSafeApiKey(): string | undefined {
  if (typeof process === 'undefined' || !process.env) {
    return undefined;
  }
  const key = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return undefined;
  }
  return key;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Healthcheck
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Ali-Dent AI Assistant endpoint
  app.post('/api/chat', async (req, res) => {
    const lang: Lang = req.body?.lang === 'en' ? 'en' : 'ru';
    const rawTurns = Array.isArray(req.body?.messages)
      ? (req.body.messages as ChatTurn[])
      : [];

    const contents = sanitizeApiHistory(rawTurns);
    const lastUserTurn = [...contents].reverse().find((c) => c.role === 'user');
    const lastUserText = lastUserTurn?.parts?.[0]?.text ?? '';

    if (!lastUserText) {
      res.json({
        reply:
          lang === 'en'
            ? 'Please let me know what you would like to ask about Ali-Dent Clinic in Bishkek, our KGS prices, or the 3D tooth atlas.'
            : 'Подскажите, пожалуйста, какой вопрос о клинике «Али-Дент» в Бишкеке, ценах в сомах или 3D-атласе зубов вас интересует?',
        source: 'fallback',
      });
      return;
    }

    const apiKey = getSafeApiKey();
    if (!apiKey) {
      res.json({
        reply: getLocalFallbackReply(lastUserText, lang),
        source: 'fallback',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = buildClinicSystemInstruction(lang);

      const generatePromise = ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents,
        config: {
          systemInstruction,
          temperature: 0.3,
        },
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Gemini request timeout')), REQUEST_TIMEOUT_MS);
      });

      const response = await Promise.race([generatePromise, timeoutPromise]);
      const replyText = response.text?.trim();

      if (!replyText) {
        res.json({
          reply: getLocalFallbackReply(lastUserText, lang),
          source: 'fallback',
        });
        return;
      }

      res.json({
        reply: replyText,
        source: 'gemini',
      });
    } catch (err) {
      console.error('[Ali-Dent AI] Gemini API error, activating local fallback:', err);
      res.json({
        reply: getLocalFallbackReply(lastUserText, lang),
        source: 'fallback',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');
  const indexHtmlPath = path.join(distDir, 'index.html');

  if (!isProd || !fs.existsSync(indexHtmlPath)) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      if (fs.existsSync(indexHtmlPath)) {
        res.sendFile(indexHtmlPath);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ali-Dent server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
