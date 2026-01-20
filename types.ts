
/**
 * AGENT PROMPT: DATA ARCHITECT
 * Role: Define the structural foundation of the WIDA assessment app.
 */

export enum ELDLevel {
  LEVEL_1 = 1,
  LEVEL_2 = 2,
  LEVEL_3 = 3,
  LEVEL_4 = 4,
  LEVEL_5 = 5
}

export interface RoundResult {
  round: number;
  prompt: string;
  transcript: string;
  imageUrl?: string;
  evaluation: {
    levelAchieved: ELDLevel;
    performance: 'below' | 'at' | 'above';
    feedback: string;
    widaNotes: string;
    safetyFlagged: boolean;
    safetyMessage?: string;
  };
}

export interface AssessmentState {
  studentName: string;
  initialLevel: ELDLevel;
  currentRound: number;
  rounds: RoundResult[];
  status: 'setup' | 'active' | 'feedback' | 'finished';
}

export const WIDA_LEVEL_NAMES = {
  1: "Entering",
  2: "Emerging",
  3: "Developing",
  4: "Expanding",
  5: "Bridging"
};

export const WIDA_DESCRIPTORS = {
  1: "Level 1: Entering - I am just starting English and know a few words and phrases.",
  2: "Level 2: Emerging - I can use simple English to talk and write about everyday things.",
  3: "Level 3: Developing - I can talk, read, and write about class topics in simple paragraphs.",
  4: "Level 4: Expanding - I can explain my ideas in longer sentences and paragraphs with some new words.",
  5: "Level 5: Bridging - I use English almost like a native English speaker to understand and explain complex ideas."
};
