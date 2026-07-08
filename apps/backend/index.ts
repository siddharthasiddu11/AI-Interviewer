import express from "express";
import { PreInterviewBody } from "./types";
import axios from "axios";
import { githubScraper } from "./scrapers/github";
import {prisma} from "./db"
import cors from "cors"


const app = express();
app.use(express.json());
app.use(cors())

app.post("/api/v1/pre-interview", async (req, res) => {
    const {success, data, error} = PreInterviewBody.safeParse(req.body);
    if (!success) {
        return res.status(400).json({error: error.message});
    }
    const githubUrl = data.githubUrl.endsWith("/") ? data.githubUrl.slice(0, -1) : data.githubUrl; // github.com/username/ => github.com/username
    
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
    res.json({id: interview.id})
})

app.listen(3001, () => {
    console.log("Backend is running on port 3001");
})