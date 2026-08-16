import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.INTERVIEW_LAB_PORT ?? 4173);

const MIME = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

function parseCookies(header = "") {
  return Object.fromEntries(
    header
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf("=");
        return [
          part.slice(0, index),
          decodeURIComponent(part.slice(index + 1)),
        ];
      }),
  );
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, headers);
  res.end(body);
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8") || "{}";
  return JSON.parse(raw);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://127.0.0.1:${PORT}`);

  if (req.method === "GET" && url.pathname === "/api/users") {
    return send(
      res,
      200,
      JSON.stringify([
        { id: 1, name: "Ada Lovelace" },
        { id: 2, name: "Alan Turing" },
      ]),
      { "content-type": "application/json; charset=utf-8" },
    );
  }

  if (req.method === "POST" && url.pathname === "/api/login") {
    const body = await readJsonBody(req);
    if (body.username === "Admin" && body.password === "admin123") {
      return send(res, 200, JSON.stringify({ ok: true }), {
        "content-type": "application/json; charset=utf-8",
        "set-cookie": "lab_session=authenticated; Path=/",
      });
    }

    return send(
      res,
      401,
      JSON.stringify({ ok: false, error: "Invalid credentials" }),
      { "content-type": "application/json; charset=utf-8" },
    );
  }

  if (url.pathname === "/dashboard.html") {
    const cookies = parseCookies(req.headers.cookie);
    if (cookies.lab_session !== "authenticated") {
      res.writeHead(302, { location: "/login.html" });
      return res.end();
    }
  }

  const relativePath = url.pathname === "/" ? "index.html" : url.pathname;
  const filePath = path.join(__dirname, relativePath);
  if (!filePath.startsWith(__dirname) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    return send(res, 404, "Not found");
  }

  const ext = path.extname(filePath);
  send(res, 200, fs.readFileSync(filePath), {
    "content-type": MIME[ext] ?? "application/octet-stream",
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Interview lab listening on http://127.0.0.1:${PORT}`);
});
