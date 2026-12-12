export const submissionTypes = ["News summary", "Article", "Opinion", "Educational content", "Video link", "Correction or tip"] as const;
// News and video contributions must say where the information came from.
export const sourceRequired = new Set<string>(["News summary", "Video link"]);

export type SubmissionInput = {
  contributor_name: string; contributor_email: string; submission_type: string;
  title: string; content: string; source_url: string | null;
};

const clean = (v: unknown, max: number) => String(v ?? "").replace(/\u0000/g, "").trim().slice(0, max);

export function parseSubmission(raw: unknown): { value: SubmissionInput } | { error: string } | { spam: true } {
  if (!raw || typeof raw !== "object") return { error: "Invalid request." };
  const b = raw as Record<string, unknown>;
  // Hidden "website" field: people never see it, simple bots fill it in.
  if (clean(b.website, 200)) return { spam: true };
  const name = clean(b.name, 100), email = clean(b.email, 254).toLowerCase();
  const type = clean(b.type, 40), title = clean(b.title, 180), content = clean(b.content, 12000);
  if (!name || !email || !type || !title || !content) return { error: "Please complete all required fields." };
  if (b.consent !== "yes") return { error: "Please confirm the good-faith statement." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: "Please enter a valid email address." };
  if (!(submissionTypes as readonly string[]).includes(type)) return { error: "Please choose a contribution type." };
  if (title.length < 5) return { error: "The headline is too short." };
  if (content.length < 30 || String(b.content).trim().length > 12000) return { error: "Content must be between 30 and 12,000 characters." };
  if ((content.match(/https?:\/\//gi) ?? []).length > 5) return { error: "Please include at most 5 links in the text." };
  let source: string | null = null;
  const rawSource = clean(b.source_url, 1000);
  if (rawSource) {
    try {
      const u = new URL(rawSource);
      if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error();
      source = u.toString();
    } catch { return { error: "Please enter a valid source link starting with http:// or https://." }; }
  } else if (sourceRequired.has(type)) {
    return { error: `${type} submissions need a link to the original source.` };
  }
  return { value: { contributor_name: name, contributor_email: email, submission_type: type, title, content, source_url: source } };
}
