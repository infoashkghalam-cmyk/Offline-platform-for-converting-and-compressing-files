---
name: headroom
description: Manage LLM context compression, JSON SmartCrusher, reversible CCR caching, and token reduction stats using the headroom MCP server.
---

# Headroom context compression layer

Headroom compresses large contexts, files, log files, JSON payloads, and conversation history using local-first, reversible compression (CCR) before sending them to the LLM context.

## Available Tools

The headroom MCP server (`headroom`) provides the following tools:

1. `headroom_compress`:
   - Arguments: `content: string`, `model: string` (optional), `token_budget: number` (optional)
   - Use to compress large strings, datasets, file contents, or outputs when they are very long and exceed token targets.
2. `headroom_retrieve`:
   - Arguments: `hashes: string[]`
   - Use to retrieve the original, uncompressed content of previously compressed payloads.
3. `headroom_stats`:
   - Use to inspect compression statistics, token savings, and efficiency metrics.

## Guidelines for Use

1. **Auto-Compression**: When reading large files, JSON structures, or bulk log outputs, run them through `headroom_compress` if they are too large to fit comfortably in the prompt context.
2. **Reversibility**: If you encounter a compressed payload or a placeholder containing a hash (e.g. `[headroom: ccr-hash]`), use `headroom_retrieve` with that hash to retrieve the full original content.
3. **No Terminal Wrapper**: Do NOT execute `headroom wrap` or intercept terminal commands. Keep command output reduction cleanly delegated to RTK, and let Headroom handle context/file/JSON payload compression via its MCP server tools.
