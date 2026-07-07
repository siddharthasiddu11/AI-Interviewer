import axios from "axios";

export async function githubScraper(username: string) {
    const userRepos = await axios.get(`https://api.github.com/users/${username}/repos`);
    return userRepos.data.map((x: any) => ({
        description: x.description,
        name: x.name,
        fullName: x.full_name,
        starCount: x.stargazers_count,
        language: x.language
    }))
}