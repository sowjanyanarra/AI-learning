# Angular Q&A Assistant

A prompt engineering project that demonstrates five core prompting techniques — role prompting, few-shot learning, zero-shot, chain-of-thought, and structured output — applied to Angular interview Q&A. Built with **Angular 17+ (standalone)** and **TypeScript**, powered by the **Claude API**.

---

## What This Project Demonstrates

This app is a hands-on study of how the same question produces radically different answers depending on how the prompt is engineered. Each of the seven prompt styles in the app is a live example of a distinct technique:

| Style | Technique | How the prompt is built |
|---|---|---|
| Tutor | Role + Few-Shot | Friendly persona + 2 beginner Q&A examples |
| Quick Answer | Role + Few-Shot | Senior dev persona + 2 concise Q&A examples |
| Code-Heavy | Role + Few-Shot | Architect persona + 1 code-first example |
| Interview Prep | Role + Few-Shot | Interviewer persona + 1 structured example |
| Zero-Shot | Role only | Expert persona — zero examples injected |
| Chain-of-Thought | Role + CoT few-shot | Forces step-by-step reasoning before answer |
| Structured Output | Role + schema few-shot | Enforces fixed sections: summary → table → code → pitfalls |

---

## Prompt Engineering Concepts Explained

### Role Prompting
Every style assigns the model a persona via the **system prompt**. The same Angular question asked to "Ms. Aria, warm tutor" vs "a senior technical interviewer" produces answers with different tone, depth, and vocabulary.

### Few-Shot Learning
Styles like Tutor, Quick Answer, Code-Heavy, and Interview Prep inject **2–3 example Q&A pairs** into the user message before the real question. This shows the model what format, length, and style is expected — without any explicit format instructions.

### Zero-Shot
The Zero-Shot style passes **no examples at all** — only the role and a direct instruction. The model must answer from its training knowledge alone, with no demonstrations to pattern-match against. Useful for comparing baseline model behaviour against few-shot.

### Chain-of-Thought (CoT)
The CoT style provides a few-shot example where the answer **shows its reasoning** (Step 1 → Step 2 → ... → Final answer). This prompts the model to surface its internal reasoning chain, often producing more accurate and explainable answers on complex topics.

### Structured Output
The Structured style enforces a **fixed response schema** via the few-shot example and explicit instruction:
1. Summary (one sentence)
2. Concept table (markdown)
3. Code example
4. Common pitfalls
5. Related concepts

---

## Project Structure

```
angular-qa-assistant/
├── src/
│   ├── app/
│   │   ├── models/
│   │   │   └── types.ts              # TypeScript interfaces for all data shapes
│   │   ├── data/
│   │   │   ├── styles.ts             # 7 prompt styles (roles, few-shot, instructions)
│   │   │   └── questions.ts          # 10 preset Angular questions
│   │   ├── services/
│   │   │   └── claude-api.service.ts # HttpClient wrapper for Claude API calls
│   │   ├── app.component.ts          # Main component — all state and logic
│   │   ├── app.component.html        # Angular template (ngFor, ngIf, ngModel)
│   │   ├── app.component.css         # Dark-theme component styles
│   │   └── app.config.ts             # provideHttpClient() wired here
│   ├── environments/
│   │   └── environment.ts            # API key goes here
│   ├── index.html                    # Google Fonts loaded here
│   ├── main.ts                       # Bootstraps the standalone AppComponent
│   └── styles.css                    # Global reset and body styles
├── angular.json
├── package.json
└── tsconfig.json
```

---

## Key Files

### `src/app/models/types.ts`
All TypeScript interfaces used across the project:
- `PromptStyle` — shape of each style entry (id, label, color, role, fewShot, instruction)
- `FewShotExample` — a single `{ q, a }` pair
- `PromptPreview` — the `{ system, user }` payload sent to the API
- `HistoryItem` — a saved question/answer with style metadata
- `AnswerBlock` — parsed response block (`text` or `code`)
- `TextSegment` — inline markdown segment (`plain`, `bold`, `code`)

### `src/app/data/styles.ts`
The core of the prompt engineering work. Each entry defines:
```typescript
{
  id: 'cot',
  label: '🔗 Chain-of-Thought',
  color: '#a78bfa',
  desc: 'Show reasoning step by step',
  role: `...system prompt that defines the AI persona...`,
  fewShot: [{ q: '...', a: '...' }],  // empty array = zero-shot
  instruction: '...appended to user message to shape output...'
}
```

### `src/app/services/claude-api.service.ts`
Angular injectable service that wraps the Anthropic REST API. Uses `HttpClient` and `Observable`. The prompt is assembled in `AppComponent.buildPrompt()` and passed here.

### `src/app/app.component.ts`
Contains all application state and logic:
- `buildPrompt()` — assembles the system prompt + few-shot block + instruction into the API payload
- `parseAnswer()` — splits raw markdown text into `AnswerBlock[]` (text vs code blocks)
- `parseInlineMarkdown()` — further splits text lines into `TextSegment[]` (bold, inline-code, plain)
- `askQuestion()` / `askPreset()` / `reask()` — API call lifecycle with loading and error state

---

## How the Prompt Is Built

For every question, `buildPrompt()` constructs this payload:

**System message** (sets the role/persona):
```
You are Ms. Aria, a warm and patient Angular instructor...
```

**User message** (few-shot + question + instruction):
```
Here are some example Q&A pairs that show the style and format I expect:

Example 1:
Q: What is a component in Angular?
A: Great question! Think of a component like a LEGO brick...

Example 2:
Q: What is data binding?
A: Imagine a live Google Doc...

---
Now answer this question in the same style:

Q: What are Angular pipes?

Instruction: Explain in a beginner-friendly, step-by-step manner...
```

For **Zero-Shot**, the few-shot block is empty — the user message jumps straight to the question and instruction.

For **Chain-of-Thought**, the few-shot example answer itself contains `Step 1 → Step 2 → Final answer` structure, teaching the model to reason out loud.

For **Structured Output**, the instruction explicitly lists the required sections, and the few-shot answer demonstrates the exact schema.

---

## Getting Started

### Prerequisites
- Node.js 18+
- Angular CLI (`npm install -g @angular/cli`)
- Anthropic API key

### Installation

```bash
cd angular-qa-assistant
npm install
```

### Add Your API Key

Open `src/environments/environment.ts` and replace the placeholder:

```typescript
export const environment = {
  production: false,
  anthropicApiKey: 'sk-ant-your-key-here',
};
```

### Run

```bash
ng serve
```

Open `http://localhost:4200` in your browser.

---

## Using the App

1. **Choose a prompt style** from the grid — each button is a different prompting technique
2. **Click a preset question** or type your own in the input box
3. **Press Enter or click Ask** — the answer appears styled with the active technique's colour
4. **Click "View Prompt"** on any answer to open the Prompt Inspector and see the exact system prompt and user message sent to Claude
5. **Recent Questions** at the bottom lets you re-run any previous question with the current active style

