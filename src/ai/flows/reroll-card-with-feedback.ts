'use server';
/**
 * @fileOverview This file contains a Genkit flow for re-rolling a company card based on user feedback.
 *
 * - rerollCardWithFeedback - A function that handles the re-rolling of a company card based on feedback.
 * - RerollCardWithFeedbackInput - The input type for the rerollCardWithFeedback function.
 * - RerollCardWithFeedbackOutput - The return type for the rerollCardWithFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RerollCardWithFeedbackInputSchema = z.object({
  feedback: z
    .string()
    .describe('The feedback from the user on why they did not like the previous card.'),
  previousCard: z.string().describe('The previously displayed company card details.'),
  availableCards: z.string().array().describe('Array of available company cards to select from'),
});
export type RerollCardWithFeedbackInput = z.infer<
  typeof RerollCardWithFeedbackInputSchema
>;

const RerollCardWithFeedbackOutputSchema = z.object({
  newCard: z.string().describe('The new company card selected based on the feedback.'),
});
export type RerollCardWithFeedbackOutput = z.infer<
  typeof RerollCardWithFeedbackOutputSchema
>;

export async function rerollCardWithFeedback(
  input: RerollCardWithFeedbackInput
): Promise<RerollCardWithFeedbackOutput> {
  return rerollCardWithFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'rerollCardWithFeedbackPrompt',
  input: {
    schema: RerollCardWithFeedbackInputSchema,
  },
  output: {
    schema: RerollCardWithFeedbackOutputSchema,
  },
  prompt: `You are an expert business card selector. A user did not like the previous card, and you will select another card from the list of available cards based on the user's feedback.

User Feedback: {{{feedback}}}
Previous Card: {{{previousCard}}}
Available Cards: {{{availableCards}}}

Select a new card that addresses the user's feedback. The new card must be from the list of available cards. Just provide the card itself, no other information, explanation, or embellishment. If the feedback is generic, just pick a different card.`,
});

const rerollCardWithFeedbackFlow = ai.defineFlow(
  {
    name: 'rerollCardWithFeedbackFlow',
    inputSchema: RerollCardWithFeedbackInputSchema,
    outputSchema: RerollCardWithFeedbackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return {
      newCard: output!.newCard,
    };
  }
);
