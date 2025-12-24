import express from "express";
import cors from "cors";
import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static("."));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const db = new Database("wine-logbook.db");
const winesPath = path.join(__dirname, "data", "wines.json");
const winesData = JSON.parse(fs.readFileSync(winesPath, "utf-8"));
const pexelsApiKey = process.env.PEXELS_API_KEY;

db.exec(`
  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL,
    wine_name TEXT NOT NULL,
    country TEXT,
    type TEXT,
    vintage TEXT,
    grape TEXT,
    producer TEXT,
    aroma INTEGER,
    taste INTEGER,
    finish INTEGER,
    overall INTEGER,
    sweetness INTEGER,
    acidity INTEGER,
    tannin INTEGER,
    fruitiness INTEGER,
    memo TEXT
  );
`);

const columns = new Set(
  db.prepare("PRAGMA table_info(reviews)").all().map((col) => col.name)
);
const optionalColumns = [
  { name: "sweetness", type: "INTEGER" },
  { name: "acidity", type: "INTEGER" },
  { name: "tannin", type: "INTEGER" },
  { name: "fruitiness", type: "INTEGER" },
  { name: "aroma_notes", type: "TEXT" },
  { name: "taste_note", type: "TEXT" },
  { name: "sweetness_self", type: "TEXT" },
  { name: "sweetness_teacher", type: "TEXT" },
  { name: "acidity_self", type: "TEXT" },
  { name: "acidity_teacher", type: "TEXT" },
  { name: "bitterness_self", type: "TEXT" },
  { name: "bitterness_teacher", type: "TEXT" },
  { name: "alcohol_self", type: "TEXT" },
  { name: "alcohol_teacher", type: "TEXT" },
  { name: "body_self", type: "TEXT" },
  { name: "body_teacher", type: "TEXT" },
  { name: "finish_self", type: "TEXT" },
  { name: "finish_teacher", type: "TEXT" },
];

optionalColumns.forEach((column) => {
  if (!columns.has(column.name)) {
    db.exec(`ALTER TABLE reviews ADD COLUMN ${column.name} ${column.type}`);
  }
});

function toNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
}

function computeSummaryFromDb() {
  const row = db
    .prepare(
      `
      SELECT
        AVG(aroma) AS aroma,
        AVG(taste) AS taste,
        AVG(finish) AS finish,
        AVG(overall) AS overall
      FROM reviews
    `
    )
    .get();

  if (!row || row.aroma === null) {
    return { aroma: 0, taste: 0, finish: 0, overall: 0 };
  }

  return {
    aroma: Number(row.aroma.toFixed(1)),
    taste: Number(row.taste.toFixed(1)),
    finish: Number(row.finish.toFixed(1)),
    overall: Number(row.overall.toFixed(1)),
  };
}

app.post("/api/reviews", (req, res) => {
  const { wine, review } = req.body || {};

  if (!wine?.name || !review) {
    return res.status(400).json({ ok: false, error: "invalid payload" });
  }

  const entry = {
    createdAt: new Date().toISOString(),
    wine: {
      name: String(wine.name),
      country: String(wine.country || ""),
      type: String(wine.type || ""),
      vintage: String(wine.vintage || ""),
      grape: String(wine.grape || ""),
      producer: String(wine.producer || ""),
    },
    review: {
      aroma: toNumber(review.aroma),
      taste: toNumber(review.taste),
      finish: toNumber(review.finish),
      overall: toNumber(review.overall),
      sweetness: toNumber(review.sweetness),
      acidity: toNumber(review.acidity),
      tannin: toNumber(review.tannin),
      fruitiness: toNumber(review.fruitiness),
      aromaNotes: Array.isArray(review.aromaNotes)
        ? review.aromaNotes.join(", ")
        : String(review.aromaNotes || ""),
      tasteNote: String(review.tasteNote || ""),
      sweetnessSelf: String(review.sweetnessSelf || ""),
      sweetnessTeacher: String(review.sweetnessTeacher || ""),
      aciditySelf: String(review.aciditySelf || ""),
      acidityTeacher: String(review.acidityTeacher || ""),
      bitternessSelf: String(review.bitternessSelf || ""),
      bitternessTeacher: String(review.bitternessTeacher || ""),
      alcoholSelf: String(review.alcoholSelf || ""),
      alcoholTeacher: String(review.alcoholTeacher || ""),
      bodySelf: String(review.bodySelf || ""),
      bodyTeacher: String(review.bodyTeacher || ""),
      finishSelf: String(review.finishSelf || ""),
      finishTeacher: String(review.finishTeacher || ""),
      memo: String(review.memo || ""),
    },
  };

  const stmt = db.prepare(`
    INSERT INTO reviews (
      created_at, wine_name, country, type, vintage, grape, producer,
      aroma, taste, finish, overall, sweetness, acidity, tannin, fruitiness,
      aroma_notes, taste_note,
      sweetness_self, sweetness_teacher,
      acidity_self, acidity_teacher,
      bitterness_self, bitterness_teacher,
      alcohol_self, alcohol_teacher,
      body_self, body_teacher,
      finish_self, finish_teacher,
      memo
    ) VALUES (
      @createdAt, @wineName, @country, @type, @vintage, @grape, @producer,
      @aroma, @taste, @finish, @overall, @sweetness, @acidity, @tannin, @fruitiness,
      @aromaNotes, @tasteNote,
      @sweetnessSelf, @sweetnessTeacher,
      @aciditySelf, @acidityTeacher,
      @bitternessSelf, @bitternessTeacher,
      @alcoholSelf, @alcoholTeacher,
      @bodySelf, @bodyTeacher,
      @finishSelf, @finishTeacher,
      @memo
    )
  `);

  const info = stmt.run({
    createdAt: entry.createdAt,
    wineName: entry.wine.name,
    country: entry.wine.country,
    type: entry.wine.type,
    vintage: entry.wine.vintage,
    grape: entry.wine.grape,
    producer: entry.wine.producer,
    aroma: entry.review.aroma,
    taste: entry.review.taste,
    finish: entry.review.finish,
    overall: entry.review.overall,
    sweetness: entry.review.sweetness,
    acidity: entry.review.acidity,
    tannin: entry.review.tannin,
    fruitiness: entry.review.fruitiness,
    aromaNotes: entry.review.aromaNotes,
    tasteNote: entry.review.tasteNote,
    sweetnessSelf: entry.review.sweetnessSelf,
    sweetnessTeacher: entry.review.sweetnessTeacher,
    aciditySelf: entry.review.aciditySelf,
    acidityTeacher: entry.review.acidityTeacher,
    bitternessSelf: entry.review.bitternessSelf,
    bitternessTeacher: entry.review.bitternessTeacher,
    alcoholSelf: entry.review.alcoholSelf,
    alcoholTeacher: entry.review.alcoholTeacher,
    bodySelf: entry.review.bodySelf,
    bodyTeacher: entry.review.bodyTeacher,
    finishSelf: entry.review.finishSelf,
    finishTeacher: entry.review.finishTeacher,
    memo: entry.review.memo,
  });

  const summary = computeSummaryFromDb();

  res.json({
    ok: true,
    entry: { id: info.lastInsertRowid, ...entry },
    summary,
  });
});

