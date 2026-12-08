const CLIENT_ID = "44b4347cc03f43e2ad4b6898e0c0a33d";
const REDIRECT_URI = "http://127.0.0.1:1420/callback";
const SCOPES = "user-read-currently-playing user-read-playback-state user-modify-playback-state";

function randomString(length: number) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => (byte % 36).toString(36)).join("");
}

async function challenge(verifier: string) {
  const data = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function login() {
  const verifier = randomString(64);
  sessionStorage.setItem("spotify_verifier", verifier);
  const params = new URLSearchParams({ client_id: CLIENT_ID, response_type: "code", redirect_uri: REDIRECT_URI, scope: SCOPES, code_challenge_method: "S256", code_challenge: await challenge(verifier) });
  window.location.href = `https://accounts.spotify.com/authorize?${params}`;
}

export async function finishLogin() {
  const code = new URLSearchParams(window.location.search).get("code");
  const verifier = sessionStorage.getItem("spotify_verifier");
  if (!code || !verifier) return false;
  const response = await fetch("https://accounts.spotify.com/api/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: CLIENT_ID, grant_type: "authorization_code", code, redirect_uri: REDIRECT_URI, code_verifier: verifier }) });
  if (!response.ok) throw new Error("Spotify login failed");
  const token = await response.json();
  localStorage.setItem("spotify_token", JSON.stringify({ ...token, expires_at: Date.now() + token.expires_in * 1000 }));
  window.history.replaceState({}, "", "/");
  return true;
}

export function isSpotifyConnected() { const token = localStorage.getItem("spotify_token"); return Boolean(token); }
