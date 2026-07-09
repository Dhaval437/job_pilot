'use server'

import { createInsForgeServerClient } from '@/lib/insforge/server'
import { generateResumeContent } from './ai'
import { generatePdfBuffer } from '@/lib/pdf'
import { ResumeDocument } from '@/components/resume/ResumeDocument'
import React from 'react'
import { revalidatePath } from 'next/cache'

export async function generateResumeAction() {
  const insforge = await createInsForgeServerClient()
  const { data: { user }, error: userError } = await insforge.auth.getCurrentUser()
  
  if (userError || !user) {
    throw new Error('User not authenticated')
  }

  console.log('Generating resume for user:', user.id)

  // 1. Fetch user's profile
  console.log('Fetching profile...')
  const { data: profile, error: profileError } = await insforge.database
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (profileError) {
    console.error('Profile fetch error:', profileError)
    if (profileError.code === 'PGRST116') {
      throw new Error('Profile not found. Please fill out and save your profile first.')
    }
    throw new Error(`Could not fetch profile: ${profileError.message}`)
  }

  if (!profile) {
    throw new Error('Profile not found. Please fill out and save your profile first.')
  }

  if (!profile.is_complete) {
    throw new Error('Profile must be complete before generating a resume')
  }

  // 2. Generate resume content with AI
  console.log('Calling AI to generate resume content...')
  const { data: generatedData, success } = await generateResumeContent(profile)
  console.log('AI Generation finished. Success:', success)
  
  if (!success || !generatedData) {
    throw new Error('Failed to generate resume content via AI')
  }

  // 3. Prepare header data
  const headerData = {
    full_name: profile.full_name || '',
    email: profile.email || '',
    phone: profile.phone || '',
    location: profile.location || '',
    linkedin_url: profile.linkedin_url || '',
    portfolio_url: profile.portfolio_url || ''
  }

  // 4. Render PDF to Buffer
  console.log('Rendering PDF to Buffer...')
  const pdfElement = React.createElement(ResumeDocument, { data: generatedData, header: headerData })
  const buffer = await generatePdfBuffer(pdfElement)
  console.log('PDF rendered successfully. Buffer size:', buffer.length)

  // 5. Remove existing resume if one exists
  console.log('Removing old resume if exists...')
  if (profile.resume_pdf_key) {
    const { error: removeError } = await insforge.storage
      .from('resumes')
      .remove(profile.resume_pdf_key)
      
    if (removeError) {
      console.warn('Failed to remove old resume, continuing with upload anyway:', removeError)
    }
  }

  // 6. Upload new resume
  console.log('Uploading new resume...')
  const timestamp = new Date().getTime()
  const newKey = `${user.id}/resume_gen_${timestamp}.pdf`

  // Wrap the buffer in a standard Web API File object.
  // Next.js's underlying fetch properly reads the `.size` property from File objects.
  const pdfFile = new File([new Uint8Array(buffer)], 'resume.pdf', { type: 'application/pdf' })

  const { error: uploadError } = await insforge.storage
    .from('resumes')
    .upload(newKey, pdfFile)
  
  console.log('Upload finished. Error:', uploadError)

  if (uploadError) {
    throw new Error('Failed to upload generated resume: ' + uploadError.message)
  }

  // 7. Get public URL
  const { data: urlData } = insforge.storage
    .from('resumes')
    .getPublicUrl(newKey)

  if (!urlData) {
    throw new Error('Failed to get public URL for the generated resume')
  }
  const publicUrl = urlData.publicUrl

  // 8. Update profile with new URL and Key
  const { error: updateError } = await insforge.database
    .from('profiles')
    .update({
      resume_pdf_url: publicUrl,
      resume_pdf_key: newKey,
    })
    .eq('id', user.id)

  if (updateError) {
    throw new Error('Failed to update profile with new resume')
  }

  revalidatePath('/profile')
  return { success: true, url: publicUrl }
}
