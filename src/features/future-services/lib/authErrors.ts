/** Turns Supabase Auth errors into messages a customer can act on. */
export function authMessage(e: { message?: string; status?: number; code?: string } | null | undefined): string {
  const m = (e?.message ?? "").toLowerCase(); const c = e?.code ?? "";
  if (c === "invalid_credentials" || m.includes("invalid login")) return "The email or password is incorrect.";
  if (c === "email_not_confirmed" || m.includes("not confirmed")) return "Please confirm your email address first. Check your inbox for the confirmation link.";
  if (c === "user_already_exists" || m.includes("already registered")) return "An account with this email already exists. Try signing in instead.";
  if (c === "weak_password" || m.includes("password should")) return "Choose a stronger password: at least 8 characters, with letters and numbers.";
  if (c === "same_password" || m.includes("different from the old")) return "Choose a password that is different from your current one.";
  if (c === "over_email_send_rate_limit" || c === "over_request_rate_limit" || m.includes("rate limit") || e?.status === 429) return "Too many attempts. Please wait a few minutes and try again.";
  if (c === "signup_disabled" || m.includes("signups not allowed")) return "New registrations are currently closed.";
  if (c === "user_banned" || m.includes("banned")) return "This account has been suspended. Please contact support.";
  if (c === "validation_failed" || m.includes("unable to validate email") || m.includes("invalid format")) return "Enter a valid email address.";
  if (e?.status === 0 || m.includes("fetch") || m.includes("network")) return "Could not reach the server. Check your connection and try again.";
  if (m.includes("session missing") || m.includes("expired") || c === "otp_expired") return "This link has expired or was already used. Request a new one.";
  return "Something went wrong. Please try again.";
}

export function passwordProblem(p: string): string | null {
  if (p.length < 8) return "Use at least 8 characters.";
  if (!/[A-Za-z]/.test(p) || !/[0-9]/.test(p)) return "Include at least one letter and one number.";
  if (p.length > 72) return "Use 72 characters or fewer.";
  return null;
}
