import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

if (typeof document !== "undefined") {
  const rootElement = document.documentElement;
  const storedTheme = window.localStorage.getItem("theme");
  const initialTheme = storedTheme === "light" ? "light" : "dark";
  rootElement.classList.remove("light", "dark");
  rootElement.classList.add(initialTheme);
}

createRoot(document.getElementById("root")!).render(<App />);
