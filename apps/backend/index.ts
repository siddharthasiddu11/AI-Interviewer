import express from "express";
import { PreInterviewBody } from "./types";
import axios from "axios";

const app = express();

app.post("/api/v1/pre-interview", async (req, res) => {
    const {success, data, error} = PreInterviewBody.safeParse(req.body);
    if (!success) {
        return res.status(400).json({error: error.message});
    }
    const githubUrl = data.githubUrl.endsWith("/") ? data.githubUrl.slice(0, -1) : data.githubUrl; // github.com/username/ => github.com/username
    const linkedinUrl = data.linkedinUrl.endsWith("/") ? data.linkedinUrl.slice(0, -1) : data.linkedinUrl;
    
    const githubUsername = githubUrl.split("/").pop(); // github.com/username => username
    const linkedinUsername = linkedinUrl.split("/").pop(); 

    const userRepos = await axios.get(`https://api.github.com/users/${githubUsername}/repos`);
    return userRepos.data.map((x: any) => ({
        description: x.description,
        name: x.name,
        fullName: x.full_name,
        starCount: x.stargazers_count,
        language: x.language
    }))
   
    
})

app.listen(3001, () => {
    console.log("Backend is running on port 3001");
})