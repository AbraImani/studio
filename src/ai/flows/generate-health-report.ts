'use server';

/**
 * @fileOverview AI-powered health report generation for animals and crops.
 *
 * - generateHealthReport - A function that handles the generation of health reports.
 * - GenerateHealthReportInput - The input type for the generateHealthReport function.
 * - GenerateHealthReportOutput - The return type for the generateHealthReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const GenerateHealthReportInputSchema = z.object({
  mediaDataUri: z
    .string()
    .describe(
      "A media file (photo, video, CSV, or PDF) as a data URI including a MIME type and Base64 encoding. Format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  farmerId: z.string().describe('The ID of the farmer uploading the media.'),
  animalName: z.string().describe("The name or ID of the animal or crop."),
  animalSpecies: z.string().describe('The species of the animal (e.g., cow, sheep) or type of crop.'),
  description: z.string().optional().describe("A text description of the animal's condition or behavior."),
  audioDataUri: z.string().optional().describe("A voice memo with additional details, as a data URI."),
});
export type GenerateHealthReportInput = z.infer<typeof GenerateHealthReportInputSchema>;

export const GenerateHealthReportOutputSchema = z.object({
  animalId: z.string().describe('A unique ID assigned to the animal/crop.'),
  healthStatus: z.string().describe('Overall health status.'),
  potentialIssues: z.array(z.string()).describe('List of potential health issues detected.'),
  report: z.string().describe('A detailed health report for the animal.'),
  summary: z.string().describe("A clear summary of the analysis."),
  detectedRisks: z.array(z.string()).describe("A list of detected risks."),
  recommendations: z.string().describe("Recommendations for action."),
  urgency: z.enum(['green', 'orange', 'red']).describe("Urgency level (green, orange, red)."),
  insuranceTriggered: z.boolean().describe('Whether an insurance claim was automatically triggered.'),
});
export type GenerateHealthReportOutput = z.infer<typeof GenerateHealthReportOutputSchema>;

export async function generateHealthReport(input: GenerateHealthReportInput): Promise<GenerateHealthReportOutput> {
  return generateHealthReportFlow(input);
}

const generateHealthReportPrompt = ai.definePrompt({
  name: 'generateHealthReportPrompt',
  input: {schema: GenerateHealthReportInputSchema},
  output: {schema: GenerateHealthReportOutputSchema},
  prompt: `You are an AI assistant for AgriSure AI, specializing in agricultural analysis. You will receive a media file (image, video, CSV, or PDF), along with details about an animal or crop. Your task is to perform a comprehensive analysis and generate a report.

Analysis Request:
- Farmer ID: {{{farmerId}}}
- Animal/Crop Name or ID: {{{animalName}}}
- Species/Type: {{{animalSpecies}}}
- User's Description: {{{description}}}
- Media: {{media url=mediaDataUri}}
- Audio Memo: {{#if audioDataUri}}{{media url=audioDataUri}}{{else}}Not provided{{/if}}

Perform the following analysis based on the media type:
1.  **For Images/Videos:**
    -   **Animal Health Analysis:** Look for visible signs of disease (e.g., skin lesions, lethargy), injuries, or parasites.
    -   **Crop Status Detection:** Assess for signs of water stress, diseases (e.g., discoloration, spots), or maturation stage.
2.  **For CSV/PDF Documents:**
    -   **Data Extraction:** Extract relevant data, such as from production tracking sheets or medical history documents. Summarize key trends or important points.

Generate an instant report in natural language with the following structure:
-   **animalId:** A unique ID for the animal or crop being analyzed.
-   **summary:** A clear, concise summary of your findings.
-   **healthStatus:** A brief overall health status (e.g., Healthy, Needs Attention, Critical).
-   **detectedRisks:** A list of specific risks or issues detected (e.g., "Signs of dehydration", "Potential mite infestation", "Late blight detected", "Production decrease of 10%").
-   **recommendations:** Concrete, actionable recommendations for the user.
-   **urgency:** An urgency level based on the findings, coded as 'green' (low), 'orange' (medium), or 'red' (high).
-   **report:** A more detailed report expanding on the findings.
-   **potentialIssues:** (Legacy field, can be same as detectedRisks) List of potential health issues detected.
-   **insuranceTriggered:** Based on the severity of the detected risks, determine if an insurance event should be triggered (true/false).
`,
});

const generateHealthReportFlow = ai.defineFlow(
  {
    name: 'generateHealthReportFlow',
    inputSchema: GenerateHealthReportInputSchema,
    outputSchema: GenerateHealthReportOutputSchema,
  },
  async input => {
    // In a real app, you would transcribe the audio here if present.
    // For now, we just pass it to the model.
    const {output} = await generateHealthReportPrompt(input);
    return output!;
  }
);
