
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Parser = require("rss-parser");
const cron = require("node-cron");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json({ limit: "1mb" }));

const parser = new Parser({
  timeout: 20000,
  headers: {
    "User-Agent": "BusinesTalkz/1.0"
  }
});

// =====================================
// NEWS SOURCES
// =====================================

const RSS_FEEDS = [
  {
    name: "TechCrunch",
    url: "https://techcrunch.com/feed/",
    category: "Technology"
  },
  {
    name: "TechCrunch Startups",
    url: "https://techcrunch.com/category/startups/feed/",
    category: "Startups"
  },
  {
    name: "TechCrunch AI",
    url: "https://techcrunch.com/category/artificial-intelligence/feed/",
    category: "AI"
  },
  {
    name: "MIT Technology Review",
    url: "https://www.technologyreview.com/feed/",
    category: "Technology"
  },
  {
    name: "Google Research",
    url: "https://research.google/blog/rss/",
    category: "AI"
  },
  {
    name: "BBC Business",
    url: "https://feeds.bbci.co.uk/news/business/rss.xml",
    category: "Business"
  },
  {
    name: "Y Combinator",
    url: "https://www.ycombinator.com/blog/feed.xml",
    category: "Startups"
  },
  {
    name: "EU-Startups",
    url: "https://www.eu-startups.com/feed/",
    category: "Startups"
  },
  {
    name: "Sifted",
    url: "https://sifted.eu/feed/?post_type=article",
    category: "Startups"
  }
];

// =====================================
// OPPORTUNITY SOURCES
// =====================================

const OPPORTUNITY_FEEDS = [
  {
    name: "Opportunities for Africans",
    url: "https://www.opportunitiesforafricans.com/feed/",
    region: "Africa",
    category: "General"
  },
  {
    name: "Opportunity Desk",
    url: "https://opportunitydesk.org/feed/",
    region: "Global",
    category: "General"
  },
  {
    name: "Opportunities for Youth",
    url: "https://opportunitiesforyouth.org/feed/",
    region: "Global",
    category: "Youth Programs"
  },
  {
    name: "Opportunity Atlas",
    url: "https://opportunityatlasglobal.com/rss",
    region: "Global",
    category: "General"
  },
  {
    name: "Tech Opportunities",
    url: "https://techopportunities.eu/feed.xml",
    region: "Europe",
    category: "Internships"
  }
];

// =====================================
// HELPERS
// =====================================

function cleanText(value) {
  if (!value) return "";

  return String(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1500);
}

function getImage(item) {
  if (item.enclosure?.url) {
    return item.enclosure.url;
  }

  if (item["media:content"]?.url) {
    return item["media:content"].url;
  }

  if (item["media:thumbnail"]?.url) {
    return item["media:thumbnail"].url;
  }

  return null;
}

function getPublishedDate(item) {
  const value = item.isoDate || item.pubDate;

  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toISOString().slice(0, 19).replace("T", " ");
}

function detectOpportunityCategory(title, description, fallback) {
  const text = `${title} ${description}`.toLowerCase();

  if (/scholarship|scholarships|bourse|bourses/.test(text)) {
    return "Scholarships";
  }

  if (/internship|internships|intern|traineeship/.test(text)) {
    return "Internships";
  }

  if (/grant|grants|funding|funded|financial support/.test(text)) {
    return "Grants";
  }

  if (/fellowship|fellowships/.test(text)) {
    return "Fellowships";
  }

  if (/competition|competitions|contest|hackathon/.test(text)) {
    return "Competitions";
  }

  if (/accelerator|incubator|startup program/.test(text)) {
    return "Accelerators";
  }

  if (/youth|young people|young leaders/.test(text)) {
    return "Youth Programs";
  }

  return fallback || "General";
}

// =====================================
// DATABASE COLUMN MANAGEMENT
// =====================================


