import cors from "cors";
import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { checkDaily, getDaily, health, submitDaily, type ServiceResult } from "@runtime/shared/service";

// Express + Socket.io server for local dev and future live duels. The daily
// game logic lives in @runtime/shared/service, shared with the Next.js route
// handlers that power the single Vercel deployment — one implementation.
const app = express();
const port = Number(process.env.PORT ?? 4000);
const webOrigin = process.env.WEB_ORIGIN ?? "http://localhost:3000";
app.use(cors({ origin: webOrigin }));
app.use(express.json({ limit: "64kb" }));

function send(res: express.Response, result: ServiceResult) {
  res.status(result.status).json(result.body);
}

app.get("/health", (_req, res) => { const h = health(); send(res, { status: h.status, body: { ...h.body, socketReady: true } }); });
app.get("/api/daily", (req, res) => send(res, getDaily(typeof req.query.date === "string" ? req.query.date : null)));
app.post("/api/check", (req, res) => send(res, checkDaily(req.body)));
app.post("/api/submit", (req, res) => send(res, submitDaily(req.body)));

app.use((_req, res) => res.status(404).json({ error: "not found" }));
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err); res.status(500).json({ error: "internal error" });
});

const server = createServer(app);
const io = new Server(server, { cors: { origin: webOrigin } });
io.on("connection", socket => socket.emit("hello", { service: "runtime-api" }));
server.listen(port, () => console.log(`runtime-api listening on http://localhost:${port}`));
