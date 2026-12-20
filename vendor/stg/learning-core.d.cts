export type Completion = true | false | null;
export interface Handoff {
    subject: string | null;
    lesson: string | null;
    round: string | null;
    guide: string | null;
    answer: string | null;
    status: string | null;
}
export interface Answer {
    kind: 'empty' | 'legacy' | 'saved';
    value: string;
    start?: number;
    end?: number;
}
export interface Question {
    id: string;
    number: string;
    title: string;
    round: string;
    prompt: string;
    start: number;
    end: number;
    answer: Answer;
    incompleteFence?: boolean;
}
export interface Worksheet {
    questions: Question[];
    current: Question[];
    round: string;
}
export declare const ROUND_PATTERN: RegExp;
export declare const QUESTION_PATTERN: RegExp;
export declare const MENTOR_HEADING: RegExp;
export declare const TAIL_PATTERN: RegExp;
export declare function roundLabel(token: string): string;
export declare function roundToken(value?: string | null): string;
export declare function roundKey(value?: string | null): string;
export declare function roundNumber(value?: string | null): number | null;
export interface LessonRef {
    num: number;
    subject?: string;
}
export declare function lessonRef(value?: string | null): LessonRef | undefined;
export declare function lessonPosition(current: LessonRef, lesson: LessonRef): 'other' | 'earlier' | 'current' | 'later';
export declare function selectionExcerpt(selection: unknown, branch?: boolean): {
    text: string;
    truncated: boolean;
};
export declare function evidenceText(source: string): string;
export declare function handoffSection(visible: string): string | null;
export declare function tableRows(block: string): string[][];
export declare function fieldName(raw: string): string;
export declare function readFields(section: string): Handoff;
export declare function completion(raw?: string | null): Completion;
export declare function countProgress(units: readonly {
    complete: Completion;
}[]): {
    mastered: number;
    unknown: number;
    total: number;
};
export declare function progressRatio(mastered: number, total: number): number;
export declare function changedAnswer(value: string, saved: string): boolean;
