export interface Question {
  id: number;
  text: string;
  options: {
    id: string;
    text: string;
  }[];
  correctAnswerId: string;
  explanation?: string;
  imageUrl?: string;
}

export interface ExamResult {
  score: number;
  totalQuestions: number;
  passed: boolean;
  timeTaken: number; // in seconds
  answers: Record<number, string>; // questionId -> optionId
}

export enum AppView {
  HOME = 'HOME',
  EXAM = 'EXAM',
  RESULT = 'RESULT',
}
