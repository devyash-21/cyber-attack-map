import express from "express";
import cors from "cors";
import http from "http";
import { WebSocketServer } from "ws";

const app = express();
app.use(cors());

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = process.env.PORT || 4000;

const ATTACK_TYPES = [
  "DDoS",
  "SQL Injection",
  "Ransomware",
  "Brute Force",
  "XSS",
  "Credential Stuffing",
];

const SEVERITIES = ["Low", "Medium", "High"];

function randomCoord() {
  return {
    lat: +(Math.random() * 180 - 90).toFixed(4),
    lon: +(Math.random() * 360 - 180).toFixed(4),
  };
}

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomAttack() {
  const source = randomCoord();
  const target = randomCoord();

  return {
    id: Date.now() + "-" + Math.random().toString(16).slice(2),
    type: randomFrom(ATTACK_TYPES),
    source,
    target,
    timestamp: new Date().toISOString(),
    severity: randomFrom(SEVERITIES),
  };
}

wss.on("connection", (ws) => {
  console.log("Client connected to attack stream");

  ws.send(
    JSON.stringify({
      kind: "info",
      message: "Connected to Cyber Attack Stream",
      timestamp: new Date().toISOString(),
    })
  );

  const interval = setInterval(() => {
    if (ws.readyState !== ws.OPEN) return;
    const attack = randomAttack();
    ws.send(JSON.stringify({ kind: "attack", data: attack }));
  }, 800);

  ws.on("close", () => {
    console.log("Client disconnected from attack stream");
    clearInterval(interval);
  });
});

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Cyber Attack Map backend running" });
});

server.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
  console.log(`WebSocket listening on ws://localhost:${PORT}`);
});