import express from 'express';
import cors from 'cors';
import * as cheerio from 'cheerio';
import Anthropic from '@anthropic-ai/sdk';
import { buyers } from './buyers.js';

const app = express();
app.use(cors());
app.use(express.json());

import { config } from 'dotenv';
config();

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

function parseLoopNetUrl(url) {
  // Extract address and listing ID from LoopNet URL structure
  // e.g. https://www.loopnet.com/Listing/3300-W-Sunset-Blvd-Los-Angeles-CA/25959046/
  const match = url.match(/\/Listing\/([^/]+)\/(\d+)/);
  if (!match) return { rawUrl: url };

  const slug = match[1];
  const listingId = match[2];
  const addressParts = slug.replace(/-/g, ' ');

  return { addressSlug: slug, address: addressParts, listingId, rawUrl: url };
}

async function scrapeLoopNet(url) {
  // Try to fetch with comprehensive headers to mimic a real browser
  const headers = {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Accept-Encoding': 'gzip, deflate, br',
    'Cache-Control': 'no-cache',
    'Pragma': 'no-cache',
    'Sec-Ch-Ua': '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
    'Sec-Ch-Ua-Mobile': '?0',
    'Sec-Ch-Ua-Platform': '"macOS"',
    'Sec-Fetch-Dest': 'document',
    'Sec-Fetch-Mode': 'navigate',
    'Sec-Fetch-Site': 'none',
    'Sec-Fetch-User': '?1',
    'Upgrade-Insecure-Requests': '1',
  };

  try {
    const res = await fetch(url, { headers, redirect: 'follow' });
    if (!res.ok) return null;

    const html = await res.text();
    const $ = cheerio.load(html);

    const listing = {
      title: $('h1').first().text().trim(),
      description: $('[data-testid="description"], .listing-description, .property-description').first().text().trim()
        || $('p').filter((_, el) => $(el).text().length > 100).first().text().trim(),
      highlights: [],
      facts: {},
    };

    // Extract key facts from tables
    $('th').each((_, el) => {
      const key = $(el).text().trim();
      const val = $(el).next('td').text().trim();
      if (key && val) listing.facts[key] = val;
    });

    // Extract highlights
    $('li').each((_, el) => {
      const text = $(el).text().trim();
      if (text && text.length > 10 && text.length < 200) listing.highlights.push(text);
    });

    // Get page text for Claude
    listing.pageText = $('body').text().replace(/\s+/g, ' ').trim().slice(0, 6000);

    return listing;
  } catch (err) {
    console.log('Scrape failed, falling back to URL-only analysis:', err.message);
    return null;
  }
}

async function analyzeWithClaude(scrapedData, urlInfo, url) {
  const scrapedContext = scrapedData
    ? `\n\nSCRAPED PAGE DATA:\n${JSON.stringify(scrapedData, null, 2)}`
    : '\n\n(Note: Could not scrape the page directly due to bot protection. Analyze based on the URL information and your knowledge of this property/market.)';

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    messages: [
      {
        role: 'user',
        content: `You are a senior commercial real estate analyst at Alpine Commercial, an independent brokerage in Los Angeles focused on retail, creative office, and mixed-use properties on the Westside and East Side of LA.

Analyze this LoopNet listing and provide a structured broker analysis.

LISTING URL: ${url}
URL-PARSED INFO: ${JSON.stringify(urlInfo)}${scrapedContext}

You MUST respond with ONLY a valid JSON object (no markdown fences, no explanation text) with these fields:
{
  "address": "full property address as parsed from the URL or page",
  "propertyType": "type of property (Retail, Office, Mixed-Use, Industrial, etc.)",
  "size": "square footage if available, otherwise 'See listing'",
  "price": "asking price or rent if available, otherwise 'Contact for pricing'",
  "market": "neighborhood/submarket in LA",
  "summary": "2-3 sentence executive summary of the property and opportunity",
  "strengths": ["3-4 bullet points on what makes this property attractive"],
  "risks": ["2-3 bullet points on potential concerns or risks"],
  "tenantFit": "What types of tenants or buyers would be ideal for this property and why",
  "corridorContext": "How this property fits within its corridor/submarket in LA — nearby tenants, foot traffic, demographics",
  "dealNotes": "Key considerations for structuring a deal — pricing, terms, leverage points",
  "brokerAction": "Recommended next steps for an Alpine broker"
}`,
      },
    ],
  });

  const text = message.content[0].text;
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    return { summary: text, error: 'Could not parse structured response' };
  }
}

