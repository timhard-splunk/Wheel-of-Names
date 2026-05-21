import { Router } from 'express';

import { getPageContent } from './confluence.js';
import { summarizeConfluencePage } from './summarizer.js';
import type { TeamMember, TeamMemberSummary } from './types.js';

type FetchError = { name: string; error: string };

const summaryCache = new Map<string, TeamMemberSummary>();

export function clearSummaryCache(): void {
  summaryCache.clear();
}

export function getCachedSummary(name: string): TeamMemberSummary | undefined {
  return summaryCache.get(name);
}

function parseTeamQuery(raw: unknown): TeamMember[] | null {
  if (typeof raw !== 'string' || !raw.trim()) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return null;
    }
    const members: TeamMember[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') {
        return null;
      }
      const o = item as Record<string, unknown>;
      const name = o.name;
      const confluencePageId = o.confluencePageId;
      if (typeof name !== 'string' || typeof confluencePageId !== 'string') {
        return null;
      }
      members.push({ name, confluencePageId });
    }
    return members;
  } catch {
    return null;
  }
}

async function ensureSummaries(team: TeamMember[]): Promise<{
  summaries: TeamMemberSummary[];
  errors: FetchError[];
}> {
  const errors: FetchError[] = [];

  const results = await Promise.all(
    team.map(async (member) => {
      const cached = summaryCache.get(member.name);
      if (cached) {
        return cached;
      }
      try {
        const page = await getPageContent(member.confluencePageId);
        const summarized = await summarizeConfluencePage(
          page.body,
          member.name,
        );
        const summary: TeamMemberSummary = {
          name: member.name,
          weekOf: summarized.weekOf,
          confluenceUrl: page.webUrl,
          weekly: summarized.weekly,
        };
        summaryCache.set(member.name, summary);
        return summary;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(`[summaries] Failed for ${member.name}:`, message);
        errors.push({ name: member.name, error: message });
        return null;
      }
    }),
  );

  const summaries = results.filter((x): x is TeamMemberSummary => x !== null);
  return { summaries, errors };
}

export function createApiRouter(): Router {
  const router = Router();

  router.get('/summaries', async (req, res) => {
    const team = parseTeamQuery(req.query.team);
    if (!team) {
      res
        .status(400)
        .json({ error: 'Invalid or missing team query param (JSON array)' });
      return;
    }
    const { summaries, errors } = await ensureSummaries(team);
    res.json({ summaries, ...(errors.length ? { errors } : {}) });
  });

  router.get('/summary/:name', async (req, res) => {
    const name = decodeURIComponent(req.params.name);
    const pageId =
      typeof req.query.pageId === 'string' ? req.query.pageId.trim() : '';

    const cached = summaryCache.get(name);
    if (cached) {
      res.json(cached);
      return;
    }

    if (!pageId) {
      res
        .status(400)
        .json({ error: 'pageId query param required when not cached' });
      return;
    }

    try {
      const page = await getPageContent(pageId);
      const summarized = await summarizeConfluencePage(page.body, name);
      const summary: TeamMemberSummary = {
        name,
        weekOf: summarized.weekOf,
        confluenceUrl: page.webUrl,
        weekly: summarized.weekly,
      };
      summaryCache.set(name, summary);
      res.json(summary);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[summary] Failed for ${name}:`, message);
      res.status(502).json({ error: message });
    }
  });

  router.post('/summaries/refresh', async (req, res) => {
    clearSummaryCache();
    const body = req.body as { team?: unknown } | undefined;
    const team =
      body?.team && Array.isArray(body.team)
        ? parseTeamQuery(JSON.stringify(body.team))
        : null;

    if (!team || team.length === 0) {
      res.json({ cleared: true, summaries: [] });
      return;
    }

    const { summaries, errors } = await ensureSummaries(team);
    res.json({
      cleared: true,
      summaries,
      ...(errors.length ? { errors } : {}),
    });
  });

  return router;
}
