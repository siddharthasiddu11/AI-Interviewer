import express from "express";
import { PreInterviewBody } from "./types";
import axios from "axios";
import { githubScraper } from "./scrapers/github";
import { prisma } from "./db"
import cors from "cors"
import { initSideband } from "./sideband";
import { calculateResult } from "./result";
const evaluatingLock = new Set<string>();


const app = express();
app.use(express.json());
app.use(cors());
// Parse raw SDP payloads posted from the browser
app.use(express.text({ type: ["application/sdp", "text/plain"] }));

app.post("/api/v1/pre-interview", async (req, res) => {
    const { success, data, error } = PreInterviewBody.safeParse(req.body);
    if (!success) {
        return res.status(400).json({ error: error.message });
    }
    const githubUrl = data.github.endsWith("/") ? data.github.slice(0, -1) : data.github; // github.com/username/ => github.com/username

    const githubUsername = githubUrl.split("/").pop(); // github.com/username => username
    if (!githubUsername) {
        return res.status(400).json({ error: "Invalid GitHub URL" });
    }


    const githubData = await githubScraper(githubUsername);
    const interview = await prisma.interview.create({
        data: {
            githubMetaData: JSON.stringify(githubData),
            status: "Pre"
        }
    })
    res.json({ id: interview.id })
})

app.post("/api/v1/session/:interviewId", async (req, res) => {
    const sessionConfig = JSON.stringify({
        type: "realtime",
        model: "gpt-realtime-2.1-mini",
        audio: { output: { voice: "marin" } },
    });
    const fd = new FormData();
    fd.set("sdp", req.body);
    fd.set("session", sessionConfig);

    try {
        const sdpResponse = await fetch("https://api.openai.com/v1/realtime/calls", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
                "OpenAI-Safety-Identifier": "hashed-user-id",
            },
            body: fd,
        });

        // Location: /v1/realtime/calls/rtc_123456
        const location = sdpResponse.headers.get("Location");
        const callId = location?.split("/").pop()!;
        console.log(callId);

        // Send back the SDP we received from the OpenAI REST API
        const sdp = await sdpResponse.text();
        res.send(sdp);
        initSideband(callId, req.params.interviewId)
    } catch (error) {
        console.error("Token generation error:", error);
        res.status(500).json({ error: "Failed to generate token" });
    }
})

app.post("/api/v1/session/user/response/:interviewId", async (req, res) => {
    const { message } = req.body;
    await prisma.messages.create({
        data: {
            interviewId: req.params.interviewId!,
            type: "User",
            message: message
        }
    });

    res.json({ message: "Message saved" });
})

app.get("/api/v1/result/:interviewId", async (req, res) => {
    const interview = await prisma.interview.findFirst({
        where: {
            id: req.params.interviewId
        },
        include: {
            converstions: true
        }
    });
    if (!interview) {
        return res.status(411).json({ error: "Interview not found" });
    }
    if (interview.status == "InProgess") {
        return res.status(411).json({ error: "Interview is in progress" });
    }

    if (interview.status != "Done") {
        if (evaluatingLock.has(req.params.interviewId)) {
            return res.status(202).json({ message: "Result is being generated, please retry shortly." });
        }
        evaluatingLock.add(req.params.interviewId);
        try {
            const result = await calculateResult(interview.converstions)

            await prisma.interview.update({
                where: {
                    id: req.params.interviewId
                },
                data: {
                    status: "Done",
                    feedback: result.feedback,
                    score: result.score
                }
            })

            return res.json({
                score: result.score,
                feedback: result.feedback,
                transcript: interview.converstions.map(c => ({
                    type: c.type,
                    content: c.message,
                    createdAt: c.createdAt
                })),
                status: "Done",
            });
        } catch (error) {
            console.error("Failed to calculate result:", error);
            return res.status(503).json({ error: "Failed to generate result. Please try again shortly." });
        } finally {
            evaluatingLock.delete(req.params.interviewId);
        }
    }

    res.json({
        score: interview.score,
        feedback: interview.feedback,
        transcript: interview.converstions.map(c => ({
            type: c.type,
            content: c.message,
            createdAt: c.createdAt
        })),
        status: interview.status,
    });
});

app.listen(3001, () => {
    console.log("Backend is running on port 3001");
})