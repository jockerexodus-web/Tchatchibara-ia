import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { message, history } = await req.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message invalide' }, { status: 400 });
    }

    const rawKey = process.env.GEMINI_API_KEY;
    if (!rawKey) {
      return NextResponse.json({ error: 'Clé API manquante dans Vercel' }, { status: 500 });
    }

    // Nettoyage : enlève espaces, guillemets et caractères invisibles
    const apiKey = rawKey.trim().replace(/^["']|["']$/g, '');

    // Vérification basique du format
    if (!apiKey.startsWith('AQ.')) {
      return NextResponse.json(
        { error: 'Format de clé invalide. La clé doit commencer par AQ.' },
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

    // Appel avec l'en-tête x-goog-api-key (pas de ?key= dans l'URL)
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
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
      console.error('Gemini error:', JSON.stringify(data));
      return NextResponse.json(
        { error: data.error?.message || `Erreur Gemini (${response.status})` },
        { status: response.status }
      );
    }

    const text =
      data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') ||
      "Désolé, je n'ai pas pu générer de réponse.";

    return NextResponse.json({ reply: text });
  } catch (err) {
    console.error('Server error:', err);
    return NextResponse.json(
      { error: err.message || 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
