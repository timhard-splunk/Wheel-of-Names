import { useCallback, useRef, useState } from 'react';

import type { TeamMember, TeamMemberSummary } from '../types/summary';

export function useSummaries(team: TeamMember[]): {
  summaries: Map<string, TeamMemberSummary>;
  loadingName: string | null;
  error: string | null;
  fetchSummary: (name: string) => void;
} {
  const [summaries, setSummaries] = useState<Map<string, TeamMemberSummary>>(
    () => new Map(),
  );
  const [loadingName, setLoadingName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inflightRef = useRef<string | null>(null);

  const teamRef = useRef(team);
  teamRef.current = team;

  const fetchSummary = useCallback((name: string) => {
    if (!name) return;

    setSummaries((prev) => {
      if (prev.has(name)) return prev;

      const member = teamRef.current.find((t) => t.name === name);
      if (!member) return prev;

      if (inflightRef.current === name) return prev;
      inflightRef.current = name;

      setLoadingName(name);
      setError(null);

      (async () => {
        try {
          const params = new URLSearchParams({
            pageId: member.confluencePageId,
          });
          const res = await fetch(
            `/api/summary/${encodeURIComponent(name)}?${params}`,
          );
          if (!res.ok) {
            const raw: unknown = await res.json().catch(() => ({}));
            const msg =
              raw &&
              typeof raw === 'object' &&
              'error' in raw &&
              typeof (raw as { error: unknown }).error === 'string'
                ? (raw as { error: string }).error
                : res.statusText;
            throw new Error(msg || `HTTP ${res.status}`);
          }
          const data = (await res.json()) as TeamMemberSummary;
          setSummaries((prev) => new Map(prev).set(name, data));
        } catch (e) {
          setError(e instanceof Error ? e.message : String(e));
        } finally {
          setLoadingName((cur) => (cur === name ? null : cur));
          inflightRef.current = null;
        }
      })();

      return prev;
    });
  }, []);

  return { summaries, loadingName, error, fetchSummary };
}
