import { z } from "zod";
import { GoogleGenAI } from "@google/genai";
import { zodToJsonSchema } from "zod-to-json-schema";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

const outputSchema = z.object({
    feedback: z.string().describe("Feedback for the user"),
    score: z.int().describe("Score out of 10 for their interview"),
});

const RESULT_PROMPT = `
    You are an expert evaluator. Your job is to evaluate the users interview. Give them a score out of 10
    and also let them know any feedback you have about thier interview.

    Please return only a json which looks like this - 
    {
        feedback: string,
        score: number
    }

    DO NOT RETURN ANY OTHER TEXT
    {{USER_TRANSCRIPT}}
`

export async function calculateResult(messages: { type: "Assistant" | "User", message: string, createdAt: Date }[]) {
    const maxRetries = 3;
    for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.0-flash",
                contents: RESULT_PROMPT.replace(`{{USER_TRANSCRIPT}}`, JSON.stringify(messages)),
                config: {
                    responseMimeType: "application/json",
                    responseSchema: zodToJsonSchema(outputSchema as any) as any,
                },
            });
            console.log(response.text!);
            return outputSchema.parse(JSON.parse(response.text!));
        } catch (e: any) {
            const retryable = e?.status === 503 || e?.status === 429;
            if (attempt < maxRetries - 1 && retryable) {
                const wait = e?.status === 429 ? 30 : 2 ** attempt;
                console.log(`Gemini ${e.status}, retrying in ${wait}s...`);
                await new Promise(r => setTimeout(r, wait * 1000));
                continue;
            }
            throw e;
        }
    }
    throw new Error("Gemini API failed after retries");
}