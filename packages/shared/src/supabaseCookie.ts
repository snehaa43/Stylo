const BASE64URL_ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

const MAX_CHUNK_SIZE = 3000;

/**
 * Pure UTF-8 -> Base64URL encoder that works identically in React Native
 * (Hermes), Node.js, and browsers without depending on Node Buffer.
 */
export function encodeBase64Url(input: string): string {
  const bytes: number[] = [];
  for (let i = 0; i < input.length; i++) {
    let codePoint = input.charCodeAt(i);
    if (codePoint >= 0xd800 && codePoint <= 0xdbff && i + 1 < input.length) {
      const next = input.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        codePoint = 0x10000 + ((codePoint - 0xd800) << 10) + (next - 0xdc00);
        i++;
      }
    }
    if (codePoint < 0x80) {
      bytes.push(codePoint);
    } else if (codePoint < 0x800) {
      bytes.push(0xc0 | (codePoint >> 6), 0x80 | (codePoint & 0x3f));
    } else if (codePoint < 0x10000) {
      bytes.push(
        0xe0 | (codePoint >> 12),
        0x80 | ((codePoint >> 6) & 0x3f),
        0x80 | (codePoint & 0x3f)
      );
    } else {
      bytes.push(
        0xf0 | (codePoint >> 18),
        0x80 | ((codePoint >> 12) & 0x3f),
        0x80 | ((codePoint >> 6) & 0x3f),
        0x80 | (codePoint & 0x3f)
      );
    }
  }

  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i] ?? 0;
    const b1 = bytes[i + 1];
    const b2 = bytes[i + 2];

    const c0 = b0 >> 2;
    const c1 = ((b0 & 0x03) << 4) | ((b1 ?? 0) >> 4);
    out += BASE64URL_ALPHABET[c0] ?? "";
    out += BASE64URL_ALPHABET[c1] ?? "";

    if (b1 !== undefined) {
      const c2 = ((b1 & 0x0f) << 2) | ((b2 ?? 0) >> 6);
      out += BASE64URL_ALPHABET[c2] ?? "";
    }
    if (b2 !== undefined) {
      const c3 = b2 & 0x3f;
      out += BASE64URL_ALPHABET[c3] ?? "";
    }
  }
  return out;
}

export function extractSupabaseProjectRef(supabaseUrl: string): string | null {
  try {
    const parsed = new URL(supabaseUrl);
    const host = parsed.hostname;
    const firstLabel = host.split(".")[0];
    return firstLabel && firstLabel.length > 0 ? firstLabel : null;
  } catch {
    return null;
  }
}

export interface MinimalSupabaseSession {
  access_token: string;
  refresh_token: string;
  expires_in?: number;
  expires_at?: number;
  token_type?: string;
  user?: Record<string, unknown>;
}

/**
 * Encodes a mobile Supabase session into the exact cookie header format
 * expected by `@supabase/ssr`'s `createServerClient` so React Native can call
 * Stylo's existing unmodified Next.js `/api/*` Route Handlers securely.
 */
export function buildSupabaseSsrCookieHeader(
  supabaseUrl: string,
  session: MinimalSupabaseSession
): string | null {
  const projectRef = extractSupabaseProjectRef(supabaseUrl);
  if (!projectRef) return null;

  const cookieName = `sb-${projectRef}-auth-token`;
  const payload = JSON.stringify({
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    token_type: session.token_type ?? "bearer",
    expires_in: session.expires_in ?? 3600,
    expires_at: session.expires_at,
    user: session.user,
  });

  const encoded = `base64-${encodeBase64Url(payload)}`;
  if (encoded.length <= MAX_CHUNK_SIZE) {
    return `${cookieName}=${encoded}`;
  }

  const chunks: string[] = [];
  for (let offset = 0, idx = 0; offset < encoded.length; offset += MAX_CHUNK_SIZE, idx++) {
    chunks.push(`${cookieName}.${idx}=${encoded.slice(offset, offset + MAX_CHUNK_SIZE)}`);
  }
  return chunks.join("; ");
}
