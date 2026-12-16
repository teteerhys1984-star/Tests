import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./katex/katex.css";
import "./fonts.css";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
