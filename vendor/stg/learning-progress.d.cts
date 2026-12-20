import { type LearningWorkspace, type LearningState } from './learning.cjs';
interface Options {
    learning?: LearningState;
    guidePath?: string | null;
    answerPath?: string | null;
    routePath?: string | null;
}
export declare function getLearningProgress(workspace: LearningWorkspace, options?: Options): Promise<{
    chapter: string;
    overall: string;
}>;
export {};
