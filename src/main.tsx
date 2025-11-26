import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { TooltipProvider } from "@radix-ui/react-tooltip";
import { Toaster } from "sonner";

import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <TooltipProvider delayDuration={0}>
      <App />
      <Toaster />
    </TooltipProvider>
  </BrowserRouter>,
);
