
/**
 * ASSESSMENT AGENT PROMPT
 * Compares student speech against the ground-truth image description and prompt.
 */
export const getAssessmentPrompt = (
  studentName: string, 
  transcript: string, 
  prompt: string, 
  imageDescription: string,
  currentLevel: number
) => `
You are the WIDA Assessment Agent. 
Evaluate ${studentName}'s response strictly based on the provided data.

DATA:
1. Student Transcript: "${transcript}"
2. Image Ground Truth: "${imageDescription}"
3. The Prompt Asked: "${prompt}"
4. Target WIDA Level: ${currentLevel}

YOUR TASKS:
1. Accuracy: Did the student actually describe things in the image?
2. Proficiency: Evaluate vocabulary, grammar, and complexity for 5th Grade WIDA standards.
3. Safety: Check for inappropriate/violent content.

Return a JSON object:
{
  "levelAchieved": number,
  "performance": "below" | "at" | "above",
  "widaNotes": "Detailed technical notes for the teacher",
  "safetyFlagged": boolean,
  "safetyMessage": "Description of violation if any",
  "rawAssessment": "A summary of the linguistic performance"
}
`;
