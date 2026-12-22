import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";

const server = new McpServer({ name: "gemini", version: "0.1.0" });

server.registerTool(
  "gemini_generate",
  {
    description: "Génère du texte avec Google Gemini (rédaction, traduction, résumé, exercices de langue).",
    inputSchema: {
      prompt: z.string().min(1).describe("La demande envoyée à Gemini"),
      system: z.string().optional().describe("Consigne système : rôle, ton, format attendu"),
      model: z
        .string()
        .regex(/^[\w.-]+$/)
        .optional()
        .describe(`Modèle Gemini (défaut : ${DEFAULT_MODEL})`),
    },
  },
  async ({ prompt, system, model }) => {
    const headers: Record<string, string> = { "content-type": "application/json" };
    // Sans variable locale, un proxy peut ajouter la clé lui-même (session cloud).
    if (process.env.GEMINI_API_KEY) headers["x-goog-api-key"] = process.env.GEMINI_API_KEY;

    const fail = (text: string) => ({ content: [{ type: "text" as const, text }], isError: true });

    try {
      const response = await fetch(`${BASE_URL}/${model ?? DEFAULT_MODEL}:generateContent`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          ...(system && { systemInstruction: { parts: [{ text: system }] } }),
        }),
        signal: AbortSignal.timeout(120_000),
      });
      const body = await response.text();
      if (!response.ok) return fail(`Erreur Gemini ${response.status} : ${body.slice(0, 500)}`);

      const data = JSON.parse(body);
      const candidate = data.candidates?.[0];
      const text = (candidate?.content?.parts ?? [])
        .filter((part: { thought?: boolean }) => !part.thought)
        .map((part: { text?: string }) => part.text ?? "")
        .join("");
      const reason = candidate?.finishReason ?? data.promptFeedback?.blockReason ?? "inconnue";
      if (!text) return fail(`Aucun texte renvoyé (raison : ${reason}).`);

      const note = reason === "STOP" ? "" : `\n\n[Réponse interrompue : ${reason}]`;
      return { content: [{ type: "text" as const, text: text + note }] };
    } catch (error) {
      return fail(`Appel à Gemini impossible : ${error instanceof Error ? error.message : error}`);
    }
  },
);

await server.connect(new StdioServerTransport());
