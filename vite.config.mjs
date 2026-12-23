import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// Keep existing deployment settings, exposing only these public client values.
const publicKeys = [
  "REACT_APP_EMAILJS_SERVICE_ID",
  "REACT_APP_EMAILJS_TEMPLATE_ID",
  "REACT_APP_EMAILJS_PUBLIC_KEY",
  "REACT_APP_CONTACT_API_URL",
  "REACT_APP_MAILCHIMP_URL",
  "REACT_APP_MAILCHIMP_U",
  "REACT_APP_MAILCHIMP_ID",
];

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "REACT_APP_");
  return {
    plugins: [react()],
    envPrefix: [],
    define: Object.fromEntries(
      publicKeys.map((key) => [
        `import.meta.env.${key}`,
        JSON.stringify(env[key]) ?? "undefined",
      ]),
    ),
    build: { outDir: "build" },
    test: {
      include: ["src/**/*.{test,spec}.{js,jsx,ts,tsx}", "src/**/__tests__/**/*.{js,jsx,ts,tsx}"],
      environment: "jsdom",
      globals: true,
      setupFiles: ["./src/setupTests.js"],
    },
  };
});
