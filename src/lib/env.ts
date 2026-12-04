export function isMockAi(): boolean {
  const provider = (
    process.env.AI_PROVIDER ??
    process.env.NEXT_PUBLIC_AI_PROVIDER ??
    "mock"
  ).toLowerCase();
  if (provider === "mock") return true;
  if (provider === "openai" && process.env.OPENAI_API_KEY) return false;
  return true;
}

export function hasSupabaseConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export function getAiModeLabel(): "mock" | "openai" {
  return isMockAi() ? "mock" : "openai";
}

/** Client-safe: public flag only (never trusts missing secret as "openai") */
export function getPublicAiModeLabel(): "mock" | "openai" | "unknown" {
  const provider = (process.env.NEXT_PUBLIC_AI_PROVIDER ?? "mock").toLowerCase();
  if (provider === "openai") return "unknown"; // server must confirm key
  return "mock";
}
