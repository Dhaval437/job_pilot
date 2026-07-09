'use server'

import { createInsForgeServerClient } from '@/lib/insforge/server'
import { GoogleGenAI, Type, Schema } from '@google/genai'

export async function extractProfileFromResume() {
  const insforge = await createInsForgeServerClient()
  const { data: { user }, error: userError } = await insforge.auth.getCurrentUser()
  
  if (userError || !user) {
    throw new Error('User not found')
  }

  // Get the stored resume key from the profile
  const { data: profile } = await insforge.database
    .from('profiles')
    .select('resume_pdf_key, resume_pdf_url')
    .eq('id', user.id)
    .single()

  const resumeKey = profile?.resume_pdf_key || `${user.id}/resume.pdf`

  if (!resumeKey && !profile?.resume_pdf_url) {
    throw new Error('No resume found. Please upload a resume first.')
  }

  // Download the user's resume from InsForge Storage using the key
  const { data: fileBlob, error: downloadError } = await insforge.storage
    .from('resumes')
    .download(resumeKey)

  if (downloadError || !fileBlob) {
    console.error('Download error:', downloadError)
    throw new Error('Could not download resume from storage. Please try uploading again.')
  }

  // Convert Blob to Base64
  const arrayBuffer = await fileBlob.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)
  const base64Data = buffer.toString('base64')

  // Initialize Gemini Client
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error('AI extraction is not configured')
  }
  
  const ai = new GoogleGenAI({ apiKey })

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      full_name: { type: Type.STRING },
      email: { type: Type.STRING },
      phone: { type: Type.STRING },
      location: { type: Type.STRING },
      linkedin_url: { type: Type.STRING },
      portfolio_url: { type: Type.STRING },
      current_title: { type: Type.STRING },
      experience_level: { type: Type.STRING, description: "junior, mid, senior, or lead" },
      years_experience: { type: Type.INTEGER },
      skills: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      },
      industries: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      },
      work_experience: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            company: { type: Type.STRING },
            title: { type: Type.STRING },
            startDate: { type: Type.STRING },
            endDate: { type: Type.STRING },
            current: { type: Type.BOOLEAN },
            responsibilities: { type: Type.STRING }
          }
        }
      },
      education: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            degree: { type: Type.STRING, description: "high_school, bachelors, masters, or phd" },
            field: { type: Type.STRING },
            institution: { type: Type.STRING },
            gradYear: { type: Type.STRING }
          }
        }
      }
    }
  }

  const prompt = `
You are an expert resume parser. Extract the following structured information from the provided PDF document.
For experience_level, choose between 'junior', 'mid', 'senior', 'lead'.
For degree, choose between 'high_school', 'bachelors', 'masters', 'phd'.
Be as accurate as possible. Do not invent information. If a field is missing, omit it or return an empty value.
`

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            {
              inlineData: {
                data: base64Data,
                mimeType: 'application/pdf'
              }
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      }
    })

    if (!response.text) {
      throw new Error("Failed to parse PDF document.")
    }

    const extractedData = JSON.parse(response.text)
    return { success: true, data: extractedData }
  } catch (err: any) {
    console.error("AI Extraction Error:", err)
    throw new Error(err.message || 'Failed to extract data from resume')
  }
}

export async function generateResumeContent(profileData: any) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error('AI extraction is not configured')
  }
  
  const ai = new GoogleGenAI({ apiKey })

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      summary: { type: Type.STRING, description: "A highly professional, ATS-friendly summary paragraph." },
      workExperience: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            company: { type: Type.STRING },
            title: { type: Type.STRING },
            date: { type: Type.STRING },
            bullets: {
              type: Type.ARRAY,
              items: { type: Type.STRING, description: "Action-oriented bullet points" }
            }
          }
        }
      },
      education: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            institution: { type: Type.STRING },
            degree: { type: Type.STRING },
            date: { type: Type.STRING }
          }
        }
      },
      skills: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  }

  const prompt = `
You are an expert executive resume writer. I will provide you with a user's profile data.
Your job is to rewrite this data into a highly professional, ATS-friendly resume format.
- Write a strong professional summary paragraph tailored to their current title and experience.
- For work experience, expand on their responsibilities and turn them into impactful, achievement-oriented bullet points (use action verbs).
- Ensure the tone is clean and professional throughout.
- Return ONLY valid JSON matching the schema.

PROFILE DATA:
${JSON.stringify(profileData, null, 2)}
`

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      }
    })

    if (!response.text) {
      throw new Error("Failed to generate resume content.")
    }

    const generatedData = JSON.parse(response.text)
    return { success: true, data: generatedData }
  } catch (err: any) {
    console.error("AI Generation Error:", err)
    throw new Error(err.message || 'Failed to generate resume content')
  }
}