async function ensureColumn(table, column, definition) {
  const allowedColumns = {
    news: [
      "title_fr",
      "title_ar",
      "summary_fr",
      "summary_ar"
    ],
    opportunities: [
      "title_fr",
      "title_ar",
      "description_fr",
      "description_ar"
    ]
  };

  if (
    !allowedColumns[table] ||
    !allowedColumns[table].includes(column)
  ) {
    throw new Error("Invalid database column.");
  }

  const [columns] = await db.execute(
    `SELECT COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = ?
       AND COLUMN_NAME = ?`,
    [table, column]
  );

  if (columns.length === 0) {
    await db.execute(
      `ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`
    );

    console.log(`Added column ${table}.${column}`);
  }
}



async function initializeDatabase() {
  // NEWS TABLE
  await db.execute(`
    CREATE TABLE IF NOT EXISTS news (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title_en VARCHAR(500) NOT NULL,
      title_fr VARCHAR(500) NULL,
      title_ar VARCHAR(500) NULL,
      summary_en TEXT NULL,
      summary_fr TEXT NULL,
      summary_ar TEXT NULL,
      source_name VARCHAR(150) NULL,
      source_url VARCHAR(1000) NOT NULL,
      image_url VARCHAR(1000) NULL,
      category VARCHAR(100) NULL,
      published_at DATETIME NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY unique_news_url (source_url(255))
    )
  `);

  // OPPORTUNITIES TABLE
  await db.execute(`
    CREATE TABLE IF NOT EXISTS opportunities (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(500) NOT NULL,
      description TEXT,
      provider VARCHAR(200),
      source_name VARCHAR(200),
      source_url VARCHAR(1500) NOT NULL,
      image_url VARCHAR(1500),
      category VARCHAR(100) DEFAULT 'General',
      region VARCHAR(100) DEFAULT 'Global',
      location VARCHAR(200),
      deadline DATE NULL,
      published_at DATETIME NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY unique_opportunity_url (source_url(255))
    )
  `);

  // USERS TABLE
  await db.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(50) DEFAULT 'member',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // OPPORTUNITY TRANSLATIONS
  await ensureColumn("opportunities", "title_fr", "VARCHAR(500) NULL");
  await ensureColumn("opportunities", "title_ar", "VARCHAR(500) NULL");
  await ensureColumn("opportunities", "description_fr", "TEXT NULL");
  await ensureColumn("opportunities", "description_ar", "TEXT NULL");

  // NEWS TRANSLATIONS
  await ensureColumn("news", "title_fr", "VARCHAR(500) NULL");
  await ensureColumn("news", "title_ar", "VARCHAR(500) NULL");
  await ensureColumn("news", "summary_fr", "TEXT NULL");
  await ensureColumn("news", "summary_ar", "TEXT NULL");

  console.log("Database tables and translation columns ready.");
}

// =====================================
// AUTOMATIC TRANSLATION
// =====================================

let translationRunning = false;

