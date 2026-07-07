import { Form } from "./components/Form";
import "./index.css";
import "../styles/globals.css";
import { Toaster } from "sonner";

export function App() {
  return (
    <div >
      <Form />
      <Toaster position="top-right" />
    </div>
  );
}

export default App;
