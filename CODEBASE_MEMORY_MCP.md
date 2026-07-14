# codebase-memory-mcp Integration & Usage Guide

This project integrates **codebase-memory-mcp**, an MCP server that maintains a persistent structural knowledge graph of this codebase to optimize code discovery, call-chain tracing, and architectural mapping.

---

## 1. Project Identifier
When invoking tools that require the `project` argument, use the following generated project name:
```json
"project": "C-Users-KAVEH-Desktop-Offline-platform-for-converting-and-compressing-audio-and-image-and-video-files"
```

---

## 2. Priority Tool Order for AI Agents
To minimize token consumption and maximize speed, follow this priority structure for code discovery:

1. **`search_graph`**: Find functions, classes, routes, interfaces, and variables by name/regex patterns.
2. **`trace_path`**: Trace who calls a function (inbound) or what a function calls (outbound) to map flow.
3. **`get_code_snippet`**: Read the exact source code of a specific class or function instead of reading entire files.
4. **`query_graph`**: Run advanced Cypher queries on the knowledge graph for complex structural analysis.
5. **`get_architecture`**: Retrieve a high-level summary of packages, boundaries, layers, and entry points.

### Fallback to `grep` or `view_file` only when:
- Searching for raw string literals, configuration variables, or CSS properties.
- Working on non-code files (e.g. markdown plans, JSON configs, next configuration).
- The MCP graph returns insufficient results.

---

## 3. Tool Usage Examples

### Listing Projects
```json
// Tool: list_projects
// Args: {}
```

### Retrieving Architecture Overview
```json
// Tool: get_architecture
// Args:
{
  "project": "C-Users-KAVEH-Desktop-Offline-platform-for-converting-and-compressing-audio-and-image-and-video-files"
}
```

### Searching the Graph
```json
// Tool: search_graph
// Args:
{
  "project": "C-Users-KAVEH-Desktop-Offline-platform-for-converting-and-compressing-audio-and-image-and-video-files",
  "name_pattern": ".*useFFmpegContext.*"
}
```

### Tracing a Call Chain
```json
// Tool: trace_path
// Args:
{
  "project": "C-Users-KAVEH-Desktop-Offline-platform-for-converting-and-compressing-audio-and-image-and-video-files",
  "function_name": "buildFallbackFFmpegArgs",
  "direction": "inbound"
}
```

---

## 4. Maintenance and Manual Re-indexing
If files are modified extensively outside the agent environment, re-run the indexer to sync the database:

```powershell
# Run from PowerShell in the project root
codebase-memory-mcp cli index_repository --repo-path "C:/Users/KAVEH/Desktop/Offline-platform-for-converting-and-compressing-audio-and-image-and-video-files"
```
