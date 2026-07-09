import { extractText, getDocumentProxy } from 'unpdf';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

async function test() {
  // Create a new PDFDocument
  const pdfDoc = await PDFDocument.create();
  const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  
  const page = pdfDoc.addPage();
  const { width, height } = page.getSize();
  page.drawText('This is a test PDF document for unpdf extraction. It needs to be more than fifty characters to pass the length check that we have in the codebase.', {
    x: 50,
    y: height - 4 * 10,
    size: 20,
    font: timesRomanFont,
    color: rgb(0, 0.53, 0.71),
  });
  
  const pdfBytes = await pdfDoc.save();
  
  // Extract
  const pdf = await getDocumentProxy(pdfBytes);
  const extracted = await extractText(pdf, { mergePages: true });
  
  console.log('Extracted type:', typeof extracted);
  console.log('Extracted value:', extracted);
}

test().catch(console.error);
