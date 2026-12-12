/** Tiny GitHub GraphQL/REST client with timeouts and retries (Node >= 20 fetch). */

const API = 'https://api.github.com';
const USER_AGENT = 'profile-forge (+https://github.com/einfachlucaa/profile-forge)';

export class GitHubError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'GitHubError';
  }
}

export interface ClientOptions {
  token?: string;
  timeoutMs?: number;
  retries?: number;
  fetchImpl?: typeof fetch;
}

const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

export class GitHubClient {
  private readonly token?: string;
  private readonly timeoutMs: number;
  private readonly retries: number;
  private readonly fetchImpl: typeof fetch;

  constructor(options: ClientOptions = {}) {
    this.token = options.token;
    this.timeoutMs = options.timeoutMs ?? 20_000;
    this.retries = options.retries ?? 3;
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  get authenticated(): boolean {
    return Boolean(this.token);
  }

  private async request(url: string, init: RequestInit): Promise<Response> {
    let lastError: unknown;
    for (let attempt = 0; attempt <= this.retries; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      try {
        const res = await this.fetchImpl(url, {
          ...init,
          signal: controller.signal,
          headers: {
            'User-Agent': USER_AGENT,
            Accept: 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
            ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
            ...(init.headers ?? {}),
          },
        });
        // Retry on rate limits and transient server errors.
        if (res.status === 429 || res.status >= 500) {
          lastError = new GitHubError(`GitHub responded with HTTP ${res.status}`, res.status);
          const retryAfter = Number(res.headers.get('retry-after'));
          await sleep(
            Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 800 * 2 ** attempt,
          );
          continue;
        }
        return res;
      } catch (err) {
        lastError = err;
        await sleep(800 * 2 ** attempt);
      } finally {
        clearTimeout(timer);
      }
    }
    throw lastError instanceof Error ? lastError : new GitHubError(String(lastError));
  }

  async graphql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
    if (!this.token) throw new GitHubError('A token is required for the GraphQL API');
    const res = await this.request(`${API}/graphql`, {
      method: 'POST',
      body: JSON.stringify({ query, variables }),
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok)
      throw new GitHubError(`GraphQL request failed with HTTP ${res.status}`, res.status);
    const json = (await res.json()) as { data?: T; errors?: { message: string; type?: string }[] };
    if (json.errors?.length && !json.data) {
      throw new GitHubError(`GraphQL error: ${json.errors.map((e) => e.message).join('; ')}`);
    }
    if (!json.data) throw new GitHubError('GraphQL response did not contain data');
    return json.data;
  }

  /** Downloads a binary resource (e.g. the avatar) and returns it as a data URI. */
  async dataUri(url: string, maxBytes = 300_000): Promise<string | undefined> {
    const res = await this.request(url, { method: 'GET', headers: { Accept: 'image/*' } });
    if (!res.ok) return undefined;
    const type = res.headers.get('content-type') ?? 'image/png';
    if (!/^image\/(png|jpeg|gif|webp)$/.test(type.split(';')[0] ?? '')) return undefined;
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.byteLength > maxBytes) return undefined;
    return `data:${type.split(';')[0]};base64,${buffer.toString('base64')}`;
  }
}
