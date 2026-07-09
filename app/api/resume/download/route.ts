import { NextResponse } from 'next/server'
import { createInsForgeServerClient } from '@/lib/insforge/server'

export async function GET() {
  const insforge = await createInsForgeServerClient()
  
  // 1. Check authentication
  const { data: { user }, error: userError } = await insforge.auth.getCurrentUser()
  
  if (userError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // 2. Fetch the user's profile to get the resume key
  const { data: profile, error: profileError } = await insforge.database
    .from('profiles')
    .select('resume_pdf_key')
    .eq('id', user.id)
    .single()

  if (profileError || !profile || !profile.resume_pdf_key) {
    return NextResponse.json({ error: 'No resume found' }, { status: 404 })
  }

  // 3. Download the file from storage
  const { data: fileBlob, error } = await insforge.storage
    .from('resumes')
    .download(profile.resume_pdf_key)

  if (error || !fileBlob) {
    console.error('Failed to download file from storage:', error)
    return NextResponse.json({ error: 'Failed to download resume' }, { status: 500 })
  }

  // 4. Return the file directly as an attachment
  const headers = new Headers()
  headers.set('Content-Type', 'application/pdf')
  headers.set('Content-Disposition', 'attachment; filename="resume.pdf"')

  return new NextResponse(fileBlob, {
    status: 200,
    headers,
  })
}
