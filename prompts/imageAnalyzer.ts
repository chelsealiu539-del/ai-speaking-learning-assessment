
/**
 * IMAGE ANALYZER PROMPT
 * Analyzes the generated image to provide a "ground truth" description for the assessment agent.
 */
export const getImageAnalyzerPrompt = () => `
Please describe this image in extreme detail. 
Focus on:
1. Specific objects and characters present.
2. Actions being performed (verbs).
3. Colors, spatial relationships, and small details.
4. The general setting (is it a park, classroom, or playground?).

This description will be used to verify if a student is accurately describing the image.
`;
