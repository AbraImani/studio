// Implemented generateHealthReport flow, input and output schemas for generating animal health reports from image/video uploads.

'use server';

/**
 * @fileOverview AI-powered health report generation for animals.
 *
 * - generateHealthReport - A function that handles the generation of health reports for animals.
 * - GenerateHealthReportInput - The input type for the generateHealthReport function.
 * - GenerateHealthReportOutput - The return type for the generateHealthReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateHealthReportInputSchema = z.object({
  mediaDataUri: z
    .string()
    .describe(
      "A photo or video of an animal, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  farmerId: z.string().describe('The ID of the farmer uploading the media.'),
  animalSpecies: z.string().describe('The species of the animal (e.g., cow, sheep, goat).'),
});
export type GenerateHealthReportInput = z.infer<typeof GenerateHealthReportInputSchema>;

const GenerateHealthReportOutputSchema = z.object({
  animalId: z.string().describe('A unique ID assigned to the animal.'),
  healthStatus: z.string().describe('Overall health status of the animal.'),
  potentialIssues: z.array(z.string()).describe('List of potential health issues detected.'),
  report: z.string().describe('A detailed health report for the animal.'),
  insuranceTriggered: z.boolean().describe('Whether or not an insurance claim was automatically triggered'),
});
export type GenerateHealthReportOutput = z.infer<typeof GenerateHealthReportOutputSchema>;

export async function generateHealthReport(input: GenerateHealthReportInput): Promise<GenerateHealthReportOutput> {
  return generateHealthReportFlow(input);
}

const generateHealthReportPrompt = ai.definePrompt({
  name: 'generateHealthReportPrompt',
  input: {schema: GenerateHealthReportInputSchema},
  output: {schema: GenerateHealthReportOutputSchema},
  prompt: `You are an AI assistant specializing in animal health analysis. You will receive media (photo or video) of an animal along with the farmer's ID and animal species. Your task is to analyze the media, identify potential health issues, generate a clear and concise health report, and assign a unique ID to the animal, determine whether an insurance claim should be triggered.

Farmer ID: {{{farmerId}}}
Animal Species: {{{animalSpecies}}}
Media: {{media url=mediaDataUri}}

Analyze the media and provide the following information:
- animalId: A unique ID for the animal.
- healthStatus: Overall health status of the animal (e.g., healthy, mild issues, serious issues).
- potentialIssues: A list of potential health issues detected (e.g., injury, parasite infection, malnutrition).
- report: A detailed health report summarizing your findings.
- insuranceTriggered: based on the potential issues, indicate with true or false if an insurance claim should be triggered.

Ensure the report is easy to understand for farmers with limited technical knowledge.
`,
});

const generateHealthReportFlow = ai.defineFlow(
  {
    name: 'generateHealthReportFlow',
    inputSchema: GenerateHealthReportInputSchema,
    outputSchema: GenerateHealthReportOutputSchema,
  },
  async input => {
    const {output} = await generateHealthReportPrompt(input);
    return output!;
  }
);
