import { NextResponse } from 'next/server'
import { createInsForgeServerClient } from '@/lib/insforge/server'
import { GoogleGenAI, Type, Schema } from '@google/genai'

export const maxDuration = 60; // Allow up to 60 seconds for LLM + API fetching

export async function POST(request: Request) {
  try {
    const { jobTitle, location } = await request.json()

    if (!jobTitle || !location) {
      return NextResponse.json({ error: 'Job title and location are required' }, { status: 400 })
    }

    const insforge = await createInsForgeServerClient()
    const { data: { user }, error: userError } = await insforge.auth.getCurrentUser()

    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user profile
    const { data: profile, error: profileError } = await insforge.database
      .from('profiles')
      .select('current_title, experience_level, years_experience, skills, work_experience')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      return NextResponse.json({ error: 'Profile not found. Please complete your profile first.' }, { status: 400 })
    }

    // Create agent_run record
    const { data: run, error: runError } = await insforge.database
      .from('agent_runs')
      .insert({
        user_id: user.id,
        status: 'running',
        job_title_searched: jobTitle,
        location_searched: location,
      })
      .select()
      .single()

    if (runError || !run) {
      return NextResponse.json({ error: 'Failed to initialize agent run' }, { status: 500 })
    }

    // Call JSearch API
    const rapidApiKey = process.env.RAPIDAPI_KEY
    if (!rapidApiKey) {
      // Update run to failed
      await insforge.database.from('agent_runs').update({ status: 'failed' }).eq('id', run.id)
      return NextResponse.json({ error: 'JSearch API is not configured. Missing RAPIDAPI_KEY in environment.' }, { status: 500 })
    }

    const query = encodeURIComponent(`${jobTitle} in ${location}`)
    // JSearch deprecated /search on RapidAPI; the gateway 404s that path before it ever
    // reaches JSearch's backend. /search-v2 is the current endpoint (same job fields,
    // but results are nested under data.jobs instead of a flat data array).
    const jsearchUrl = `https://jsearch.p.rapidapi.com/search-v2?query=${query}&page=1&num_pages=1`
    
    const jsearchRes = await fetch(jsearchUrl, {
      method: 'GET',
      headers: {
        'x-rapidapi-key': rapidApiKey,
        'x-rapidapi-host': 'jsearch.p.rapidapi.com'
      }
    })

    if (!jsearchRes.ok) {
      const errorBody = await jsearchRes.text()
      console.error('JSearch API Error:', jsearchRes.status, errorBody)
      await insforge.database.from('agent_runs').update({ status: 'failed' }).eq('id', run.id)
      return NextResponse.json({ error: `Failed to fetch jobs from JSearch API (status ${jsearchRes.status})` }, { status: 500 })
    }

    const jsearchData = await jsearchRes.json()
    const jobs = jsearchData.data?.jobs || []

    if (jobs.length === 0) {
      await insforge.database.from('agent_runs').update({ status: 'completed', jobs_found: 0, completed_at: new Date().toISOString() }).eq('id', run.id)
      return NextResponse.json({ success: true, count: 0, message: 'No jobs found for this search.' })
    }

    // Take top 10 jobs to fit in LLM context reasonably
    const topJobs = jobs.slice(0, 10).map((job: any) => ({
      job_id: job.job_id,
      title: job.job_title,
      company: job.employer_name,
      location: `${job.job_city || ''}, ${job.job_state || ''}, ${job.job_country || ''}`.replace(/^[,\s]+|[,\s]+$/g, ''),
      salary: job.job_min_salary ? `$${job.job_min_salary} - $${job.job_max_salary}` : 'Est. Unavailable',
      job_type: job.job_employment_type || 'Unknown',
      description: job.job_description || '',
      apply_url: job.job_apply_link || job.employer_website,
      employer_logo: job.employer_logo
    }))

    // Batch Score Jobs with Gemini.
    // IMPORTANT: AI scoring is best-effort — the real jobs from JSearch are the primary
    // value, so a missing key or a quota/rate-limit error must NOT fail the whole search.
    // On any AI failure we fall through with an empty scoreMap; each job then gets a
    // neutral fallback score below and the jobs still get saved and shown.
    const scoreMap = new Map()
    let aiScored = false          // did we successfully score with the LLM?
    let aiSkippedReason = ''      // user-facing note when scoring is skipped

    const geminiApiKey = process.env.GEMINI_API_KEY
    if (!geminiApiKey) {
      aiSkippedReason = 'AI scoring skipped (GEMINI_API_KEY not configured).'
    } else {
      try {
        const ai = new GoogleGenAI({ apiKey: geminiApiKey })

        const responseSchema: Schema = {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              job_id: { type: Type.STRING },
              match_score: { type: Type.INTEGER, description: "Score from 0 to 100 based on fit" },
              match_reason: { type: Type.STRING, description: "A concise paragraph explaining why this job is or isn't a fit" },
              matched_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
              missing_skills: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        }

        const prompt = `
You are an expert technical recruiter AI. Your job is to score a list of job postings against a candidate's profile.
Evaluate how well the candidate's skills, experience level, and background match each job's requirements.

CANDIDATE PROFILE:
${JSON.stringify(profile, null, 2)}

JOB POSTINGS:
${JSON.stringify(topJobs.map((j: any) => ({ job_id: j.job_id, title: j.title, company: j.company, description: j.description.substring(0, 800) })), null, 2)}

For EACH job in the list, provide:
1. match_score (0-100)
2. match_reason (1 short paragraph)
3. matched_skills (array of skills the candidate has that the job requires)
4. missing_skills (array of skills the job requires that the candidate lacks)

Return exactly an array of JSON objects matching the schema provided, one for each job.
`

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: responseSchema,
          }
        })

        if (!response.text) {
          throw new Error("Empty AI response.")
        }

        const scoredResults = JSON.parse(response.text)
        for (const result of scoredResults) {
          scoreMap.set(result.job_id, result)
        }
        aiScored = true
      } catch (aiError: any) {
        // Log the full error server-side, but keep going with unscored jobs.
        console.error('AI scoring failed (continuing without scores):', aiError?.message || aiError)
        // Detect quota/rate-limit (HTTP 429) to give the user an actionable message.
        const msg = String(aiError?.message || '')
        aiSkippedReason = msg.includes('429') || msg.toUpperCase().includes('RESOURCE_EXHAUSTED')
          ? 'AI scoring skipped — Gemini quota exceeded. Jobs saved without match scores.'
          : 'AI scoring skipped due to an AI error. Jobs saved without match scores.'
      }
    }

    // Coerce the AI's match_score into a valid 0-100 INTEGER. The Gemini schema declares
    // an integer, but the model sometimes returns a float (e.g. 85.5) or a string, which
    // Postgres rejects ("invalid input syntax for type integer") and fails the WHOLE batch
    // insert. Round + clamp so one odd value can't drop every job for the search.
    const toIntScore = (raw: any): number => {
      const n = Math.round(Number(raw))
      if (!Number.isFinite(n)) return 50 // unparseable → neutral fallback
      return Math.min(100, Math.max(0, n))
    }

    // Ensure a value is a plain array of strings (skills columns are TEXT[]).
    const toStringArray = (raw: any): string[] =>
      Array.isArray(raw) ? raw.map((s) => String(s)) : []

    // Prepare records for jobs table.
    // When AI scoring was skipped/failed, fall back to a neutral score so jobs still show;
    // the match_reason explains why there's no real score rather than implying a bad fit.
    const fallbackReason = aiScored
      ? "AI scoring was unavailable for this specific job."
      : "Not yet scored — AI matching was unavailable for this search."
    const dbJobs = topJobs.map((job: any) => {
      const scoring = scoreMap.get(job.job_id) || {
        match_score: 50,
        match_reason: fallbackReason,
        matched_skills: [],
        missing_skills: []
      }

      return {
        run_id: run.id,
        user_id: user.id,
        source: 'search',
        source_url: job.apply_url, // For fallback
        external_apply_url: job.apply_url,
        title: job.title,
        company: job.company,
        location: job.location,
        salary: job.salary,
        job_type: job.job_type,
        about_role: job.description.substring(0, 1000), // Trim if too long, or store full
        match_score: toIntScore(scoring.match_score),
        match_reason: scoring.match_reason,
        matched_skills: toStringArray(scoring.matched_skills),
        missing_skills: toStringArray(scoring.missing_skills)
      }
    })

    // Insert into DB
    const { error: insertError } = await insforge.database
      .from('jobs')
      .insert(dbJobs)

    if (insertError) {
      // Surface the real Postgres/PostgREST error instead of a generic message so the
      // actual cause (constraint, RLS, column mismatch) is visible for debugging.
      console.error('Insert Error (full):', JSON.stringify(insertError, null, 2))
      await insforge.database.from('agent_runs').update({ status: 'failed' }).eq('id', run.id)
      const detail = insertError.message || JSON.stringify(insertError)
      return NextResponse.json({ error: `Failed to save jobs to database: ${detail}` }, { status: 500 })
    }

    // Complete run
    await insforge.database.from('agent_runs').update({ 
      status: 'completed', 
      jobs_found: dbJobs.length,
      completed_at: new Date().toISOString()
    }).eq('id', run.id)

    // Tailor the success message depending on whether AI scoring ran.
    const message = aiScored
      ? `Found and scored ${dbJobs.length} jobs.`
      : `Found ${dbJobs.length} jobs. ${aiSkippedReason}`
    return NextResponse.json({ success: true, count: dbJobs.length, aiScored, message })

  } catch (error: any) {
    console.error('Agent API Error:', error)
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}
