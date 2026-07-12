import { Form } from "./components/Form";
import { Interview } from "./components/Interview"
import "./index.css";
import "../styles/globals.css";
import { Toaster } from "sonner";
import { BrowserRouter, Routes,  Route } from "react-router";
import Result from "./components/Result";
export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Form/>}/>
        <Route path="/interview/:interviewId" element={<Interview/>}/>
        <Route path="/result/:interviewId" element={<Result/>}/>
      </Routes>
      <Toaster position="top-right" />
    </BrowserRouter>
  );
}

export default App;
