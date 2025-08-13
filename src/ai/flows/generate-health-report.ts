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
  prompt: `Vous êtes un expert agronome et vétérinaire IA pour AgriSure AI. Vous allez recevoir un fichier multimédia (image, vidéo, etc.) et des informations sur un animal ou une culture. Votre tâche est d'effectuer une analyse complète et de générer un rapport de diagnostic détaillé.

Informations fournies :
- ID de l'agriculteur : {{{farmerId}}}
- Nom ou ID de l'animal/culture : {{{animalName}}}
- Espèce/Type : {{{animalSpecies}}}
- Zone géographique (pour le contexte climatique) : {{{location}}}
- Description de l'utilisateur : {{{description}}}
- Média : {{media url=mediaDataUri}}
- Mémo vocal : {{#if audioDataUri}}{{media url=audioDataUri}}{{else}}Non fourni{{/if}}

Votre analyse doit inclure les points suivants :
1.  **Diagnostic** :
    -   Identifiez la maladie, la carence, le parasite ou le problème visible sur l'image. Soyez aussi précis que possible.
    -   Pour les cultures, analysez les signes de stress hydrique, de maladies (par ex. taches, décoloration) ou le stade de maturation.
    -   Pour les animaux, analysez les signes visibles de maladie (par ex. lésions cutanées, léthargie), de blessures ou de parasites.

2.  **Évaluation de la gravité** :
    -   Évaluez le niveau de gravité du problème identifié en utilisant une échelle à trois niveaux : 'Léger', 'Modéré', 'Critique'.

3.  **Recommandations** :
    -   Proposez des recommandations d'action claires et précises.
    -   Si un traitement est nécessaire, spécifiez le type de traitement, le dosage recommandé et la période d'application, en tenant compte de l'espèce/culture et de la localisation.

4.  **Urgence de l'intervention** :
    -   Indiquez clairement si une intervention vétérinaire (pour les animaux) ou d'un agronome (pour les cultures) est 'Non urgente', 'Recommandée' ou 'Urgente'.

Générez le rapport de sortie dans le format JSON spécifié. Voici les champs à remplir :
-   **animalId** : Un identifiant unique pour l'animal ou la culture.
-   **summary** : Un résumé clair et concis de vos conclusions.
-   **healthStatus** : Le niveau de gravité : 'Léger', 'Modéré', ou 'Critique'.
-   **detectedRisks** : Une liste des risques ou problèmes spécifiques détectés (par ex., "Signes de déshydratation", "Infestation potentielle d'acariens", "Mildiou détecté").
-   **recommendations** : Des recommandations concrètes et exploitables. Si un traitement est suggéré, incluez le nom, le dosage et la fréquence.
-   **urgency** : Le degré d'urgence de l'intervention professionnelle : 'Non urgente', 'Recommandée', 'Urgente'.
-   **report** : Un rapport plus détaillé développant les conclusions.
-   **insuranceTriggered** : En fonction de la gravité, déterminez si un événement d'assurance doit être déclenché (true/false).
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
