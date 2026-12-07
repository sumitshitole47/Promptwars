"use client";

import { useState } from "react";

interface ApiResponse {
  model?: string;
  text?: string;
  error?: string;
}

const DEFAULT_PROMPT =
  "Confirm our Gemini connection is working in one concise sentence.";

export default function Home() {
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ApiResponse | null>(null);

  async function handleTestConnection() {
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/test-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data: ApiResponse = await res.json();
      if (!res.ok) {
        setResult({ error: data.error ?? `Request failed (${res.status}).` });
      } else {
        setResult(data);
      }
    } catch {
      setResult({ error: "Network error while calling /api/test-ai." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <main className="w-full max-w-xl rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
            Hackathon Starter
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            Next.js + Gemini Verification
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Send a prompt to{" "}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs dark:bg-zinc-800">
              /api/test-ai
            </code>{" "}
            to verify your server-side{" "}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs dark:bg-zinc-800">
              GEMINI_API_KEY
            </code>{" "}
            setup.
          </p>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="prompt-input"
              className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Test Prompt
            </label>
            <textarea
              id="prompt-input"
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter a prompt to test Gemini..."
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm shadow-xs outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:border-zinc-100 dark:focus:ring-zinc-100/10"
            />
          </div>

          <button
            type="button"
            onClick={handleTestConnection}
            disabled={loading}
            className="inline-flex w-full items-center justify-center rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {loading ? "Testing Gemini..." : "Test Gemini Connection"}
          </button>
        </div>

        {result && (
          <section
            aria-live="polite"
            className={`mt-6 rounded-xl border p-4 text-sm ${
              result.error
                ? "border-red-200 bg-red-50 text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
                : "border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200"
            }`}
          >
            {result.error ? (
              <p>
                <span className="font-semibold">Error:</span> {result.error}
              </p>
            ) : (
              <div className="space-y-1.5">
                <p className="text-xs font-medium tracking-wide uppercase opacity-75">
                  Response ({result.model})
                </p>
                <p className="whitespace-pre-wrap leading-relaxed">
                  {result.text}
                </p>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
