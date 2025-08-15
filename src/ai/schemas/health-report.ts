/**
 * @fileOverview Schemas for AI-powered health report generation.
 *
 * - GenerateHealthReportInputSchema - The Zod schema for the input.
 * - GenerateHealthReportInput - The TypeScript type for the input.
 * - GenerateHealthReportOutputSchema - The Zod schema for the output.
 * - GenerateHealthReportOutput - The TypeScript type for the output.
 */

import {z} from 'genkit';

export const ConversationTurnSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});
export type ConversationTurn = z.infer<typeof ConversationTurnSchema>;


export const GenerateHealthReportInputSchema = z.object({
  media: z
    .object({
        url: z.string().url(),
        contentType: z.string(),
    })
    .describe(
      "A media file (photo, video, CSV, or PDF) as a data URI including a MIME type and Base64 encoding. Format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  farmerId: z.string().describe('The ID of the farmer uploading the media.'),
  animalName: z.string().describe("The name or ID of the animal or crop."),
  animalSpecies: z.string().describe('The species of the animal (e.g., cow, sheep) or type of crop.'),
  location: z.string().optional().describe('The geographical location to provide climate context.'),
  description: z.string().optional().describe("A text description of the animal's condition or behavior."),
  audioDataUri: z.string().optional().describe("A voice memo with additional details, as a data URI."),
  conversationHistory: z.array(ConversationTurnSchema).optional().describe("History of the conversation so far."),
});
export type GenerateHealthReportInput = z.infer<typeof GenerateHealthReportInputSchema>;

export const GenerateHealthReportOutputSchema = z.object({
  animalId: z.string().describe('A unique ID assigned to the animal/crop.'),
  healthStatus: z.enum(['Léger', 'Modéré', 'Critique']).describe('Overall health status (severity level).'),
  report: z.string().describe('A detailed health report for the animal, or the answer to a follow-up question.'),
  summary: z.string().describe("A clear summary of the analysis."),
  detectedRisks: z.array(z.string()).describe("A list of detected risks, diseases, or deficiencies."),
  recommendations: z.string().describe("Specific recommendations for action, including treatment, dosage, and application period if applicable."),
  urgency: z.enum(['Non urgente', 'Recommandée', 'Urgente']).describe("Urgency level for professional intervention."),
  insuranceTriggered: z.boolean().describe('Whether an insurance claim was automatically triggered.'),
});
export type GenerateHealthReportOutput = z.infer<typeof GenerateHealthReportOutputSchema>;

    