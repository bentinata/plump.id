import { createRoot } from "react-dom/client";
import faviconSvg from "../FAV SVG-02.svg?raw";
import App from "./App.jsx";
import "./style.css";

const faviconLink = document.createElement("link");
faviconLink.rel = "icon";
faviconLink.type = "image/svg+xml";
document.head.append(faviconLink);
const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
const updateFavicon = () => {
  const color = colorScheme.matches ? "#FFCE07" : "#662D91";
  const svg = faviconSvg.replaceAll("#662D91", color);
  faviconLink.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
};
updateFavicon();
colorScheme.addEventListener("change", updateFavicon);

createRoot(document.getElementById("root")).render(<App />);
