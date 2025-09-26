import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { fileURLToPath, URL } from "node:url";

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        react({
            jsxImportSource: "react",
        }),
    ],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    server: {
        port: 8080,
        host: true,
        proxy: {
            "/api": {
                target: "http://localhost:5050",
                changeOrigin: true,
                secure: false,
            },
        },
    },
    optimizeDeps: {
        include: ["react", "react-dom"],
    },
    define: {
        "process.env.APP_TYPE": '"default"',
        "process.env.DEFAULT_LOGIN": '"/login"',
    },
});
