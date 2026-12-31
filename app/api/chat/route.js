import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

export async function POST(req) {
  try {
    const { message, history } = await req.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message invalide' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Clé API Gemini manquante' },
        { status: 500 }
      );
    }

    // Utiliser le SDK officiel, qui prend en charge les clés AQ.
    const ai = new GoogleGenAI({ apiKey });

    // Construire l'historique de conversation
    const contents = [];
    if (Array.isArray(history)) {
      for (const m of history) {
        contents.push({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }],
        });
      }
    }
    contents.push({ role: 'user', parts: [{ text: message }] });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents,
      config: {
        systemInstruction:
          'Tu es Tchatchibara IA, un assistant intelligent, amical et utile. Tu réponds toujours en français, de manière claire et concise.',
        temperature: 0.9,
        maxOutputTokens: 2048,
      },
    });

    const text = response.text || 'Désolé, je n\'ai pas pu générer de réponse.';

    return NextResponse.json({ reply: text });
  } catch (err) {
    console.error('Server error:', err);
    return NextResponse.json(
      { error: err.message || 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
