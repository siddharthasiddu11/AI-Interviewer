import { BACKEND_URL } from '@/lib/config';
import axios from 'axios';
import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router';

interface Result {
transcript: { type: "Assistant" | "User", content: string, createdAt: Date }[],
score: number,
feedback: string,
status: "Done" | "InProgess" | "Pre"
}

const Result = () => {
    const { interviewId } = useParams();
    const [result, setResult] = useState<Result > ({
        transcript: [],
        score: 0,
        feedback: "",
        status: "Pre"
    })
    
    useEffect(() => { 
      axios.get(`${BACKEND_URL}/api/v1/result/${interviewId}`).then((res) => {
        setResult(res.data);
      });
      let interval = setInterval(() => {
        axios.get(`${BACKEND_URL}/api/v1/result/${interviewId}`).then((res) => {
          setResult(res.data);
          if(res.data.status == "Done") {
            clearInterval(interval);
          }
        });
      }, 5000); 
      return () => clearInterval(interval); 
    }, [interviewId]);

  return <div>
    Score - {result.score}
    Feedback - {result.feedback}

    Transcript - { result.transcript.map((t, i) => (
      <div key={i}>
        {t.type} - {t.content}
      </div>
    ))}
  </div>
}

export default Result