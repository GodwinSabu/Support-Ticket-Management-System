import { GoogleGenAI } from '@google/genai';

// A rolling alias rather than a pinned version: pinned Gemini models get
// retired and then reject new API keys with a 404, which would silently break
// the chatbot for anyone running this later. Override with GEMINI_MODEL.
const MODEL = process.env.GEMINI_MODEL || 'gemini-flash-latest';
const FALLBACK_MODEL = 'gemini-flash-latest';

const SYSTEM_PROMPT = `You are "SupportAI", the built-in assistant for a Customer Support Ticket Management System.

You help logged-in users with:
- How to create, edit, and track support tickets
- Understanding ticket statuses: Open (new, editable by the user), In Progress (an agent is working on it), Resolved (closed by an admin)
- Priority levels: Low, Medium, High
- Categories: Technical Issue, Payment Issue, Account Issue, Product Enquiry, General Support, Other
- Navigating the application
- Frequently asked questions and basic technical support

Important product rules you must state accurately:
- A new ticket always starts with status "Open".
- Only an administrator can change a ticket's status to "In Progress" or "Resolved".
- A user can edit or delete their own ticket only while it is still "Open".
- A user can only ever see their own tickets and their own chat history.

Style: concise, warm and professional. Prefer short paragraphs and bullet points.
Keep answers under about 150 words unless the user asks for detail.
Never invent features that are not described above. If a question falls outside
customer support or this application, politely say so and suggest raising a ticket
for a human agent.`;

/** Lazily created so the process can boot even when no key is configured. */
let client = null;
const getClient = () => {
  if (!client) {
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return client;
};

/**
 * Error carrying an HTTP status so the centralized error handler can respond
 * with something meaningful instead of a blanket 500.
 */
class AIServiceError extends Error {
  constructor(message, statusCode = 502) {
    super(message);
    this.name = 'AIServiceError';
    this.statusCode = statusCode;
  }
}

/**
 * Ask Gemini a question, optionally with prior turns for conversational context.
 *
 * @param {string} userMessage      The current question.
 * @param {Array<{userMessage:string, aiResponse:string}>} history  Recent turns, oldest first.
 * @returns {Promise<string>} The model's reply text.
 */
export const getGeminiResponse = async (userMessage, history = []) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new AIServiceError(
      'The AI assistant is not configured on this server. Please set GEMINI_API_KEY.',
      503
    );
  }

  // Replay the last few turns so follow-up questions ("what about the second one?") work.
  const contents = [];
  for (const turn of history.slice(-8)) {
    contents.push({ role: 'user', parts: [{ text: turn.userMessage }] });
    contents.push({ role: 'model', parts: [{ text: turn.aiResponse }] });
  }
  contents.push({ role: 'user', parts: [{ text: userMessage }] });

  /*
   * `thinkingLevel: 'low'` matters more than it looks. Recent Gemini models
   * reason internally before answering, and those "thought" tokens are billed
   * against maxOutputTokens. Left at the default, a 800-token budget was being
   * spent almost entirely on thinking (768 thought tokens vs 27 for the reply),
   * so answers arrived truncated mid-sentence. Support answers do not need deep
   * reasoning, so we keep it minimal and leave the budget for actual text.
   */
  const generate = (model, { thinking = true } = {}) =>
    getClient().models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.7,
        maxOutputTokens: 2048,
        ...(thinking ? { thinkingConfig: { thinkingLevel: 'low' } } : {}),
      },
    });

  /** Runs a model, retrying without thinkingConfig if it rejects the field. */
  const generateCompatible = async (model) => {
    try {
      return await generate(model);
    } catch (error) {
      if (!/INVALID_ARGUMENT|invalid argument|thinking/i.test(String(error?.message || ''))) {
        throw error;
      }
      // Older models reject thinkingLevel — fall back to a plain request.
      console.warn(`Model "${model}" rejected thinkingConfig — retrying without it.`);
      return generate(model, { thinking: false });
    }
  };

  try {
    let response;
    try {
      response = await generateCompatible(MODEL);
    } catch (error) {
      // A retired or unavailable model answers 404; retry once on the alias.
      const retryable =
        /not found|no longer available|NOT_FOUND|404/i.test(String(error?.message || '')) &&
        MODEL !== FALLBACK_MODEL;
      if (!retryable) throw error;

      console.warn(`Model "${MODEL}" unavailable — falling back to "${FALLBACK_MODEL}".`);
      response = await generateCompatible(FALLBACK_MODEL);
    }

    const text = response.text?.trim();

    if (!text) {
      const reason = response.candidates?.[0]?.finishReason;
      if (reason === 'MAX_TOKENS') {
        throw new AIServiceError(
          'The AI assistant ran out of room before it could answer. Please ask a narrower question.',
          502
        );
      }
      if (reason === 'SAFETY' || reason === 'PROHIBITED_CONTENT') {
        throw new AIServiceError(
          'That request was blocked by the content safety filter. Please rephrase your question.',
          400
        );
      }
      throw new AIServiceError(
        'The AI assistant returned an empty response. Please rephrase your question.',
        502
      );
    }

    return text;
  } catch (error) {
    if (error instanceof AIServiceError) throw error;

    const raw = String(error?.message || '');
    console.error('Gemini API error:', raw);

    if (/not found|no longer available|NOT_FOUND/i.test(raw)) {
      throw new AIServiceError(
        'The configured AI model is unavailable. Please set GEMINI_MODEL to a supported model.',
        503
      );
    }

    if (/API key|API_KEY|PERMISSION_DENIED|unauthor/i.test(raw)) {
      throw new AIServiceError(
        'The AI assistant is misconfigured (invalid API key). Please contact the administrator.',
        503
      );
    }
    if (/quota|RESOURCE_EXHAUSTED|rate/i.test(raw)) {
      throw new AIServiceError(
        'The AI assistant is temporarily rate limited. Please try again in a moment.',
        429
      );
    }
    if (/SAFETY|blocked/i.test(raw)) {
      throw new AIServiceError(
        'That request was blocked by the content safety filter. Please rephrase your question.',
        400
      );
    }
    throw new AIServiceError(
      'The AI assistant is unavailable right now. Please try again later.',
      502
    );
  }
};

export const isAIConfigured = () => Boolean(process.env.GEMINI_API_KEY);
