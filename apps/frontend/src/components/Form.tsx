import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { toast } from "sonner"
import { BACKEND_URL } from "../lib/config";
import axios from "axios";
import { useNavigate } from "react-router";
import { ArrowRight, Loader2 } from "lucide-react";

export function Form() {
    const [githubUrl, setGithubUrl] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    async function onSubmit() {
        if (!githubUrl) {
            toast("Please fill in all fields");
            return;
        }
        try {
            const response = await axios.post(`${BACKEND_URL}/api/v1/pre-interview`, {
                githubUrl,
            });
            setLoading(true)
            navigate(`/interview/${response.data.id}`)
            toast("Interview created successfully");
        } catch (error) {
            toast("Error creating interview");
        }
    }
    return (
        <div className="h-screen w-screen flex items-center justify-center">
            <div className="flex flex-col items-center justify-center">
                <h1 className="bg-gradient-to-b from-foreground to-foreground/60 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl">
                    AI Interview Kickstart
                </h1>
                <div className="p-4">
                    <Input type="text" placeholder="Github Url" onChange={e => setGithubUrl(e.target.value)} />
                </div>
                {/* <div className="p-4">
       <Input type="file" accept=".pdf, .docx, .doc"/>
      </div> */}
                <div className="p-4 flex justify-center">
                    <Button disabled={loading} onClick={onSubmit}>  {loading ? (
                        <>
                            <Loader2 className="size-4 animate-spin" />
                            Starting
                        </>
                    ) : (
                        <>
                            Start interview
                            <ArrowRight className="size-4" />
                        </>
                    )}</Button>
                </div>
            </div>
        </div>
    );
}