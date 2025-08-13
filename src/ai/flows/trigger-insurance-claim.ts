'use server';

/**
 * @fileOverview A flow that analyzes animal health data and triggers an insurance claim if certain conditions are met.
 *
 * - triggerInsuranceClaim - A function that handles the animal health data analysis and insurance claim triggering process.
 * - TriggerInsuranceClaimInput - The input type for the triggerInsuranceClaim function.
 * - TriggerInsuranceClaimOutput - The return type for the triggerInsuranceClaim function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TriggerInsuranceClaimInputSchema = z.object({
  healthReport: z
    .string()
    .describe('A detailed health report of the animal, including diagnosis, observations, and any relevant measurements.'),
  animalId: z.string().describe('The unique identifier of the animal.'),
  farmerId: z.string().describe('The unique identifier of the farmer.'),
});
export type TriggerInsuranceClaimInput = z.infer<typeof TriggerInsuranceClaimInputSchema>;

const TriggerInsuranceClaimOutputSchema = z.object({
  claimTriggered: z
    .boolean()
    .describe('Whether an insurance claim was triggered based on the health report.'),
  claimDetails: z
    .string()
    .optional()
    .describe('Details about the triggered claim, including the reason and potential payout.'),
  alertMessage: z
    .string()
    .optional()
    .describe('A message to be sent to the farmer regarding the claim status.'),
});
export type TriggerInsuranceClaimOutput = z.infer<typeof TriggerInsuranceClaimOutputSchema>;

export async function triggerInsuranceClaim(input: TriggerInsuranceClaimInput): Promise<TriggerInsuranceClaimOutput> {
  return triggerInsuranceClaimFlow(input);
}

const prompt = ai.definePrompt({
  name: 'triggerInsuranceClaimPrompt',
  input: {schema: TriggerInsuranceClaimInputSchema},
  output: {schema: TriggerInsuranceClaimOutputSchema},
  prompt: `You are an AI system designed to analyze animal health data and automatically trigger insurance claims.

  Analyze the following health report for animal ID {{{animalId}}} and farmer ID {{{farmerId}}} and determine if an insurance claim should be triggered based on predefined health conditions.

  Health Report:
  {{healthReport}}

  Consider the severity of the conditions, potential impact on the animal's health and productivity, and any predefined insurance rules or policies.

  Based on your analysis, determine whether a claim should be triggered and provide relevant details.

  If a claim is triggered, set claimTriggered to true, provide details about the claim in claimDetails, and craft an appropriate alert message for the farmer in alertMessage.
  If a claim is not triggered, set claimTriggered to false and explain why.

  Respond in a JSON format.
  `,
});

const triggerInsuranceClaimFlow = ai.defineFlow(
  {
    name: 'triggerInsuranceClaimFlow',
    inputSchema: TriggerInsuranceClaimInputSchema,
    outputSchema: TriggerInsuranceClaimOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
