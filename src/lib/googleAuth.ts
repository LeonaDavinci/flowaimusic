/* Google OAuth 2.0 (Authorization Code) — server only.
   Credentials reused from the BuzzyAI workbench project. */

const DEFAULT_CLIENT_ID =
  "241786199897-k6a3on9fim2r337krhrlciojqappra0f.apps.googleusercontent.com";
const DEFAULT_REDIRECT_URI = "https://www.flowaimusic.com/api/auth/google/callback";

export function googleConfig(redirectUri?: string) {
  return {
    clientId: String(process.env.GOOGLE_CLIENT_ID || DEFAULT_CLIENT_ID).trim(),
    clientSecret: String(process.env.GOOGLE_CLIENT_SECRET || "").trim(),
    /* The callback must match the host the visitor is actually on. An env
       value left over from local development (localhost) would make Google
       reject every production sign-in with redirect_uri_mismatch. */
    redirectUri: String(redirectUri || process.env.GOOGLE_REDIRECT_URI || DEFAULT_REDIRECT_URI).trim(),
    tokenUrl: String(process.env.GOOGLE_TOKEN_URL || "https://oauth2.googleapis.com/token").trim(),
    userInfoUrl: String(
      process.env.GOOGLE_USERINFO_URL || "https://www.googleapis.com/oauth2/v3/userinfo",
    ).trim(),
  };
}

export function googleConfigured(): boolean {
  const cfg = googleConfig();
  return Boolean(cfg.clientId && cfg.clientSecret && cfg.redirectUri);
}

export function buildGoogleAuthUrl(state: string, redirectUri?: string): string {
  const cfg = googleConfig(redirectUri);
  const params = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: cfg.redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
    access_type: "online",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeGoogleCode(
  code: string,
  redirectUri?: string,
): Promise<{ access_token: string }> {
  const cfg = googleConfig(redirectUri);
  if (!cfg.clientSecret) throw new Error("Google sign-in is not configured on this server.");
  const res = await fetch(cfg.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: String(code || ""),
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      redirect_uri: cfg.redirectUri,
      grant_type: "authorization_code",
    }).toString(),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.access_token) {
    /* Carry Google's machine-readable error (invalid_client, invalid_grant,
       redirect_uri_mismatch, ...) so the callback can surface the cause. */
    throw Object.assign(
      new Error(
        data?.error_description || data?.error || `Google token exchange failed (HTTP ${res.status}).`,
      ),
      { code: String(data?.error || `http_${res.status}`) },
    );
  }
  return data;
}

export type GoogleProfile = {
  sub: string;
  email: string;
  emailVerified: boolean;
  name: string;
  givenName: string;
  familyName: string;
  picture: string;
  locale: string;
};

export async function fetchGoogleProfile(accessToken: string): Promise<GoogleProfile> {
  const cfg = googleConfig();
  const res = await fetch(cfg.userInfoUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.sub) {
    const detail = typeof data?.error === "object" ? data?.error?.message : data?.error_description;
    throw Object.assign(new Error(detail || `Could not read your Google profile (HTTP ${res.status}).`), {
      code: `userinfo_http_${res.status}`,
    });
  }
  return {
    sub: String(data.sub),
    email: String(data.email || "").toLowerCase().trim(),
    emailVerified: data.email_verified === true,
    name: String(data.name || ""),
    givenName: String(data.given_name || ""),
    familyName: String(data.family_name || ""),
    picture: String(data.picture || ""),
    locale: String(data.locale || ""),
  };
}
