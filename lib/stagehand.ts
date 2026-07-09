import { Stagehand } from "@browserbasehq/stagehand";

// Thrown when the browser/LLM keys aren't set, so the research route can distinguish
// "not configured" (skip the browser, synthesize from job + profile only) from a genuine
// runtime failure.
export class BrowserNotConfiguredError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BrowserNotConfiguredError";
  }
}

// Initialise a Stagehand v3 session on Browserbase for company research. Gemini drives
// extraction — the rest of the app runs on Gemini (Features 07/10) and its key is funded,
// unlike the OpenAI account. The caller owns the session lifecycle and must always call
// stagehand.close() (in a finally) so the Browserbase session is released.
export async function createResearchBrowser(): Promise<Stagehand> {
  const apiKey = process.env.BROWSERBASE_API_KEY;
  const projectId = process.env.BROWSERBASE_PROJECT_ID;
  const geminiApiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || !projectId || !geminiApiKey) {
    throw new BrowserNotConfiguredError(
      "BROWSERBASE_API_KEY, BROWSERBASE_PROJECT_ID, and GEMINI_API_KEY must all be set for browser research."
    );
  }

  const stagehand = new Stagehand({
    env: "BROWSERBASE",
    apiKey,
    projectId,
    // 2-minute session cap — enough for a homepage + up to 3 sub-pages, and a hard ceiling
    // so a stuck page can never leave a Browserbase session running indefinitely.
    browserbaseSessionCreateParams: { projectId, timeout: 120 },
    // provider/model format required by Stagehand v3; the apiKey flows to the AI SDK
    // Google provider (verified against LLMProvider.toAISDKClientOptions).
    model: { modelName: "google/gemini-2.5-flash", apiKey: geminiApiKey },
    disablePino: true,
    verbose: 0,
  });

  await stagehand.init();
  return stagehand;
}
