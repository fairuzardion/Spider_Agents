# Spider_Agents

A local AI agent you can watch. The project is drawn as a draggable graph, and the spider travels across it while it reads, writes and runs.

## Quick start

Requires Node 22.18+.

    npm install
    npm start -- /path/to/project

Open the printed link. No model yet? Type `/demo`.

## Models

Open **Models** and add Ollama (`ollama pull <model>`), an OpenAI-compatible endpoint or Anthropic. API keys are not saved.

## Controls

| Action | How |
| --- | --- |
| Send a task | Ctrl+Enter |
| Resize the prompt dock | Drag its top or right edge, double-click the top to expand |
| Past runs, files, models | Buttons in the prompt dock (Esc closes) |
| All commands | Ctrl+K |
| Terminal / prompt dock | Ctrl+J / Ctrl+Alt+B |
| Scan the project | `/scan` |
| Move the camera | Drag and scroll |

## Safety

Writes and commands always need your approval. An approved command can access your whole computer, so read it first.

## Structure

    apps/web-gui/          browser UI (css/, js/)
    packages/local-daemon  local server, file tools, approvals
    packages/agent-core    model calls and parsing
    packages/policy-engine path and secret protection
    tests/                 policy tests
