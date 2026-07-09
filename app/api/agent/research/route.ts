import { NextResponse } from "next/server";
import { z } from "zod";
import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import { createResearchBrowser, BrowserNotConfiguredError } from "@/lib/stagehand";
import type { CompanyResearch } from "@/types";

// Raised when the AI provider returns a quota/rate-limit error, so the route can surface an
// actionable message instead of a generic 500 (mirrors the find route's handling).
class AiQuotaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiQuotaError";
  }
}

// Detect Gemini quota/rate-limit failures (HTTP 429 / RESOURCE_EXHAUSTED).
function isQuotaError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error);
  return msg.includes("429") || msg.toUpperCase().includes("RESOURCE_EXHAUSTED");
}

// The route awaits the Browserbase crawl synchronously, so the serverless function must
// stay alive for the whole session. 300s covers a homepage + 3 sub-pages plus synthesis.
// (On Vercel Hobby this is capped at 60s — the crawl then times out and the route falls
// back to synthesis from job + profile, which is the designed graceful degradation.)
export const maxDuration = 300;

// Job-board hosts a redirect can land on — never a company's real homepage, so we fall
// back to deriving the domain from the company name instead.
const JOB_BOARD_HOSTS = [
  "linkedin.com",
  "indeed.com",
  "glassdoor.com",
  "ziprecruiter.com",
  "monster.com",
  "dice.com",
  "lever.co",
  "greenhouse.io",
  "workable.com",
  "jsearch",
  "rapidapi.com",
];

// Zod schema for the homepage extraction (matches library-docs.md company research pattern).
const homepageSchema = z.object({
  oneLiner: z.string().describe("What the company does in one sentence"),
  productSummary: z.string().describe("What they build/sell and who it's for"),
  signals: z
    .array(z.string())
    .describe("Funding, notable customers, scale, mission, recent news"),
  pageLinks: z
    .array(
      z.object({
        url: z.string(),
        kind: z.enum([
          "about",
          "careers",
          "blog",
          "engineering",
          "product",
          "team",
          "other",
        ]),
      })
    )
    .describe("Internal links worth visiting"),
});

// Zod schema for each sub-page extraction.
const subPageSchema = z.object({
  keyPoints: z.array(z.string()),
  technologies: z
    .array(z.string())
    .describe("Specific languages, frameworks, tools, platforms"),
  valuesOrCulture: z
    .array(z.string())
    .describe("Stated values, working style, team norms"),
  notable: z
    .array(z.string())
    .describe("Customers, funding, scale, projects, awards"),
});

type HomepageData = z.infer<typeof homepageSchema>;
type SubPageData = z.infer<typeof subPageSchema>;

type CompanyResearchRaw = {
  homepage: HomepageData;
  subPages: SubPageData[];
  sources: string[];
};

// Derive the company's homepage URL. First follow the apply link's redirects to the real
// employer page and strip it down to the root domain; if that lands on a job board or
// fails, fall back to guessing from the company name.
async function deriveHomepageUrl(
  applyUrl: string | null,
  company: string | null
): Promise<string> {
  const fallback = (): string => {
    const clean = (company ?? "")
      .replace(/\s*(Inc\.?|LLC|Ltd\.?|Corp\.?|Co\.?).*$/i, "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    return clean ? `https://www.${clean}.com` : "";
  };

  if (!applyUrl) return fallback();

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(applyUrl, {
      redirect: "follow",
      signal: controller.signal,
    });
    clearTimeout(timeout);

    const host = new URL(res.url).hostname.toLowerCase();
    if (JOB_BOARD_HOSTS.some((board) => host.includes(board))) {
      return fallback();
    }
    // Strip subdomain to the registrable root (e.g. jobs.stripe.com -> stripe.com).
    const rootDomain = host.split(".").slice(-2).join(".");
    return `https://${rootDomain}`;
  } catch {
    return fallback();
  }
}

