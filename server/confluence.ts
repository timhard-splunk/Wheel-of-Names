function getBaseUrl(): string {
  const raw = process.env.JIRA_BASE_URL?.trim() ?? '';
  return raw.replace(/\/$/, '');
}

function getAuthHeader(): string {
  const email = process.env.JIRA_USER_EMAIL?.trim();
  const token = process.env.JIRA_API_TOKEN?.trim();
  if (!email || !token) {
    throw new Error('JIRA_USER_EMAIL and JIRA_API_TOKEN must be set');
  }
  const credentials = Buffer.from(`${email}:${token}`, 'utf8').toString(
    'base64',
  );
  return `Basic ${credentials}`;
}

function extractBodyText(body: unknown): string {
  if (typeof body === 'string') {
    return body;
  }
  if (!body || typeof body !== 'object') {
    return '';
  }
  const record = body as Record<string, unknown>;
  for (const key of ['storage', 'view', 'atlas_doc_format'] as const) {
    const nested = record[key];
    if (nested && typeof nested === 'object' && 'value' in nested) {
      return String((nested as { value: unknown }).value ?? '');
    }
  }
  return '';
}

export async function getPageContent(
  pageId: string,
): Promise<{ body: string; title: string; webUrl: string }> {
  const baseUrl = getBaseUrl();
  if (!baseUrl) {
    throw new Error('JIRA_BASE_URL must be set');
  }

  const url = new URL(
    `${baseUrl}/wiki/api/v2/pages/${encodeURIComponent(pageId)}`,
  );
  url.searchParams.set('body-format', 'storage');

  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      Authorization: getAuthHeader(),
    },
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`Confluence ${response.status}: ${text.slice(0, 500)}`);
  }

  const data = (await response.json()) as {
    title?: string;
    body?: unknown;
  };

  const title = typeof data.title === 'string' ? data.title : '';
  const body = extractBodyText(data.body);

  const spaceKey = process.env.CONFLUENCE_SPACE_KEY?.trim() ?? '';
  const webUrl = spaceKey
    ? `${baseUrl}/wiki/spaces/${encodeURIComponent(spaceKey)}/pages/${encodeURIComponent(pageId)}`
    : `${baseUrl}/wiki/pages/viewpage.action?pageId=${encodeURIComponent(pageId)}`;

  return { body, title, webUrl };
}
