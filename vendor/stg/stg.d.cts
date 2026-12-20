import MarkdownIt = require('markdown-it');
import { ROUND_PATTERN, QUESTION_PATTERN, MENTOR_HEADING, TAIL_PATTERN, roundKey, roundLabel } from './learning-core.cjs';
import type { Question, Worksheet } from './learning-core.cjs';
export { ROUND_PATTERN, QUESTION_PATTERN, MENTOR_HEADING, TAIL_PATTERN, roundKey, roundLabel };
type Token = MarkdownIt.Token;
export declare function tokenize(source: string): Token[];
export declare function parseQuestions(source: string, tokens?: Token[]): Worksheet;
export declare function appendQuestionAttempts(source: string, attempts: ReadonlyMap<Question, string>, date?: Date): string;
export declare function appendAnswers(source: string, answers: Record<string, string>, date?: Date): string;