// Run the Browserbase + Stagehand crawl. Best-effort: any failure logs and returns null so
// the caller synthesizes from job + profile alone. Never throws to the route.
async function runBrowserResearch(
  homepageUrl: string
): Promise<CompanyResearchRaw | null> {
  if (!homepageUrl) return null;

  let stagehand: Awaited<ReturnType<typeof createResearchBrowser>> | null = null;
  try {
    stagehand = await createResearchBrowser();
    const page = await stagehand.context.newPage(homepageUrl);
    await page.waitForLoadState("domcontentloaded", 15000).catch(() => {});

    const homepage = await stagehand.extract(
      "This is a company's homepage. Capture what the company actually does, who it's for, and any concrete signals (funding, customers, scale, mission, recent launches). Then find the internal links most worth visiting to research them as an employer.",
      homepageSchema
    );

    // Empty homepage → wrong site or parked domain. Bail to synthesis-only.
    if (!homepage.oneLiner && !homepage.productSummary) {
      return null;
    }

    // Prefer substance pages over careers/other; visit at most 3.
    const priority: Record<string, number> = {
      about: 0,
      engineering: 1,
      product: 2,
      blog: 3,
      team: 4,
      careers: 5,
      other: 6,
    };
    const subPageLinks = [...(homepage.pageLinks ?? [])]
      .filter((link) => {
        try {
          return new URL(link.url, homepageUrl).hostname.includes(
            new URL(homepageUrl).hostname
          );
        } catch {
          return false;
        }
      })
      .sort((a, b) => (priority[a.kind] ?? 9) - (priority[b.kind] ?? 9))
      .slice(0, 3);

    const subPages: SubPageData[] = [];
    const sources: string[] = [homepageUrl];

    for (const link of subPageLinks) {
      try {
        const absolute = new URL(link.url, homepageUrl).toString();
        const subPage = stagehand.context.activePage();
        if (!subPage) break;
        await subPage.goto(absolute, { timeoutMs: 20000 });
        await subPage.waitForLoadState("domcontentloaded", 15000).catch(() => {});
        const data = await stagehand.extract(
          "Extract substance that helps a candidate understand this company before applying: what they do, their values and how they work, the specific technologies and tools they use, notable projects or customers, and how the team operates. Ignore nav, footers, cookie banners, and generic marketing copy.",
          subPageSchema
        );
        subPages.push(data);
        sources.push(absolute);
      } catch (subError) {
        // One bad sub-page must not abort the whole crawl.
        console.error("[agent/research] sub-page extract failed:", subError);
      }
    }

    return { homepage, subPages, sources };
  } catch (error) {
    if (error instanceof BrowserNotConfiguredError) {
      console.error("[agent/research] browser not configured:", error.message);
    } else {
      console.error("[agent/research] browser research failed:", error);
    }
    return null;
  } finally {
    // Always release the Browserbase session, even on failure.
    if (stagehand) {
      await stagehand.close().catch(() => {});
    }
  }
}

// JSON schema Gemini must return — the 9 dossier fields.
const dossierResponseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    companyOverview: { type: Type.STRING },
    techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
    culture: { type: Type.ARRAY, items: { type: Type.STRING } },
    whyThisRole: { type: Type.STRING },
    yourEdge: { type: Type.ARRAY, items: { type: Type.STRING } },
    gapsToAddress: { type: Type.ARRAY, items: { type: Type.STRING } },
    smartQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
    interviewPrep: { type: Type.ARRAY, items: { type: Type.STRING } },
    sources: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
};

