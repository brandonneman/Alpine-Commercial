import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { analysis, buyer, rationale, matchScore } = req.body;
  if (!analysis || !buyer) return res.status(400).json({ error: 'Missing analysis or buyer data' });

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{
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

Write a concise, professional email (3-4 paragraphs max). Tone: confident but not salesy, direct, knowledgeable. Reference specific details about why this property aligns with their criteria. End with a clear call to action.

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
      }],
    });

    const text = message.content[0].text;
    let email;
    try { email = JSON.parse(text); } catch {
      const match = text.match(/\{[\s\S]*\}/);
      email = match ? JSON.parse(match[0]) : { subject: 'Listing Opportunity', body: text };
    }

    res.json({ to: buyer.contact?.email, toName: buyer.contact?.name, subject: email.subject, body: email.body });
  } catch (err) {
    console.error('Email draft error:', err);
    res.status(500).json({ error: err.message || 'Failed to draft email' });
  }
}