app.get("/api/reviews/summary", (req, res) => {
  res.json(computeSummaryFromDb());
});

app.get("/api/reviews", (req, res) => {
  const rows = db
    .prepare(
      `
      SELECT
        id, created_at, wine_name, country, type, vintage, grape, producer,
        aroma, taste, finish, overall, sweetness, acidity, tannin, fruitiness,
        aroma_notes, taste_note,
        sweetness_self, sweetness_teacher,
        acidity_self, acidity_teacher,
        bitterness_self, bitterness_teacher,
        alcohol_self, alcohol_teacher,
        body_self, body_teacher,
        finish_self, finish_teacher,
        memo
      FROM reviews
      ORDER BY id DESC
      LIMIT 20
    `
    )
    .all();

  const items = rows.map((row) => ({
    id: row.id,
    createdAt: row.created_at,
    wine: {
      name: row.wine_name,
      country: row.country,
      type: row.type,
      vintage: row.vintage,
      grape: row.grape,
      producer: row.producer,
    },
    review: {
      aroma: row.aroma,
      taste: row.taste,
      finish: row.finish,
      overall: row.overall,
      sweetness: row.sweetness,
      acidity: row.acidity,
      tannin: row.tannin,
      fruitiness: row.fruitiness,
      aromaNotes: row.aroma_notes,
      tasteNote: row.taste_note,
      sweetnessSelf: row.sweetness_self,
      sweetnessTeacher: row.sweetness_teacher,
      aciditySelf: row.acidity_self,
      acidityTeacher: row.acidity_teacher,
      bitternessSelf: row.bitterness_self,
      bitternessTeacher: row.bitterness_teacher,
      alcoholSelf: row.alcohol_self,
      alcoholTeacher: row.alcohol_teacher,
      bodySelf: row.body_self,
      bodyTeacher: row.body_teacher,
      finishSelf: row.finish_self,
      finishTeacher: row.finish_teacher,
      memo: row.memo,
    },
  }));

  res.json({ items });
});

app.get("/api/wines", (req, res) => {
  const query = String(req.query.query || "").trim().toLowerCase();
  if (!query) {
    return res.json({ items: winesData.slice(0, 12) });
  }
  const items = winesData.filter((wine) => {
    const haystack = [
      wine.name,
      wine.name_ja,
      Array.isArray(wine.aliases) ? wine.aliases.join(" ") : "",
      wine.country,
      wine.type,
      wine.vintage,
      wine.grape,
      wine.producer,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });
  res.json({ items: items.slice(0, 12) });
});

app.get("/api/photos", async (req, res) => {
  if (!pexelsApiKey) {
    return res.json({ items: [] });
  }
  const query = String(req.query.query || "").trim();
  if (!query) {
    return res.json({ items: [] });
  }
  try {
    const url = `https://api.pexels.com/v1/search?per_page=3&query=${encodeURIComponent(
      query
    )}`;
    const response = await fetch(url, {
      headers: { Authorization: pexelsApiKey },
    });
    if (!response.ok) {
      return res.json({ items: [] });
    }
    const data = await response.json();
    const items = (data.photos || []).map((photo) => ({
      url: photo.src?.medium || photo.src?.small || photo.src?.original,
    }));
    res.json({ items: items.filter((item) => item.url) });
  } catch (error) {
    res.json({ items: [] });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
