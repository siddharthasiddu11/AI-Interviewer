import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { toast } from "sonner"
import { BACKEND_URL } from "../lib/config";
import axios from "axios";

export function Form() {
    const [githubUrl, setGithubUrl] = useState("");
    const [linkedinUrl, setLinkedinUrl] = useState("");

    async function  onSubmit() {
        if (!githubUrl || !linkedinUrl) { 
            toast("Please fill in all fields");
            return;
        }
        try {
            const response = await axios.post(`${BACKEND_URL}/api/v1/pre-interview`, {
                githubUrl,
                linkedinUrl,
            });
            toast("Interview created successfully");
        } catch (error) {
            toast("Error creating interview");
        }
    }
  return (
    <div className="h-screen w-screen flex items-center justify-center">
     <div className="flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold">Ai Interview Kickstart</h2>
      <div className="p-4">
       <Input type="text" placeholder="Github Url" onChange={e => setGithubUrl(e.target.value)}/>
      </div>
      <div className="p-4">
       <Input type="text" placeholder="Linkedin Url" onChange={e => setLinkedinUrl(e.target.value)}/>
      </div>
      <div className="p-4">
       <Input type="file" accept=".pdf, .docx, .doc"/>
      </div>
      <div className="p-4 flex justify-center">
        <Button onClick={onSubmit}>Submit</Button>
      </div>
     </div>
    </div>
  );
}