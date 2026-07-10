import { BACKEND_URL } from "@/lib/config";
import { useEffect, useRef } from "react"
import { useParams } from "react-router"
import { DeepgramClient } from "@deepgram/sdk";


const client = new DeepgramClient();

export function Interview() {
    const interviewId = useParams();
    const audioRef = useRef<HTMLAudioElement>(null);
    useEffect(() => {
        (async () => {


            // Create a peer connection
            const pc = new RTCPeerConnection();

            // Set up to play remote audio from the model
            audioRef.current = document.createElement("audio");
            audioRef.current.autoplay = true;
            pc.ontrack = (e) => (audioRef.current!.srcObject = e.streams[0]!);

            // Add local audio track for microphone input in the browser
            const ms = await navigator.mediaDevices.getUserMedia({
                audio: true,
            });
            pc.addTrack(ms.getTracks()[0]!);


            const connection = await client.listen.v1.connect({
                Authorization: "fa481c8d6e37cd7dd43d2bc0bc9db96c6ddc7351",
                model: "nova-3",
                language: "en",
                punctuate: "true",
                interim_results: "true",
            });

            connection.on("open", () => console.log("Connection opened"));

            connection.on("message", (data) => {
                if (data.type === "Results") {
                    console.log(data);
                }
            });

            connection.connect();
            await connection.waitForOpen();
            // Send audio data
            connection.socket.send(audioData);

            // Set up data channel for sending and receiving events
            //const dc = pc.createDataChannel("oai-events");

            // Start the session using the Session Description Protocol (SDP)
            // const offer = await pc.createOffer();
            // await pc.setLocalDescription(offer);
            // console.log("hi");
            // const sdpResponse = await fetch(`${BACKEND_URL}/api/v1/session/${interviewId}`, {
            //     method: "POST",
            //     body: offer.sdp,
            //     headers: {
            //         "Content-Type": "application/sdp",
            //     },
            // });
            // console.log("hello");
            // const answer = {
            //     type: "answer" as "answer",
            //     sdp: await sdpResponse.text(),
            // };
            // await pc.setRemoteDescription(answer);
        })()
    }, [interviewId])

    return <div>
        <audio autoPlay ref={audioRef}></audio>
    </div>
}