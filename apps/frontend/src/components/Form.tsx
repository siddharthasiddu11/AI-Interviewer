import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { toast } from "sonner"
import { BACKEND_URL } from "../lib/config";
import axios from "axios";
import { useNavigate } from "react-router";
import { ArrowRight, Loader2, Mic } from "lucide-react";

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

export function Form() {
    const [github, setGithub] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    async function onSubmit() {
        if (!github) {
            toast("Please fill in all fields");
            return;
        }
        try {
            const response = await axios.post(`${BACKEND_URL}/api/v1/pre-interview`, {
                github: github.trim(),
            });
            setLoading(true)
            navigate(`/interview/${response.data.id}`)
            toast("Interview created successfully");
        } catch (error) {
            toast("Something went wrong starting your interview. Please try again.");
            setLoading(false);
        }
    }
return (
  <main className="flex min-h-screen w-full items-center justify-center">
    <div className="flex w-full max-w-2xl flex-col items-center text-center">
      <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/50 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
        <Mic className="size-3.5 text-primary" />
        Voice-based technical interview
      </span>

      <h1 className="bg-gradient-to-b from-foreground to-foreground/60 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl md:text-5xl">
        AI Interview Kickstart
      </h1>

      <p className="mt-4 max-w-lg text-sm text-muted-foreground ">
        Drop your GitHub profile and start a live, voice-driven interview
        tailored to your work. Get instant feedback when you're done.
      </p>

      <div className="mt-10 w-full">
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card/60 p-3 shadow-sm backdrop-blur sm:flex-row sm:items-center sm:gap-2">
          <div className="hidden pl-2 text-muted-foreground sm:flex">
            <GithubIcon className="size-5" />
          </div>

          <Input
            value={github}
            placeholder="https://github.com/your-username"
            onChange={(e) => setGithub(e.target.value)}
            onKeyDown={(e) =>
              e.key === "Enter" && !loading && onSubmit()
            }
            disabled={loading}
            className="h-11 flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0"
          />

          <Button
            disabled={loading}
            onClick={onSubmit}
            size="lg"
            className="h-11 w-full shrink-0 gap-2 sm:w-auto"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Starting
              </>
            ) : (
              <>
                Start Interview
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </div>

        <p className="mt-3 text-xs text-muted-foreground">
          We'll ask for microphone access once your interview begins.
        </p>
      </div>
    </div>
  </main>
);
}