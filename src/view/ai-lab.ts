import React from "react";
import { createRoot } from "react-dom/client";
import { CaseLab } from "./CaseLab";

createRoot(document.getElementById("lab-root")!).render(React.createElement(CaseLab));
