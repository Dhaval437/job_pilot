import { generatePdfBuffer } from './lib/pdf';
import { ResumeDocument } from './components/resume/ResumeDocument';
import React from 'react';
import fs from 'fs';

async function test() {
  console.log('Testing PDF generation...');
  try {
    const data = {
      summary: "Test summary",
      workExperience: [],
      education: [],
      skills: ["React"]
    };
    const header = {
      full_name: "John Doe",
      email: "john@example.com",
      phone: "123-456-7890",
      location: "NY"
    };
    const element = React.createElement(ResumeDocument, { data, header });
    console.log('Element created.');
    const buffer = await generatePdfBuffer(element);
    console.log('Buffer generated:', buffer.length, 'bytes');
    fs.writeFileSync('test.pdf', buffer);
    console.log('Saved to test.pdf');
  } catch (e) {
    console.error('Error:', e);
  }
}

test();
