const crypto = require("crypto");
const express = require("express");
const cors = require("cors");
const { initStore, createLink, findByCode, registerClick } = require("./store");

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL;

app.use(express.json());
app.use(cors());

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function generateCode(size = 6) {
  return crypto
    .randomBytes(size)
    .toString("base64url")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, size);
}

function buildShortUrl(req, code) {
  if (BASE_URL) {
    return `${BASE_URL.replace(/\/$/, "")}/${code}`;
  }

  return `${req.protocol}://${req.get("host")}/${code}`;
}

app.get("/health", (_req, res) => {
  res.json({ status: "ok", database: "connected" });
});

app.post("/api/shorten", async (req, res) => {
  const { url } = req.body || {};

  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "Campo 'url' e obrigatorio." });
  }

  if (!isValidHttpUrl(url)) {
    return res.status(400).json({ error: "URL invalida. Use http:// ou https://." });
  }

  let code = generateCode(6);

  while (await findByCode(code)) {
    code = generateCode(6);
  }

  const createdAt = new Date().toISOString();
  const entry = { code, url, createdAt };
  await createLink(entry);

  return res.status(201).json({
    code,
    originalUrl: url,
    shortUrl: buildShortUrl(req, code),
    clicks: 0,
    createdAt,
  });
});

app.get("/api/links/:code", async (req, res) => {
  const { code } = req.params;
  const found = await findByCode(code);

  if (!found) {
    return res.status(404).json({ error: "Link encurtado nao encontrado." });
  }

  return res.json({
    code: found.code,
    originalUrl: found.url,
    clicks: found.clicks,
    createdAt: found.createdAt,
    lastClickedAt: found.lastClickedAt,
  });
});

app.get("/:code", async (req, res) => {
  const { code } = req.params;
  const found = await findByCode(code);

  if (!found) {
    return res.status(404).json({ error: "Link encurtado nao encontrado." });
  }

  await registerClick(code);

  return res.redirect(found.url);
});

async function startServer() {
  try {
    await initStore();

    app.listen(PORT, () => {
      console.log(`Servidor iniciado em http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Erro ao iniciar servidor:", error);
    process.exit(1);
  }
}

startServer();
