export interface FewShotExample {
  q: string;
  a: string;
}

export interface PromptStyle {
  id: string;
  label: string;
  color: string;
  desc: string;
  role: string;
  fewShot: FewShotExample[];
  instruction: string;
}

export interface PromptPreview {
  system: string;
  user: string;
}

export interface HistoryItem {
  question: string;
  answer: string;
  style: string;
  color: string;
}

export interface AnswerBlock {
  type: 'text' | 'code';
  content: string;
  lang?: string;
}

export interface TextSegment {
  kind: 'plain' | 'bold' | 'code';
  text: string;
}