async function matchBuyers(analysis) {
  const buyerSummaries = buyers.map(b => ({
    id: b.id,
    name: b.name,
    type: b.type,
    contact: b.contact.name,
    propertyType: b.criteria.propertyType,
    submarkets: b.criteria.submarkets,
    priceRange: `$${(b.criteria.priceMin/1e6).toFixed(1)}M - $${(b.criteria.priceMax/1e6).toFixed(1)}M`,
    sfRange: `${b.criteria.sfMin.toLocaleString()} - ${b.criteria.sfMax.toLocaleString()} SF`,
    preferredTenants: b.criteria.preferredTenants,
    valueAdd: b.criteria.valueAdd,
    exchange1031: b.criteria.exchange1031,
    financing: b.criteria.financingType,
    timeline: b.criteria.timeline,
    notes: b.notes,
  }));

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1500,
    messages: [
      {
        role: 'user',
        content: `You are a senior CRE broker at Alpine Commercial in Los Angeles. Given this listing analysis and buyer pool, identify the TOP 5 best-matched buyers.

LISTING ANALYSIS:
${JSON.stringify(analysis, null, 2)}

BUYER POOL (30 buyers):
${JSON.stringify(buyerSummaries, null, 2)}

Rank the top 5 buyers by fit. Consider: property type match, submarket/corridor overlap, price range, size range, tenant preference alignment, value-add vs stabilized preference, and timeline urgency.

Respond with ONLY a valid JSON array (no markdown, no explanation) of exactly 5 objects:
[
  {
    "buyerId": "B0XX",
    "rank": 1,
    "matchScore": 92,
    "rationale": "1-2 sentence explanation of why this buyer is a strong match"
  }
]`,
      },
    ],
  });

  const text = message.content[0].text;
  let matches;
  try {
    matches = JSON.parse(text);
  } catch {
    const arrMatch = text.match(/\[[\s\S]*\]/);
    matches = arrMatch ? JSON.parse(arrMatch[0]) : [];
  }

  // Enrich with full buyer data
  return matches.map(m => {
    const buyer = buyers.find(b => b.id === m.buyerId);
    return {
      ...m,
      buyer: buyer ? {
        name: buyer.name,
        type: buyer.type,
        contact: buyer.contact,
        criteria: buyer.criteria,
        notes: buyer.notes,
      } : null,
    };
  });
}

app.post('/api/analyze-listing', async (req, res) => {
  const { url } = req.body;

  if (!url || !url.includes('loopnet.com')) {
    return res.status(400).json({ error: 'Please provide a valid LoopNet URL' });
  }

  try {
    const urlInfo = parseLoopNetUrl(url);
    const scrapedData = await scrapeLoopNet(url);
    const analysis = await analyzeWithClaude(scrapedData, urlInfo, url);
    const matchedBuyers = await matchBuyers(analysis);

    res.json({
      scraped: scrapedData,
      analysis,
      matchedBuyers,
      url,
      analyzedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Analysis error:', err);
    res.status(500).json({ error: err.message || 'Failed to analyze listing' });
  }
});

app.post('/api/draft-email', async (req, res) => {
  const { analysis, buyer, rationale, matchScore } = req.body;

  if (!analysis || !buyer) {
    return res.status(400).json({ error: 'Missing analysis or buyer data' });
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [
        {
          role: 'user',
          content: `You are Brandon Neman, Founder & Principal of Alpine Commercial, an independent commercial real estate brokerage in Los Angeles. Write a personalized outreach email to a potential buyer/investor about a specific listing opportunity.

LISTING:
- Address: ${analysis.address}
- Type: ${analysis.propertyType}
- Size: ${analysis.size}
- Price: ${analysis.price}
- Market: ${analysis.market}
- Summary: ${analysis.summary}
- Strengths: ${analysis.strengths?.join('; ')}
- Corridor Context: ${analysis.corridorContext}

BUYER:
- Firm: ${buyer.name}
- Contact: ${buyer.contact?.name}
- Type: ${buyer.type}
- Target Property Type: ${buyer.criteria?.propertyType}
- Target Submarkets: ${buyer.criteria?.submarkets?.join(', ')}
- Price Range: $${(buyer.criteria?.priceMin / 1e6).toFixed(1)}M – $${(buyer.criteria?.priceMax / 1e6).toFixed(1)}M
- Size Range: ${buyer.criteria?.sfMin?.toLocaleString()} – ${buyer.criteria?.sfMax?.toLocaleString()} SF
- Preferred Tenants: ${buyer.criteria?.preferredTenants}
- Financing: ${buyer.criteria?.financingType}
- Timeline: ${buyer.criteria?.timeline}
- Value-Add: ${buyer.criteria?.valueAdd ? 'Yes' : 'No'}
- 1031 Exchange: ${buyer.criteria?.exchange1031 ? 'Yes' : 'No'}
- Notes: ${buyer.notes}

MATCH RATIONALE: ${rationale} (${matchScore}% match)

Write a concise, professional email (3-4 paragraphs max). Tone: confident but not salesy, direct, knowledgeable about the market. Reference specific details about why this property aligns with their criteria. End with a clear call to action (tour, call, or meeting).

Sign off as:
Brandon Neman
Founder & Principal
Alpine Commercial
310-651-0090
brandon@alpinecommercial.ai

Respond with ONLY a JSON object (no markdown):
{
  "subject": "email subject line",
  "body": "full email body with line breaks as \\n"
}`,
        },
      ],
    });

    const text = message.content[0].text;
    let email;
    try {
      email = JSON.parse(text);
    } catch {
      const match = text.match(/\{[\s\S]*\}/);
      email = match ? JSON.parse(match[0]) : { subject: 'Listing Opportunity', body: text };
    }

    res.json({
      to: buyer.contact?.email,
      toName: buyer.contact?.name,
      subject: email.subject,
      body: email.body,
    });
  } catch (err) {
    console.error('Email draft error:', err);
    res.status(500).json({ error: err.message || 'Failed to draft email' });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Alpine API server running on http://localhost:${PORT}`);
});
