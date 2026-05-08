import { google } from "googleapis";

export function createGoogleOAuth2Client() {
  const clientId = process.env.GOOGLE_CLIENT_ID ?? "";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET ?? "";
  const baseUrl = process.env.NEXTAUTH_URL ?? process.env.VERCEL_URL ?? "";

  // NEXTAUTH_URL should be like https://your-domain
  const redirectUri =
    baseUrl.startsWith("http")
      ? `${baseUrl}/api/auth/callback/google`
      : `https://${baseUrl}/api/auth/callback/google`;

  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

