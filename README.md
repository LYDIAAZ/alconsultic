# Serveur MCP Gemini

Un outil MCP, `gemini_generate`, qui envoie une demande à l'API Gemini. Node 22.21 ou plus.

## Installation

```sh
npm ci --prefix mcp-gemini
export GEMINI_API_KEY=...   # clé créée dans Google AI Studio, jamais dans Git
```

Modèle par défaut : `gemini-3.8-flash` (modifiable avec la variable `GEMINI_MODEL` ou le paramètre `model`).

## Claude Code

Lancer `claude` à la racine du projet : `.mcp.json` déclare le serveur `gemini`. L'approuver, puis vérifier avec `/mcp`.

## Gemini CLI

Lancer `gemini` à la racine du projet : `.gemini/settings.json` déclare le serveur `gemini-texte`.
Faire confiance au dossier (`gemini trust`), puis vérifier avec `gemini mcp list`.

Pour ajouter d'autres serveurs, compléter `mcpServers` (ce fichier, ou `~/.gemini/settings.json` pour tous les projets).

## Données

Chaque demande part chez Google. Ne pas envoyer de données de santé ou de données personnelles
sans avoir vérifié les conditions de l'API et vos obligations (RGPD).
