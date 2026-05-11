import { Component, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClaudeApiService } from './services/claude-api.service';
import { STYLES } from './data/styles';
import { PRESET_QUESTIONS } from './data/questions';
import { PromptStyle, PromptPreview, HistoryItem, AnswerBlock, TextSegment } from './models/types';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements AfterViewChecked {
  @ViewChild('answerSection') answerSection!: ElementRef<HTMLDivElement>;

  styles = STYLES;
  presetQuestions = PRESET_QUESTIONS;

  activeStyle: PromptStyle = STYLES[0];
  question = '';
  answer = '';
  loading = false;
  showPrompt = false;
  promptPreview: PromptPreview | null = null;
  history: HistoryItem[] = [];
  error = '';

  private shouldScroll = false;

  constructor(private claudeApi: ClaudeApiService) {}

  ngAfterViewChecked(): void {
    if (this.shouldScroll && this.answerSection?.nativeElement) {
      this.answerSection.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      this.shouldScroll = false;
    }
  }

  selectStyle(style: PromptStyle): void {
    this.activeStyle = style;
    this.answer = '';
    this.promptPreview = null;
    this.showPrompt = false;
  }

  askPreset(q: string): void {
    this.question = q;
    this.askQuestion();
  }

  askQuestion(): void {
    if (!this.question.trim()) return;

    this.loading = true;
    this.answer = '';
    this.error = '';

    const prompt = this.buildPrompt(this.activeStyle, this.question);
    this.promptPreview = prompt;

    this.claudeApi.ask(prompt).subscribe({
      next: (data) => {
        const text = data.content?.map((b) => b.text ?? '').join('') ?? 'No response received.';
        this.answer = text;
        this.history = [
          { question: this.question, answer: text, style: this.activeStyle.label, color: this.activeStyle.color },
          ...this.history.slice(0, 4),
        ];
        this.loading = false;
        this.shouldScroll = true;
      },
      error: () => {
        this.error = 'Failed to fetch answer. Please check your API key in environment.ts and try again.';
        this.loading = false;
      },
    });
  }

  private buildPrompt(style: PromptStyle, q: string): PromptPreview {
    const fewShotBlock = style.fewShot
      .map((ex, i) => `Example ${i + 1}:\nQ: ${ex.q}\nA: ${ex.a}`)
      .join('\n\n');

    return {
      system: style.role,
      user: `Here are some example Q&A pairs that show the style and format I expect:\n\n${fewShotBlock}\n\n---\nNow answer this question in the same style:\n\nQ: ${q}\n\nInstruction: ${style.instruction}`,
    };
  }

  parseAnswer(text: string): AnswerBlock[] {
    const lines = text.split('\n');
    const blocks: AnswerBlock[] = [];
    let inCode = false;
    let codeLines: string[] = [];
    let codeLang = '';

    for (const line of lines) {
      if (line.startsWith('```')) {
        if (inCode) {
          inCode = false;
          blocks.push({ type: 'code', content: codeLines.join('\n'), lang: codeLang });
          codeLines = [];
        } else {
          inCode = true;
          codeLang = line.slice(3);
          codeLines = [];
        }
      } else if (inCode) {
        codeLines.push(line);
      } else {
        blocks.push({ type: 'text', content: line });
      }
    }

    return blocks;
  }

  parseInlineMarkdown(content: string): TextSegment[] {
    const parts = content.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((part) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return { kind: 'bold' as const, text: part.slice(2, -2) };
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return { kind: 'code' as const, text: part.slice(1, -1) };
      }
      return { kind: 'plain' as const, text: part };
    });
  }

  isBullet(content: string): boolean {
    return /^(\d+\.|[-•*])\s/.test(content.trim());
  }

  togglePrompt(): void {
    this.showPrompt = !this.showPrompt;
  }

  reask(item: HistoryItem): void {
    this.question = item.question;
    this.askQuestion();
  }

  get legendItems() {
    return [
      { icon: '①', label: 'Role Prompting', desc: 'Each style assigns a unique AI persona via the system prompt', color: '#00d4aa' },
      { icon: '②', label: 'Few-Shot', desc: '2–3 Q&A examples injected to guide format and depth', color: '#7c6af7' },
      { icon: '③', label: 'Zero-Shot', desc: 'No examples — model answers from role knowledge alone', color: '#38bdf8' },
      { icon: '④', label: 'Chain-of-Thought', desc: 'Prompt forces visible step-by-step reasoning before answer', color: '#a78bfa' },
      { icon: '⑤', label: 'Structured Output', desc: 'Fixed schema enforces consistent, scannable response format', color: '#fb923c' },
    ];
  }
}
