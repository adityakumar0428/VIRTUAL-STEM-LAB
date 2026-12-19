import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import "./index.css";
import App from "./App.tsx";

import { ThemeProvider } from "./context/ThemeContext";
import { CalculatorProvider } from "./context/CalculatorContext";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <CalculatorProvider>
          <App />
        </CalculatorProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
);