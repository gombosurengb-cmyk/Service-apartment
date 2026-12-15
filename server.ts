import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  BASE_EXCHANGE_RATE_MNT,
  DISTRICT_BENCHMARKS,
  LIVE_DATA_PORTALS,
  SEASONAL_TREND_DATA,
  UB_SERVICED_LISTINGS,
} from './src/data/ubMarketData.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

let cachedFx: { rate: number; updatedAt: string; source: string } | null = null;
let cachedFxTimestamp = 0;

async function fetchLiveExchangeRate(): Promise<{
  rate: number;
  updatedAt: string;
  source: string;
  isLive: boolean;
}> {
  const now = Date.now();
  if (cachedFx && now - cachedFxTimestamp < 15 * 60 * 1000) {
    return { ...cachedFx, isLive: true };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const resp = await fetch('https://open.er-api.com/v6/latest/USD', {
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (resp.ok) {
      const json = (await resp.json()) as {
        rates?: { MNT?: number };
        time_last_update_utc?: string;
      };
      const mnt = json?.rates?.MNT;
      if (typeof mnt === 'number' && mnt > 1000) {
        cachedFx = {
          rate: Math.round(mnt * 100) / 100,
          updatedAt: json.time_last_update_utc || new Date().toISOString(),
          source: 'open.er-api.com (Live USD/MNT)',
        };
        cachedFxTimestamp = now;
        return { ...cachedFx, isLive: true };
      }
    }
  } catch {
    // Fall back to baseline reference FX when external network is restricted
  }

  return {
    rate: BASE_EXCHANGE_RATE_MNT,
    updatedAt: new Date().toISOString(),
    source: 'Reference Benchmark Rate',
    isLive: false,
  };
}

function extractJsonBlock(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : text.trim();
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start !== -1 && end !== -1 && end > start) {
    return JSON.parse(candidate.slice(start, end + 1));
  }
  throw new Error('Structured JSON not found in response');
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // 1. Live Exchange Rate API
  app.get('/api/exchange-rate', async (_req, res) => {
    const fx = await fetchLiveExchangeRate();
    res.json(fx);
  });

  // 2. Direct JSON Live Feed (for external tools / BI / Postman)
  app.get('/api/market-data.json', async (req, res) => {
    const fx = await fetchLiveExchangeRate();
    const districtFilter = typeof req.query.district === 'string' ? req.query.district : '';
    const tierFilter = typeof req.query.tier === 'string' ? req.query.tier : '';

    const items = UB_SERVICED_LISTINGS.filter((item) => {
      if (districtFilter && item.district !== districtFilter && item.districtEn !== districtFilter) {
        return false;
      }
      if (tierFilter && item.tier !== tierFilter) {
        return false;
      }
      return true;
    }).map((item) => ({
      ...item,
      monthlyMnt: Math.round(item.monthlyUsd * fx.rate),
      nightlyMnt: Math.round(item.nightlyUsd * fx.rate),
      pricePerSqmMnt: Math.round(item.pricePerSqmUsd * fx.rate),
    }));

    res.json({
      generatedAt: new Date().toISOString(),
      city: 'Ulaanbaatar, Mongolia',
      exchangeRateUsdMnt: fx.rate,
      exchangeRateSource: fx.source,
      count: items.length,
      listings: items,
      districtBenchmarks: DISTRICT_BENCHMARKS,
      seasonalTrends: SEASONAL_TREND_DATA,
      portals: LIVE_DATA_PORTALS,
    });
  });

  // 3. Direct CSV Live Feed (compatible with Excel & Google Sheets =IMPORTDATA(...))
  app.get('/api/market-data.csv', async (_req, res) => {
    const fx = await fetchLiveExchangeRate();
    const headers = [
      'ID',
      'PropertyName',
      'PropertyNameMN',
      'District',
      'Tier',
      'UnitType',
      'AreaSqm',
      'MonthlyUSD',
      'MonthlyMNT',
      'NightlyUSD',
      'PricePerSqmUSD',
      'SummerOccupancyPct',
      'WinterOccupancyPct',
      'SourcePortal',
      'SourceURL',
    ];

    const escapeCsv = (val: string | number) => {
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows = UB_SERVICED_LISTINGS.map((item) =>
      [
        item.id,
        item.name,
        item.nameMn,
        item.district,
        item.tier,
        item.unitType,
        item.areaSqm,
        item.monthlyUsd,
        Math.round(item.monthlyUsd * fx.rate),
        item.nightlyUsd,
        item.pricePerSqmUsd,
        item.occupancySummerPct,
        item.occupancyWinterPct,
        item.sourcePortal,
        item.sourceUrl,
      ]
        .map(escapeCsv)
        .join(',')
    );

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="ub_serviced_apartments_research.csv"');
    res.send(csvContent);
  });

  // 4. Live Web Search Grounding Research via Gemini + Google Search
  app.post('/api/live-research', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY тохируулагдаагүй байна. Settings > Secrets хэсгээс API түлхүүрээ шалгана уу.',
      });
      return;
    }

    const queryTopic =
      typeof req.body?.query === 'string' && req.body.query.trim()
        ? req.body.query.trim()
        : 'Ulaanbaatar serviced apartment monthly and nightly rental prices 2025 2026 Shangri-La Blue Sky Zaisan Unegui Booking';

    const district = typeof req.body?.district === 'string' ? req.body.district : 'Бүгд';

    try {
      const prompt = `Search current live web sources for Ulaanbaatar, Mongolia serviced apartment rental prices (${district === 'Бүгд' ? 'all districts including Sukhbaatar, Khan-Uul, Zaisan, Bayanzurkh' : district}).
Query focus: ${queryTopic}

Return a JSON object inside a \`\`\`json code fence with this exact shape:
{
  "summaryMn": "2-3 sentences in Mongolian summarizing current live market prices, demand trends, and USD/MNT dynamics found from web sources.",
  "marketObservations": [
    { "title": "Short title in Mongolian", "detail": "Concise factual finding with numbers" }
  ],
  "liveListings": [
    {
      "name": "Property or listing title",
      "district": "Сүхбаатар | Хан-Уул | Баянзүрх | Чингэлтэй | Баянгол",
      "tier": "Luxury | Executive | Mid-Tier | Budget",
      "unitType": "Studio | 1BR | 2BR | 3BR",
      "areaSqm": 65,
      "monthlyUsd": 2200,
      "nightlyUsd": 110,
      "sourcePortal": "Website or portal name",
      "sourceUrl": "Direct URL if found in search"
    }
  ]
}
Include 4 to 6 grounded listings found in search results with realistic extracted monthlyUsd and nightlyUsd figures.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const rawText = response.text ?? '';
      const groundingChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];

      const sources = groundingChunks
        .map((chunk) => chunk.web)
        .filter((w): w is { uri: string; title?: string } => Boolean(w?.uri))
        .map((w) => ({
          title: w.title || w.uri,
          uri: w.uri,
        }));

      let parsed: Record<string, unknown> = {};
      try {
        parsed = extractJsonBlock(rawText) as Record<string, unknown>;
      } catch {
        parsed = {
          summaryMn: rawText.slice(0, 600),
          marketObservations: [],
          liveListings: [],
        };
      }

      res.json({
        fetchedAt: new Date().toISOString(),
        query: queryTopic,
        summaryMn: typeof parsed.summaryMn === 'string' ? parsed.summaryMn : rawText,
        marketObservations: Array.isArray(parsed.marketObservations)
          ? parsed.marketObservations
          : [],
        liveListings: Array.isArray(parsed.liveListings) ? parsed.liveListings : [],
        sources,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Live search request failed';
      res.status(500).json({ error: message });
    }
  });

  // 5. Direct URL Price Extractor via Gemini URL Context
  app.post('/api/fetch-url', async (req, res) => {
    const targetUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
      res.status(400).json({ error: 'Хүчинтэй http:// эсвэл https:// холбоос оруулна уу.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY тохируулагдаагүй байна. Settings > Secrets хэсгээс API түлхүүрээ шалгана уу.',
      });
      return;
    }

    try {
      const prompt = `Read the pricing and serviced apartment rental information from this URL: ${targetUrl}
Extract real prices and apartment details for Ulaanbaatar if present.
Return a JSON object inside a \`\`\`json code fence:
{
  "pageTitle": "Title of page",
  "summaryMn": "Mongolian summary of what pricing data was extracted from this URL.",
  "extractedItems": [
    {
      "name": "Apartment or unit name",
      "district": "Сүхбаатар | Хан-Уул | Баянзүрх | Чингэлтэй | Баянгол",
      "tier": "Luxury | Executive | Mid-Tier | Budget",
      "unitType": "Studio | 1BR | 2BR | 3BR",
      "areaSqm": 60,
      "monthlyUsd": 1800,
      "nightlyUsd": 90,
      "notes": "Key details extracted"
    }
  ]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          tools: [{ urlContext: {} }],
        },
      });

      const rawText = response.text ?? '';
      let parsed: Record<string, unknown> = {};
      try {
        parsed = extractJsonBlock(rawText) as Record<string, unknown>;
      } catch {
        parsed = {
          pageTitle: targetUrl,
          summaryMn: rawText.slice(0, 600),
          extractedItems: [],
        };
      }

      res.json({
        url: targetUrl,
        fetchedAt: new Date().toISOString(),
        ...parsed,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'URL extraction failed';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`UB Serviced Apartment Research server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
