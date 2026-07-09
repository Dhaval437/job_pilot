'use server'

import { createInsForgeServerClient } from '@/lib/insforge/server'
import { revalidatePath } from 'next/cache'

export async function saveProfile(data: any) {
  const insforge = await createInsForgeServerClient()
  const { data: { user }, error: userError } = await insforge.auth.getCurrentUser()

  if (userError || !user) {
    throw new Error('User not found')
  }

  const missingFields: string[] = []
  
  // Check required fields
  if (!data.full_name) missingFields.push('Full Name')
  if (!data.phone) missingFields.push('Phone')
  if (!data.location) missingFields.push('Location')
  if (!data.current_title) missingFields.push('Job Title')
  if (!data.experience_level) missingFields.push('Experience Level')
  if (data.years_experience === null || data.years_experience === undefined || data.years_experience === "") missingFields.push('Years of Experience')
  if (!data.remote_preference) missingFields.push('Remote Preference')
  if (!data.skills || data.skills.length === 0) missingFields.push('Skills')
  
  if (!data.work_experience || data.work_experience.length === 0 || !data.work_experience.some((w: any) => w.company?.trim() || w.title?.trim())) {
    missingFields.push('Work Experience')
  }
  
  if (!data.education || data.education.length === 0 || !data.education.some((e: any) => e.institution?.trim() || e.field?.trim())) {
    missingFields.push('Education')
  }
  if (!data.job_titles_seeking || data.job_titles_seeking.length === 0) missingFields.push('Job Titles Seeking')

  const totalFields = 11
  const completedFields = totalFields - missingFields.length
  const completionPercentage = Math.round((completedFields / totalFields) * 100)
  const isComplete = missingFields.length === 0

  const { error } = await insforge.database
    .from('profiles')
    .upsert({
      id: user.id,
      ...data,
      is_complete: isComplete,
      completion_percentage: completionPercentage,
      missing_fields: missingFields,
      updated_at: new Date().toISOString()
    })

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/profile')
  return { success: true }
}

export async function uploadResume(formData: FormData) {
  const insforge = await createInsForgeServerClient()
  const { data: { user }, error: userError } = await insforge.auth.getCurrentUser()
  
  if (userError || !user) {
    throw new Error('User not found')
  }

  const file = formData.get('resume') as File
  if (!file) throw new Error('No file provided')

  const filePath = `${user.id}/resume.pdf`

  // Try to delete any existing file first so we can re-upload
  try {
    await insforge.storage.from('resumes').remove(filePath)
  } catch {
    // File may not exist yet — that's fine
  }

  const { data, error } = await insforge.storage
    .from('resumes')
    .upload(filePath, file)

  if (error) {
    console.error('Storage upload error:', error)
    throw new Error(error.message)
  }

  if (!data) {
    throw new Error('Upload succeeded but no data returned')
  }

  // Save both url and key as per SDK docs
  const resumeUrl = data.url
  const resumeKey = data.key

  // Update profile with both url and key
  const { error: profileError } = await insforge.database
    .from('profiles')
    .upsert({
      id: user.id,
      resume_pdf_url: resumeUrl,
      resume_pdf_key: resumeKey,
      updated_at: new Date().toISOString()
    })
    
  if (profileError) {
    console.error('Profile update error:', profileError)
    throw new Error(profileError.message)
  }

  revalidatePath('/profile')
  return { success: true, url: resumeUrl, key: resumeKey }
}
