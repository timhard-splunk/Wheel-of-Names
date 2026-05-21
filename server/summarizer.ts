import { AzureOpenAI } from 'openai';

import type { BulletItem, WeeklySummary } from './types.js';

const SUMMARY_JSON_SCHEMA_HINT = `{
  "weekOf": "string — the date exactly as it appears in the entry heading",
  "weekly": {
    "thisWeek": [
      { "text": "Parent bullet text exactly as written", "children": [
        { "text": "Sub-bullet text exactly as written", "children": [...] }
      ]}
    ],
    "lastWeek": [same nested structure],
    "asks": [same nested structure]
  }
}`;

const SYSTEM_PROMPT = `You extract weekly standup data from a Confluence page and return it as structured JSON.

The page contains weekly standup entries. Each entry typically starts with a dated heading (e.g. a date string like "5/11/2026", "Week of 5/12", "05/12/2025") followed by bullet-point sections.

CRITICAL RULES:

1. DATE MATCHING: You will be given today's date. Find the entry whose date falls within the SAME Monday–Sunday week as today. If the page was updated on Monday 5/12 and today is Wednesday 5/14, use the 5/12 entry. If no entry matches the current week, use the most recent entry available.

2. VERBATIM EXTRACTION: Copy each bullet point EXACTLY as the team member wrote it. Do NOT rephrase, shorten, condense, merge, summarize, or reword any text. Preserve every word, abbreviation, link, and detail verbatim.

3. PRESERVE BULLET HIERARCHY: The page uses nested bullet lists. You MUST preserve the parent/child nesting structure. Each bullet is an object with "text" (the exact bullet text) and optional "children" (an array of sub-bullets, which can themselves have children). Top-level items that are category headers (e.g. "Accounts", "AI Work", "Support") should be parent bullets with their details as children.

   Example from the page:
   * Accounts
       * AcmeCo - helped walkthrough setup
       * ButtercupInc
           * Issue with backend calls showing as BT's
           * SA was going to quiesce AppD

   Must become:
   [
     { "text": "Accounts", "children": [
       { "text": "AcmeCo - helped walkthrough setup" },
       { "text": "ButtercupInc", "children": [
         { "text": "Issue with backend calls showing as BT's" },
         { "text": "SA was going to quiesce AppD" }
       ]}
     ]}
   ]

4. SECTION MAPPING: Section titles vary across team members. Map them by intent:
   - "This Week" / "Current" / "Planned" / "Focus" → weekly.thisWeek
   - "Last Week" / "Previous" / "Completed" / "Done" → weekly.lastWeek
   - "Asks" / "Blockers" / "Needs" / "Help" / "Requests" → weekly.asks (use [] if the section says "None" or is absent)

5. Set weekOf to the date string exactly as it appears on the matched entry's heading.

6. Only extract from the single matched entry. Ignore all other weeks on the page.

7. Omit the "children" key entirely when a bullet has no sub-items (do not include "children": []).

Return ONLY valid JSON matching this shape (no markdown fences):
${SUMMARY_JSON_SCHEMA_HINT}`;

function getAzureDeployment(): string {
  const deployment = process.env.AZURE_OPENAI_DEPLOYMENT?.trim();
  if (!deployment) {
    throw new Error('AZURE_OPENAI_DEPLOYMENT must be set');
  }
  return deployment;
}

function getClient(): AzureOpenAI {
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT?.trim();
  const apiKey = process.env.AZURE_OPENAI_API_KEY?.trim();
  const apiVersion = process.env.AZURE_OPENAI_API_VERSION?.trim();
  const deployment = getAzureDeployment();

  if (!endpoint || !apiKey || !apiVersion) {
    throw new Error(
      'AZURE_OPENAI_ENDPOINT, AZURE_OPENAI_API_KEY, and AZURE_OPENAI_API_VERSION must be set',
    );
  }

  return new AzureOpenAI({
    endpoint,
    apiKey,
    apiVersion,
    deployment,
  });
}

function normalizeBulletItems(raw: unknown): BulletItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item): BulletItem | null => {
      if (typeof item === 'string') {
        return { text: item };
      }
      if (!item || typeof item !== 'object') return null;
      const o = item as Record<string, unknown>;
      const text = typeof o.text === 'string' ? o.text : '';
      if (!text) return null;
      const children = Array.isArray(o.children)
        ? normalizeBulletItems(o.children)
        : undefined;
      return children && children.length > 0 ? { text, children } : { text };
    })
    .filter((x): x is BulletItem => x !== null);
}

function normalizeWeekly(raw: unknown): WeeklySummary {
  const w =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    thisWeek: normalizeBulletItems(w.thisWeek),
    lastWeek: normalizeBulletItems(w.lastWeek),
    asks: normalizeBulletItems(w.asks),
  };
}

function countBullets(items: BulletItem[]): number {
  let count = 0;
  for (const item of items) {
    count += 1;
    if (item.children) {
      count += countBullets(item.children);
    }
  }
  return count;
}

export { countBullets };

export async function summarizeConfluencePage(
  pageContent: string,
  memberName: string,
): Promise<{
  weekly: WeeklySummary;
  weekOf: string;
}> {
  const client = getClient();
  const deployment = getAzureDeployment();

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const completion = await client.chat.completions.create({
    model: deployment,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Today's date: ${today}\nTeam member: ${memberName}\n\nConfluence page body (storage/HTML-like):\n${pageContent}`,
      },
    ],
  });

  const text = completion.choices[0]?.message?.content?.trim();
  if (!text) {
    throw new Error('Azure OpenAI returned empty content');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('Azure OpenAI returned non-JSON content');
  }

  const root =
    parsed && typeof parsed === 'object'
      ? (parsed as Record<string, unknown>)
      : {};
  const weekOf = typeof root.weekOf === 'string' ? root.weekOf : '';

  return {
    weekOf,
    weekly: normalizeWeekly(root.weekly),
  };
}