async function translateContent(title, description) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";

  const prompt = `
Translate the following business content into French and Arabic.

Rules:
- Preserve the original meaning.
- Use natural, professional language.
- Keep company names, product names and technical terms accurate.
- Do not invent information.
- Return valid JSON only.
- Use exactly these keys:
  title_fr, title_ar, description_fr, description_ar.

Original title:
${title || ""}

Original description:
${description || ""}
`;

  const response = await fetch(
    "https://api.openai.com/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: {
          type: "json_object"
        },
        messages: [
          {
            role: "system",
            content: "You are a professional translator. Return JSON only."
          },
          {
            role: "user",
            content: prompt
          }
        ]
      })
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Translation API error (${response.status}): ${errorText.slice(0, 300)}`
    );
  }

  const data = await response.json();

  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("Empty translation response.");
  }

  const translated = JSON.parse(content);

  return {
    title_fr: cleanText(translated.title_fr) || title,
    title_ar: cleanText(translated.title_ar) || title,
    description_fr: cleanText(translated.description_fr) || description || "",
    description_ar: cleanText(translated.description_ar) || description || ""
  };
}

async function translatePendingContent() {
  if (translationRunning) return;

  if (!process.env.OPENAI_API_KEY) {
    console.log("Translation skipped: OPENAI_API_KEY is not configured.");
    return;
  }

  translationRunning = true;

  try {
    // Translate up to 10 news articles per run.
    const [newsRows] = await db.execute(`
      SELECT id, title_en, summary_en
      FROM news
      WHERE
        title_fr IS NULL OR title_fr = ''
        OR title_ar IS NULL OR title_ar = ''
        OR summary_fr IS NULL
        OR summary_ar IS NULL
      ORDER BY id DESC
      LIMIT 10
    `);

    for (const article of newsRows) {
      try {
        const translated = await translateContent(
          article.title_en,
          article.summary_en
        );

        await db.execute(
          `UPDATE news
           SET
             title_fr = ?,
             title_ar = ?,
             summary_fr = ?,
             summary_ar = ?
           WHERE id = ?`,
          [
            translated.title_fr,
            translated.title_ar,
            translated.description_fr,
            translated.description_ar,
            article.id
          ]
        );

        console.log(`Translated news article ${article.id}`);

      } catch (error) {
        console.error(
          `News translation error (${article.id}):`,
          error.message
        );
      }
    }

    // Translate up to 10 opportunities per run.
    const [opportunityRows] = await db.execute(`
      SELECT id, title, description
      FROM opportunities
      WHERE
        title_fr IS NULL OR title_fr = ''
        OR title_ar IS NULL OR title_ar = ''
        OR description_fr IS NULL
        OR description_ar IS NULL
      ORDER BY id DESC
      LIMIT 10
    `);

    for (const opportunity of opportunityRows) {
      try {
        const translated = await translateContent(
          opportunity.title,
          opportunity.description
        );

        await db.execute(
          `UPDATE opportunities
           SET
             title_fr = ?,
             title_ar = ?,
             description_fr = ?,
             description_ar = ?
           WHERE id = ?`,
          [
            translated.title_fr,
            translated.title_ar,
            translated.description_fr,
            translated.description_ar,
            opportunity.id
          ]
        );

        console.log(`Translated opportunity ${opportunity.id}`);

      } catch (error) {
        console.error(
          `Opportunity translation error (${opportunity.id}):`,
          error.message
        );
      }
    }

  } catch (error) {
    console.error("Translation process error:", error.message);

  } finally {
    translationRunning = false;
  }
}

// =====================================
// NEWS IMPORT
// =====================================

let newsUpdateRunning = false;

async function fetchAllNews() {
  if (newsUpdateRunning) {
    console.log("News update already running.");
    return;
  }

  newsUpdateRunning = true;

  let totalAdded = 0;

  try {
    for (const feed of RSS_FEEDS) {
      try {
        console.log(`Reading news: ${feed.name}`);

        const parsedFeed = await parser.parseURL(feed.url);

        for (const item of parsedFeed.items || []) {
          const title = cleanText(item.title);
          const link = item.link;

          if (!title || !link) continue;
          if (!/^https?:\/\//i.test(link)) continue;

          const summary = cleanText(
            item.contentSnippet ||
            item.summary ||
            item.content ||
            item.description ||
            ""
          );

          const imageUrl = getImage(item);
          const publishedAt = getPublishedDate(item);

          const [result] = await db.execute(
            `INSERT IGNORE INTO news
            (
              title_en,
              summary_en,
              source_name,
              source_url,
              image_url,
              category,
              published_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              title,
              summary,
              feed.name,
              link,
              imageUrl,
              feed.category,
              publishedAt
            ]
          );

          totalAdded += result.affectedRows;
        }

        console.log(`Finished news: ${feed.name}`);

      } catch (error) {
        console.error(`News feed error (${feed.name}):`, error.message);
      }
    }

    console.log(`News update complete. New articles: ${totalAdded}`);

  } catch (error) {
    console.error("News update error:", error.message);

  } finally {
    newsUpdateRunning = false;
  }
}

// =====================================
// OPPORTUNITIES IMPORT
// =====================================

let opportunitiesUpdateRunning = false;

