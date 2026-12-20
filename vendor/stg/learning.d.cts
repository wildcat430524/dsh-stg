import type MarkdownIt = require('markdown-it');
export interface LearningState {
  profilePath: string | null;
  subject: string | null;
  lesson: string | null;
  round: string | null;
  guidePath: string | null;
  answerPath: string | null;
  status: string | null;
  warnings: string[];
}
export interface LearningWorkspace {
  root: string;
  resolve(file: string): Promise<string>;
  read(file: string): Promise<{ content: string; tokens?: MarkdownIt.Token[] }>;
  tree(): Promise<{ children: readonly unknown[] }>;
}
export function getLearningState(workspace: LearningWorkspace): Promise<LearningState>;
export function describeFile(file: string): { kind: 'guide' | 'answer' | 'route' | 'profile' | 'rules' | 'material' | 'document'; label: string; lesson: string | null; displayName: string };
export function answerPathFor(file: string): string | null;
export function overviewReader<T extends {content: string}>(load: (file: string) => Promise<T>): {
  read(file: string): Promise<T & { tokens: MarkdownIt.Token[] }>;
  select(guide: string | null, answer: string | null): void;
};
