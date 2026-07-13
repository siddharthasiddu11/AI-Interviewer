import WebSocket from "ws";
import { prisma } from "./db";

export async function initSideband(callId: string, interviewId: string) {

    // Connect to a WebSocket for the in-progress call
    const url = "wss://api.openai.com/v1/realtime?call_id=" + callId;
    const ws = new WebSocket(url, {
        headers: {
            Authorization: "Bearer " + process.env.OPENAI_API_KEY,
        },
    })

    const interview = await prisma.interview.findFirst({
        where: {
            id: interviewId
        }
    })

    ws.on("open", function open() {
        console.log("Connected to server.");

        // Send client events over the WebSocket once connected
        ws.send(
            JSON.stringify({
                type: "session.update",
                session: {
                    type: "realtime",
                    instructions: `You are supposed to interview this user on their computer science intellect. Ask around 2-3 questions based
                        on their experience. Please ask questions one after another. Please use english only during the interview.
                        Here is everything about the users github, will give you a rough idea about what the user does - 
                        ## Github metadata
                        ${interview?.githubMetaData}`,
                },
            })
        );
    });

    // Listen for and parse server events
    ws.on("message", async function incoming(message) {
        const parsedMessage = JSON.parse(message.toString());
        if (parsedMessage.type == "response.done") {
            let contents: { type: string, transcript: string }[] = [];

            parsedMessage.response.output.map((x: any) => contents = [...contents, ...x.content]);
            const assistantMessage = contents.filter(x => x.type === "output_audio").map(x => x.transcript).join(" ");
            await prisma.messages.create({
                data: {
                    interviewId,
                    type: "Assistant",
                    message: assistantMessage
                }
            })
        }
    });
}