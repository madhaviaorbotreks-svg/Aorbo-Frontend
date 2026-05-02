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
        host: "0.0.0.0",
        proxy: {
            "/api": {
                // FIX: Use localhost for proxy target — always works on host machine regardless of network IP
                // For team access: teammates' browsers hit 192.168.29.113:8080, Vite proxy on host forwards to localhost:3001
                target: "http://localhost:3001",
                changeOrigin: true,
                secure: false,
                ws: true,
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
