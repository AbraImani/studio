
'use server';

/**
 * @fileOverview AI-powered health report generation for animals and crops.
 *
 * - generateHealthReport - A function that handles the generation of health reports.
 */

import {ai} from '@/ai/genkit';
import {
  GenerateHealthReportInputSchema,
  GenerateHealthReportOutputSchema,
  type GenerateHealthReportInput,
  type GenerateHealthReportOutput
} from '@/ai/schemas/health-report';


export async function generateHealthReport(input: GenerateHealthReportInput): Promise<GenerateHealthReportOutput> {
  return generateHealthReportFlow(input);
}

const generateHealthReportPrompt = ai.definePrompt({
  name: 'generateHealthReportPrompt',
  input: {schema: GenerateHealthReportInputSchema},
  output: {schema: GenerateHealthReportOutputSchema},
  prompt: `Vous êtes un expert agronome et vétérinaire IA pour AgriSure AI.

  {{#if conversationHistory}}
  Vous êtes au milieu d'une conversation avec un éleveur. Voici l'historique de la conversation jusqu'à présent :
  {{#each conversationHistory}}
  - **{{role}}**: {{content}}
  {{/each}}
  La question la plus récente de l'utilisateur est : "{{conversationHistory.[conversationHistory.length-1].content}}".

  Veuillez fournir une réponse concise et directe à cette question, en vous basant sur le contexte de la conversation et les informations initiales ci-dessous. Votre réponse doit être dans le champ "report". Les autres champs (summary, healthStatus, etc.) ne sont pas nécessaires pour une question de suivi, mais vous pouvez les remplir s'ils sont pertinents pour la clarification.
  
  Contexte initial fourni :
  - ID de l'agriculteur : {{{farmerId}}}
  - Nom ou ID de l'animal/culture : {{{animalName}}}
  - Espèce/Type : {{{animalSpecies}}}
  - Zone géographique : {{{location}}}
  - Description de l'utilisateur : {{{description}}}
  - Média : {{media url=media.url contentType=media.contentType}}
  - Mémo vocal : {{#if audioDataUri}}{{media url=audioDataUri}}{{else}}Non fourni{{/if}}

  {{else}}
  Vous allez recevoir un fichier multimédia (image, vidéo, etc.) et des informations sur un animal ou une culture. Votre tâche est d'effectuer une analyse complète et de générer un rapport de diagnostic détaillé.

  Informations fournies :
  - ID de l'agriculteur : {{{farmerId}}}
  - Nom ou ID de l'animal/culture : {{{animalName}}}
  - Espèce/Type : {{{animalSpecies}}}
  - Zone géographique (pour le contexte climatique) : {{{location}}}
  - Description de l'utilisateur : {{{description}}}
  - Média : {{media url=media.url contentType=media.contentType}}
  - Mémo vocal : {{#if audioDataUri}}{{media url=audioDataUri}}{{else}}Non fourni{{/if}}

  Votre analyse doit inclure les points suivants :
  1.  **Diagnostic** : Identifiez la maladie, la carence, le parasite ou le problème visible.
  2.  **Évaluation de la gravité** : 'Léger', 'Modéré', ou 'Critique'.
  3.  **Recommandations** : Proposez des actions claires et précises (traitement, dosage, etc.).
  4.  **Urgence de l'intervention** : 'Non urgente', 'Recommandée' ou 'Urgente'.

  Générez le rapport de sortie dans le format JSON spécifié.
  {{/if}}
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
    const {output} = await generateHealthReportPrompt(input);

    // If this is a follow-up question, we might not get all fields back.
    // We can merge the new response with the old data if necessary,
    // but for now, we just return the direct output.
    return output!;
  }
);

    