async function fetchAllOpportunities() {
  if (opportunitiesUpdateRunning) {
    console.log("Opportunities update already running.");
    return;
  }

  opportunitiesUpdateRunning = true;

  let totalAdded = 0;

  try {
    for (const feed of OPPORTUNITY_FEEDS) {
      try {
        console.log(`Reading opportunities: ${feed.name}`);

        const parsedFeed = await parser.parseURL(feed.url);

        for (const item of parsedFeed.items || []) {
          const title = cleanText(item.title);
          const link = item.link;

          if (!title || !link) continue;
          if (!/^https?:\/\//i.test(link)) continue;

          const description = cleanText(
            item.contentSnippet ||
            item.summary ||
            item.content ||
            item.description ||
            ""
          );

          const category = detectOpportunityCategory(
            title,
            description,
            feed.category
          );

          const imageUrl = getImage(item);
          const publishedAt = getPublishedDate(item);

          const provider = cleanText(
            item.creator ||
            item.author ||
            feed.name
          ).slice(0, 200);

          const [result] = await db.execute(
            `INSERT INTO opportunities
            (
              title,
              description,
              provider,
              source_name,
              source_url,
              image_url,
              category,
              region,
              published_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
              title = VALUES(title),
              description = VALUES(description),
              image_url = VALUES(image_url),
              category = VALUES(category),
              published_at = VALUES(published_at)`,
            [
              title,
              description,
              provider,
              feed.name,
              link,
              imageUrl,
              category,
              feed.region,
              publishedAt
            ]
          );

          totalAdded += result.affectedRows > 0 ? 1 : 0;
        }

        console.log(`Finished opportunities: ${feed.name}`);

      } catch (error) {
        console.error(
          `Opportunity feed error (${feed.name}):`,
          error.message
        );
      }
    }

    console.log(`Opportunities update complete. Changes: ${totalAdded}`);

  } catch (error) {
    console.error("Opportunities update error:", error.message);

  } finally {
    opportunitiesUpdateRunning = false;
  }
}

// =====================================
// HOME
// =====================================

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to BusinesTalkz API!"
  });
});

// =====================================
// DATABASE HEALTH CHECK
// =====================================

app.get("/api/health", async (req, res) => {
  try {
    await db.query("SELECT 1");

    res.json({
      server: "running",
      database: "connected"
    });

  } catch (error) {
    console.error("Database error:", error.message);

    res.status(500).json({
      server: "running",
      database: "disconnected"
    });
  }
});

// =====================================
// GET NEWS
// =====================================

app.get("/api/news", async (req, res) => {
  try {
    const category = req.query.category;
    const requestedLimit = Number.parseInt(req.query.limit, 10);

    const limit = Number.isInteger(requestedLimit)
      ? Math.min(Math.max(requestedLimit, 1), 50)
      : 20;

    let sql = `
      SELECT
        id,
        title_en,
        title_fr,
        title_ar,
        summary_en,
        summary_fr,
        summary_ar,
        source_name,
        source_url,
        image_url,
        category,
        published_at,
        created_at
      FROM news
    `;

    const params = [];

    if (category) {
      sql += " WHERE category = ?";
      params.push(category);
    }

    sql += " ORDER BY published_at DESC, id DESC LIMIT ?";
    params.push(limit);

    const [articles] = await db.execute(sql, params);

    res.json({
      count: articles.length,
      articles
    });

  } catch (error) {
    console.error("Get news error:", error.message);

    res.status(500).json({
      message: "Could not load news."
    });
  }
});

// =====================================
// GET OPPORTUNITIES
// =====================================

app.get("/api/opportunities", async (req, res) => {
  try {
    const category = req.query.category;
    const region = req.query.region;
    const requestedLimit = Number.parseInt(req.query.limit, 10);

    const limit = Number.isInteger(requestedLimit)
      ? Math.min(Math.max(requestedLimit, 1), 100)
      : 50;

    let sql = `
      SELECT
        id,
        title,
        title_fr,
        title_ar,
        description,
        description_fr,
        description_ar,
        provider,
        source_name,
        source_url,
        image_url,
        category,
        region,
        location,
        deadline,
        published_at,
        created_at
      FROM opportunities
      WHERE 1 = 1
    `;

    const params = [];

    if (category) {
      sql += " AND category = ?";
      params.push(category);
    }

    if (region) {
      sql += " AND region = ?";
      params.push(region);
    }

    sql += " ORDER BY published_at DESC, id DESC LIMIT ?";
    params.push(limit);

    const [opportunities] = await db.execute(sql, params);

    res.json({
      count: opportunities.length,
      opportunities
    });

  } catch (error) {
    console.error("Get opportunities error:", error.message);

    res.status(500).json({
      message: "Could not load opportunities."
    });
  }
});