// Gemini synthesis. Always returns a full dossier — even when research is null it works
// from the job posting and candidate profile alone. Throws AiQuotaError on 429 so the
// route can report it as an actionable message.
async function synthesizeDossier(
  geminiApiKey: string,
  research: CompanyResearchRaw | null,
  job: {
    title: string | null;
    company: string | null;
    about_role: string | null;
    matched_skills: string[] | null;
    missing_skills: string[] | null;
  },
  profile: {
    current_title: string | null;
    years_experience: number | null;
    experience_level: string | null;
    skills: string[] | null;
    work_experience: unknown;
  }
): Promise<CompanyResearch> {
  const ai = new GoogleGenAI({ apiKey: geminiApiKey });

  const systemPrompt = `You are a sharp career strategist preparing a candidate to apply for a specific role. You are given (a) research collected from the company's own website, (b) the job posting, and (c) the candidate's profile. Produce a concise, concrete briefing that gives this specific candidate an edge for this specific role.

Rules:
- Ground every company claim in the provided research or job posting. Never invent funding, customers, headcount, or facts. If research was thin, infer carefully from the job posting and say what's inferred.
- Be specific to THIS candidate. Connect their actual skills and past work to this company's stack, product, and values. No generic advice that would apply to anyone.
- Turn the candidate's missing skills into a strategy: how to frame the gap honestly and what adjacent experience to lean on.
- Talking points and questions must reference real things from the research, the kind of detail that signals the candidate did their homework.
- Keep every item tight: one or two sentences. No fluff.

Return ONLY valid JSON matching this shape:
{
  "companyOverview": string,
  "techStack": string[],
  "culture": string[],
  "whyThisRole": string,
  "yourEdge": string[],
  "gapsToAddress": string[],
  "smartQuestions": string[],
  "interviewPrep": string[],
  "sources": string[]
}`;

  const userPrompt = `COMPANY RESEARCH (from their website):
${research ? JSON.stringify({ homepage: research.homepage, subPages: research.subPages }) : "No website research was available — infer carefully from the job posting."}

JOB POSTING:
Title: ${job.title ?? "Unknown"}
Company: ${job.company ?? "Unknown"}
Description: ${job.about_role ?? "Not available"}
Matched skills (already computed): ${(job.matched_skills ?? []).join(", ")}
Missing skills (already computed): ${(job.missing_skills ?? []).join(", ")}

CANDIDATE PROFILE:
Current title: ${profile.current_title ?? "Unknown"}
Experience: ${profile.years_experience ?? "?"} years, level ${profile.experience_level ?? "?"}
Skills: ${(profile.skills ?? []).join(", ")}
Work history: ${JSON.stringify(profile.work_experience ?? [])}`;

  let content: string | undefined;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: dossierResponseSchema,
        temperature: 0.4,
      },
    });
    content = response.text;
  } catch (error) {
    if (isQuotaError(error)) {
      throw new AiQuotaError("Gemini quota exceeded.");
    }
    throw error;
  }

  if (!content) {
    throw new Error("Empty synthesis response from Gemini.");
  }

  const parsed: unknown = JSON.parse(content);
  const dossier = parsed as Partial<CompanyResearch>;

  // Normalise to the full dossier shape so the UI always has every field to render.
  const asArray = (v: unknown): string[] =>
    Array.isArray(v) ? v.map((s) => String(s)) : [];

  return {
    companyOverview: typeof dossier.companyOverview === "string" ? dossier.companyOverview : "",
    techStack: asArray(dossier.techStack),
    culture: asArray(dossier.culture),
    whyThisRole: typeof dossier.whyThisRole === "string" ? dossier.whyThisRole : "",
    yourEdge: asArray(dossier.yourEdge),
    gapsToAddress: asArray(dossier.gapsToAddress),
    smartQuestions: asArray(dossier.smartQuestions),
    interviewPrep: asArray(dossier.interviewPrep),
    // Prefer the real crawled sources over whatever the model echoes back.
    sources: research ? research.sources : asArray(dossier.sources),
  };
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body: unknown = await request.json();
    const jobId =
      typeof body === "object" && body !== null && "jobId" in body
        ? String((body as { jobId: unknown }).jobId)
        : "";

    if (!jobId) {
      return NextResponse.json(
        { success: false, error: "jobId is required" },
        { status: 400 }
      );
    }

    const insforge = await createInsForgeServerClient();
    const {
      data: { user },
      error: userError,
    } = await insforge.auth.getCurrentUser();

    if (userError || !user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Load the job, scoped to this user.
    const { data: job } = await insforge.database
      .from("jobs")
      .select(
        "id, title, company, about_role, matched_skills, missing_skills, external_apply_url, source_url"
      )
      .eq("id", jobId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!job) {
      return NextResponse.json(
        { success: false, error: "Job not found" },
        { status: 404 }
      );
    }

    // Load the candidate profile (research is tailored to them).
    const { data: profile } = await insforge.database
      .from("profiles")
      .select(
        "current_title, years_experience, experience_level, skills, work_experience"
      )
      .eq("id", user.id)
      .maybeSingle();

    const geminiApiKey = process.env.GEMINI_API_KEY;
    if (!geminiApiKey) {
      // Synthesis is the one hard requirement — without it we cannot produce a dossier.
      return NextResponse.json(
        {
          success: false,
          error: "Company research is not configured (missing GEMINI_API_KEY).",
        },
        { status: 500 }
      );
    }

    // Step 1 — best-effort browser research (skipped/null if Browserbase unset or fails).
    const homepageUrl = await deriveHomepageUrl(
      job.external_apply_url || job.source_url,
      job.company
    );
    const research = await runBrowserResearch(homepageUrl);

    // Step 2 — synthesis. Always produces a complete dossier. A quota error is reported as
    // an actionable message rather than a generic 500.
    let dossier: CompanyResearch;
    try {
      dossier = await synthesizeDossier(
        geminiApiKey,
        research,
        job,
        profile ?? {
          current_title: null,
          years_experience: null,
          experience_level: null,
          skills: null,
          work_experience: null,
        }
      );
    } catch (error) {
      if (error instanceof AiQuotaError) {
        return NextResponse.json(
          {
            success: false,
            error:
              "AI quota exceeded — Gemini rate limit hit. Please try again in a minute.",
          },
          { status: 429 }
        );
      }
      throw error;
    }

    // Step 3 — persist to the job row, scoped to this user.
    const { error: updateError } = await insforge.database
      .from("jobs")
      .update({ company_research: dossier })
      .eq("id", jobId)
      .eq("user_id", user.id);

    if (updateError) {
      console.error("[agent/research] failed to save dossier:", updateError);
      return NextResponse.json(
        { success: false, error: "Failed to save company research." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data: dossier });
  } catch (error) {
    console.error("[agent/research]", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
