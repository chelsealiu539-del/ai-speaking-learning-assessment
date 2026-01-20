
/**
 * TASK GENERATION PROMPT
 * Prompts the model to create a "Describe what you see" task based on the image provided.
 */
export const getTaskGenerationPrompt = (studentName: string, currentLevel: number) => `
Look at this image. Create a friendly 5th-grade "describe what you see" question for ${studentName} who is at WIDA Level ${currentLevel}.

Rules:
1. The question must be about describing specific things in this picture.
2. The complexity of the question should match WIDA Level ${currentLevel}.
3. Encourage the student to tell a story or describe details.
4. Return ONLY the question text.
`;

/**
 * FOLLOW-UP TASK PROMPT
 * Re-uses the same image context for rounds 2 and 3.
 */
export const getFollowUpTaskPrompt = (studentName: string, currentLevel: number, prevPrompt: string, feedback: string) => `
We are still looking at the SAME image. ${studentName} (Level ${currentLevel}) just answered: "${prevPrompt}".
The feedback they got was: "${feedback}".

Ask a follow-up question that stays on the same topic but encourages them to describe a different part of the picture or use the skill mentioned in the feedback.
Return ONLY the question text.
`;
