import { z } from "zod";

export const PreInterviewBody = z.object({
    github: z.string(),
    linkedinUrl: z.string().optional(),
})