import Anthropic from '@anthropic-ai/sdk';
import * as cheerio from 'cheerio';
import { buyers } from '../server/buyers.js';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

function parseLoopNetUrl(url) {
  const match = url.match(/\/Listing\/([^/]+)\/(\d+)/);
  if (!match) return { rawUrl: url };
  return { addressSlug: match[1], address: match[1].replace(/-/g, ' '), listingId: match[2], rawUrl: url };
}

async function scrapeLoopNet(url) {
  const headers = {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Sec-Fetch-Dest': 'document',
    'Sec-Fetch-Mode': 'navigate',
  };

  try {
    const res = await fetch(url, { headers, redirect: 'follow' });
    if (!res.ok) return null;

    const html = await res.text();
    const $ = cheerio.load(html);

    const listing = {
      title: $('h1').first().text().trim(),
      description: $('[data-testid="description"], .listing-description').first().text().trim()
        || $('p').filter((_, el) => $(el).text().length > 100).first().text().trim(),
      highlights: [],
      facts: {},
    };

    $('th').each((_, el) => {
      const key = $(el).text().trim();
      const val = $(el).next('td').text().trim();
      if (key && val) listing.facts[key] = val;
    });

    $('li').each((_, el) => {
      const text = $(el).text().trim();
      if (text && text.length > 10 && text.length < 200) listing.highlights.push(text);
    });

    listing.pageText = $('body').text().replace(/\s+/g, ' ').trim().slice(0, 6000);
    return listing;
  } catch {
    return null;
  }
}

async function analyzeWithClaude(scrapedData, urlInfo, url) {
  const scrapedContext = scrapedData
    ? `\n\nSCRAPED PAGE DATA:\n${JSON.stringify(scrapedData, null, 2)}`
    : '\n\n(Note: Could not scrape the page directly. Analyze based on URL info and your knowledge.)';

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    messages: [{
      role: 'user',
      content: `You are a senior commercial real estate analyst at Alpine Commercial, an independent brokerage in Los Angeles focused on retail, creative office, and mixed-use properties.

Analyze this LoopNet listing and provide a structured broker analysis.

LISTING URL: ${url}
URL-PARSED INFO: ${JSON.stringify(urlInfo)}${scrapedContext}

You MUST respond with ONLY a valid JSON object (no markdown fences) with these fields:
{
  "address": "full property address",
  "propertyType": "Retail, Office, Mixed-Use, etc.",
  "size": "square footage or 'See listing'",
  "price": "asking price/rent or 'Contact for pricing'",
  "market": "neighborhood/submarket in LA",
  "summary": "2-3 sentence executive summary",
  "strengths": ["3-4 bullet points"],
  "risks": ["2-3 bullet points"],
  "tenantFit": "ideal tenants/buyers and why",
  "corridorContext": "how this fits within its corridor/submarket",
  "dealNotes": "key deal considerations",
  "brokerAction": "recommended next steps"
}`,
    }],
  });

  const text = message.content[0].text;
  try { return JSON.parse(text); } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    return { summary: text };
  }
}

async function matchBuyers(analysis) {
  const buyerSummaries = buyers.map(b => ({
    id: b.id, name: b.name, type: b.type, contact: b.contact.name,
    propertyType: b.criteria.propertyType,
    submarkets: b.criteria.submarkets,
    priceRange: `$${(b.criteria.priceMin/1e6).toFixed(1)}M - $${(b.criteria.priceMax/1e6).toFixed(1)}M`,
    sfRange: `${b.criteria.sfMin.toLocaleString()} - ${b.criteria.sfMax.toLocaleString()} SF`,
    preferredTenants: b.criteria.preferredTenants,
    valueAdd: b.criteria.valueAdd, exchange1031: b.criteria.exchange1031,
    financing: b.criteria.financingType, timeline: b.criteria.timeline, notes: b.notes,
  }));

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1500,
    messages: [{
      role: 'user',
      content: `You are a senior CRE broker at Alpine Commercial in Los Angeles. Given this listing analysis and buyer pool, identify the TOP 5 best-matched buyers.

LISTING ANALYSIS:
${JSON.stringify(analysis, null, 2)}

BUYER POOL (30 buyers):
${JSON.stringify(buyerSummaries, null, 2)}

Rank the top 5 by fit. Consider: property type, submarket overlap, price range, size, tenant preferences, value-add preference, timeline.

Respond with ONLY a valid JSON array of exactly 5 objects:
[{"buyerId": "B0XX", "rank": 1, "matchScore": 92, "rationale": "1-2 sentence explanation"}]`,
    }],
  });

  const text = message.content[0].text;
  let matches;
  try { matches = JSON.parse(text); } catch {
    const arrMatch = text.match(/\[[\s\S]*\]/);
    matches = arrMatch ? JSON.parse(arrMatch[0]) : [];
  }

  return matches.map(m => {
    const buyer = buyers.find(b => b.id === m.buyerId);
    return { ...m, buyer: buyer ? { name: buyer.name, type: buyer.type, contact: buyer.contact, criteria: buyer.criteria, notes: buyer.notes } : null };
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { url } = req.body;
  if (!url || !url.includes('loopnet.com')) {
    return res.status(400).json({ error: 'Please provide a valid LoopNet URL' });
  }

  try {
    const urlInfo = parseLoopNetUrl(url);
    const scrapedData = await scrapeLoopNet(url);
    const analysis = await analyzeWithClaude(scrapedData, urlInfo, url);
    const matchedBuyers = await matchBuyers(analysis);

    res.json({ scraped: scrapedData, analysis, matchedBuyers, url, analyzedAt: new Date().toISOString() });
  } catch (err) {
    console.error('Analysis error:', err);
    res.status(500).json({ error: err.message || 'Failed to analyze listing' });
  }
}
