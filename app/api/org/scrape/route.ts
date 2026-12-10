import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser } from '@/lib/auth/session';

const scrapeSchema = z.object({
  url: z.string().trim().url('Please enter a valid website URL (including https://)'),
});

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = scrapeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid URL' },
        { status: 400 }
      );
    }

    const firecrawlKey = process.env.FIRECRAWL_API_KEY;
    const openrouterKey = process.env.OPENROUTER_API_KEY;

    if (!firecrawlKey || !openrouterKey) {
      return NextResponse.json(
        { error: 'Missing FIRECRAWL_API_KEY or OPENROUTER_API_KEY' },
        { status: 500 }
      );
    }

    // 1. Scrape website with Firecrawl
    const fcRes = await fetch('https://api.firecrawl.dev/v1/scrape', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${firecrawlKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: parsed.data.url,
        formats: ['markdown'],
      }),
    });

    const fcJson = (await fcRes.json()) as {
      success?: boolean;
      data?: { markdown?: string };
      error?: string;
    };

    if (!fcRes.ok || !fcJson.data?.markdown) {
      return NextResponse.json(
        { error: fcJson.error || 'Failed to scrape website' },
        { status: 502 }
      );
    }

    const rawMarkdown = fcJson.data.markdown.slice(0, 12000);

    // 2. Summarize into a Voice AI Knowledge Base via OpenRouter
    const llmRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${openrouterKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'openai/gpt-4o-mini',
        temperature: 0.2,
        messages: [
          {
            role: 'system',
            content:
              'You are a B2B sales enablement expert. Convert the scraped website markdown into a concise, structured Knowledge Base for an inbound AI Voice Sales Qualifier. Include: 1) Company Overview, 2) Core Product & Value Proposition, 3) Pricing/Plans (if mentioned), 4) Ideal Customer Profile, and 5) Key FAQs. Keep it factual, clear, and under 400 words.',
          },
          {
            role: 'user',
            content: `Website URL: ${parsed.data.url}\n\nScraped Content:\n${rawMarkdown}`,
          },
        ],
      }),
    });

    const llmJson = (await llmRes.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      error?: { message?: string };
    };

    const knowledgeBase = llmJson.choices?.[0]?.message?.content?.trim();
    if (!llmRes.ok || !knowledgeBase) {
      return NextResponse.json(
        { error: llmJson.error?.message || 'Failed to generate knowledge base' },
        { status: 502 }
      );
    }

    return NextResponse.json({ knowledge_base: knowledgeBase });
  } catch {
    return NextResponse.json(
      { error: 'Failed to process website' },
      { status: 500 }
    );
  }
}
