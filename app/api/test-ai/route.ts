import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const DEFAULT_MODEL = "gemini-3.8-flash";
const MAX_PROMPT_LENGTH = 4000;

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "Server configuration error: GEMINI_API_KEY is not set." },
      { status: 500 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("prompt" in body) ||
    typeof (body as { prompt: unknown }).prompt !== "string"
  ) {
    return NextResponse.json(
      { error: "Request body must include a string 'prompt' field." },
      { status: 400 }
    );
  }

  const prompt = (body as { prompt: string }).prompt.trim();
  if (!prompt) {
    return NextResponse.json(
      { error: "The 'prompt' field cannot be empty." },
      { status: 400 }
    );
  }

  if (prompt.length > MAX_PROMPT_LENGTH) {
    return NextResponse.json(
      {
        error: `Prompt exceeds maximum length of ${MAX_PROMPT_LENGTH} characters.`,
      },
      { status: 400 }
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: prompt,
    });

    return NextResponse.json({
      model: DEFAULT_MODEL,
      text: response.text ?? "",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to reach Gemini API.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
