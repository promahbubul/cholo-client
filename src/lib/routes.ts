import type { Role } from "./types";

// Each role has its own dashboard
export function dashboardPath(role: Role) {
  return `/dashboard/${role}`;
}

// The ?redirect= value comes from the URL, so anyone can put anything there.
// Only allow paths on our own site: "/dashboard/owner" yes, "https://evil.com" or
// "//evil.com" no. Otherwise a phishing link could log you in and then send you
// to a fake site (an "open redirect").
export function safeRedirect(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return null;
  }
  return value;
}

// Where to send the user so they come back to this exact page after logging in
export function loginUrl(returnTo: string) {
  return `/login?redirect=${encodeURIComponent(returnTo)}`;
}
