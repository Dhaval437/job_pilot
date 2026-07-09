import { renderToBuffer } from '@react-pdf/renderer'
import React from 'react'

export async function generatePdfBuffer(element: React.ReactElement<any>): Promise<Buffer> {
  const buffer = await renderToBuffer(element)
  return buffer
}
