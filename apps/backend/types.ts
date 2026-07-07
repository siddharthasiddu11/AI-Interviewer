import { z } from "zod";

export const PreInterviewBody = z.object({
    githubUrl: z.string(),
    linkedinUrl: z.string().optional(),
})