// =====================================
// GET OPPORTUNITY CATEGORIES
// =====================================

app.get("/api/opportunities/categories", async (req, res) => {
  try {
    const [categories] = await db.execute(`
      SELECT DISTINCT category
      FROM opportunities
      ORDER BY category ASC
    `);

    res.json({
      categories: categories.map(item => item.category)
    });

  } catch (error) {
    console.error("Categories error:", error.message);

    res.status(500).json({
      message: "Could not load categories."
    });
  }
});

// =====================================
// GET OPPORTUNITY REGIONS
// =====================================

app.get("/api/opportunities/regions", async (req, res) => {
  try {
    const [regions] = await db.execute(`
      SELECT DISTINCT region
      FROM opportunities
      ORDER BY region ASC
    `);

    res.json({
      regions: regions.map(item => item.region)
    });

  } catch (error) {
    console.error("Regions error:", error.message);

    res.status(500).json({
      message: "Could not load regions."
    });
  }
});

// =====================================
// MANUAL NEWS UPDATE
// =====================================

app.post("/api/news/update", async (req, res) => {
  if (newsUpdateRunning) {
    return res.status(409).json({
      message: "A news update is already running."
    });
  }

  fetchAllNews().then(() => translatePendingContent());

  res.json({
    message: "News update started."
  });
});

// =====================================
// MANUAL OPPORTUNITIES UPDATE
// =====================================

app.post("/api/opportunities/update", async (req, res) => {
  if (opportunitiesUpdateRunning) {
    return res.status(409).json({
      message: "An opportunities update is already running."
    });
  }

  fetchAllOpportunities().then(() => translatePendingContent());

  res.json({
    message: "Opportunities update started."
  });
});

// =====================================
// CREATE ACCOUNT
// =====================================

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        message: "All fields are required."
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (
      !cleanName ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
    ) {
      return res.status(400).json({
        message: "Please enter a valid name and email."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters."
      });
    }

    const [existing] = await db.execute(
      "SELECT id FROM users WHERE email = ?",
      [cleanEmail]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "This email is already registered."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const [result] = await db.execute(
      `INSERT INTO users (name, email, password)
       VALUES (?, ?, ?)`,
      [cleanName, cleanEmail, hashedPassword]
    );

    const token = jwt.sign(
      {
        id: result.insertId,
        role: "member"
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(201).json({
      message: "Account created successfully!",
      token,
      user: {
        id: result.insertId,
        name: cleanName,
        email: cleanEmail,
        role: "member"
      }
    });

  } catch (error) {
    console.error("Register error:", error.message);

    res.status(500).json({
      message: "Server error during registration."
    });
  }
});

// =====================================
// LOGIN
// =====================================

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required."
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const [users] = await db.execute(
      "SELECT * FROM users WHERE email = ?",
      [cleanEmail]
    );

    if (users.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const user = users[0];

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful!",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login error:", error.message);

    res.status(500).json({
      message: "Server error during login."
    });
  }
});

// =====================================
// AUTOMATIC UPDATES EVERY 30 MINUTES
// =====================================

cron.schedule("*/30 * * * *", async () => {
  console.log("Starting scheduled updates...");

  await fetchAllNews();
  await fetchAllOpportunities();
  await translatePendingContent();
});

// =====================================
// START SERVER
// =====================================

async function startServer() {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from the .env file.");
    }

    await initializeDatabase();

    app.listen(PORT, () => {
      console.log(
        `BusinesTalkz API running on http://localhost:${PORT}`
      );

      // Initial data import
      (async () => {
        await fetchAllNews();
        await fetchAllOpportunities();
        await translatePendingContent();
      })();
    });

  } catch (error) {
    console.error("Server startup error:", error);
    process.exit(1);
  }
}

startServer();
