import "server-only";
import { SITE_URL } from "./format";

/**
 * "Continue with Google" (OpenID Connect, authorization-code flow with PKCE).
 * Needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET from a Google Cloud OAuth client with the
 * redirect URI {SITE_URL}/api/auth/google/callback. Without them the button is hidden.
 */
export const googleEnabled = () => !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const GOOGLE_STATE_COOKIE = "ap_google";
export const googleRedirectUri = (origin = SITE_URL) => `${origin}/api/auth/google/callback`;

export function googleAuthUrl(opts: { state: string; nonce: string; codeChallenge: string; redirectUri: string }) {
  const u = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  u.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: opts.redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state: opts.state,
    nonce: opts.nonce,
    code_challenge: opts.codeChallenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  return u.toString();
}

export type GoogleProfile = { sub: string; email: string; name: string };

/** Swaps the one-time code for Google's ID token and checks it was issued to us, for this login attempt. */
export async function googleProfileFromCode(code: string, verifier: string, nonce: string, redirectUri: string): Promise<GoogleProfile> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
      code_verifier: verifier,
    }),
  });
  if (!res.ok) throw new Error(`Google token exchange failed: ${res.status}`);
  const { id_token } = (await res.json()) as { id_token?: string };
  if (!id_token) throw new Error("Google returned no ID token");
  // The token came straight from Google over TLS, so its claims can be read without re-checking the signature
  // (OpenID Connect Core 3.1.3.7); we still check who it is for, who issued it, expiry and the nonce.
  const claims = JSON.parse(Buffer.from(id_token.split(".")[1], "base64url").toString("utf8")) as {
    iss: string; aud: string; exp: number; nonce?: string; sub: string; email?: string; email_verified?: boolean; name?: string;
  };
  if (claims.aud !== process.env.GOOGLE_CLIENT_ID) throw new Error("Google token audience mismatch");
  if (claims.iss !== "https://accounts.google.com" && claims.iss !== "accounts.google.com") throw new Error("Google token issuer mismatch");
  if (claims.exp * 1000 < Date.now()) throw new Error("Google token expired");
  if (claims.nonce !== nonce) throw new Error("Google token nonce mismatch");
  if (!claims.email || claims.email_verified !== true) throw new Error("Google email not verified");
  return { sub: claims.sub, email: claims.email.toLowerCase(), name: claims.name?.trim() || claims.email.split("@")[0] };
}
