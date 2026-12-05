// tailwindcss/index.css (theme, preflight, utilities) as a string, for compiling lesson pages in the browser.
import base from "tailwindcss/index.css"; // a string: see the rule in next.config.ts

export default base as unknown as string;
