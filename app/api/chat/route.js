import { NextResponse } from 'next/server';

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

    // ⚠️ Point clé : ne pas utiliser ?key=, utiliser l'en-tête x-goog-api-key
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,  // ← La clé AQ. doit être transmise ainsi
        },
        body: JSON.stringify({
          contents,
          systemInstruction: {
            parts: [
              {
                text:
                  'Tu es Tchatchibara IA, un assistant intelligent, amical et utile. Tu réponds toujours en français, de manière claire et concise.',
              },
            ],
          },
          generationConfig: {
            temperature: 0.9,
            maxOutputTokens: 2048,
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('Gemini error:', data);
      return NextResponse.json(
        { error: data.error?.message || 'Erreur Gemini API' },
        { status: response.status }
      );
    }

    const text =
      data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') ||
      'Désolé, je n\'ai pas pu générer de réponse.';

    return NextResponse.json({ reply: text });
  } catch (err) {
    console.error('Server error:', err);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
