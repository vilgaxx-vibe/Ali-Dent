import { GoogleGenAI } from '@google/genai';
import {
  buildClinicSystemInstruction,
  getLocalFallbackReply,
  sanitizeApiHistory,
} from '../src/utils/aiClinicHelper.js';
import type { ChatTurn } from '../src/utils/aiClinicHelper.js';
import type { Lang } from '../src/data/dentalData.js';

const REQUEST_TIMEOUT_MS = 12000;

function getSafeApiKey(): string | undefined {
  const key = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return undefined;
  }
  return key;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const lang: Lang = req.body?.lang === 'en' ? 'en' : 'ru';
  const rawTurns = Array.isArray(req.body?.messages)
    ? (req.body.messages as ChatTurn[])
    : [];

  const contents = sanitizeApiHistory(rawTurns);
  const lastUserTurn = [...contents].reverse().find((c) => c.role === 'user');
  const lastUserText = lastUserTurn?.parts?.[0]?.text ?? '';

  if (!lastUserText) {
    res.status(200).json({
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
    res.status(200).json({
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
      res.status(200).json({
        reply: getLocalFallbackReply(lastUserText, lang),
        source: 'fallback',
      });
      return;
    }

    res.status(200).json({
      reply: replyText,
      source: 'gemini',
    });
  } catch (err) {
    console.error('[Ali-Dent AI] Gemini API error, activating local fallback:', err);
    res.status(200).json({
      reply: getLocalFallbackReply(lastUserText, lang),
      source: 'fallback',
    });
  }
}
