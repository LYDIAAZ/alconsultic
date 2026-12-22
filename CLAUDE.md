# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Run from the repository root. Node >= 22.21; the TypeScript runs directly, with no build step.

- Install: `npm ci --prefix mcp-gemini`
- Type check: `npm run typecheck --prefix mcp-gemini`
- Start the MCP server (stdio): `npm start --prefix mcp-gemini`

There is no lint or test suite yet.

## Architecture

- `mcp-gemini/server.ts`: MCP server exposing one tool, `gemini_generate`, which calls the Gemini REST API.
- `.mcp.json` declares it for Claude Code; `.gemini/settings.json` declares it for Gemini CLI.
- `GEMINI_API_KEY` comes from the environment and is never committed. Without it, no key header is sent, so a credential proxy can add one.
- `NODE_USE_ENV_PROXY=1` in `.mcp.json` makes Node's `fetch` honour `HTTPS_PROXY`.

User-facing text (README, tool descriptions, errors) is in French.
