import { PDFDocument, rgb } from 'pdf-lib';
import fs from 'fs';
import FormData from 'form-data';
import fetch from 'node-fetch';

async function createAndUpload() {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([600, 800]);
  
  page.drawText('John Doe', { x: 50, y: 750, size: 24, color: rgb(0, 0, 0) });
  page.drawText('johndoe@example.com | 555-0100', { x: 50, y: 720, size: 12, color: rgb(0, 0, 0) });
  page.drawText('Experience:', { x: 50, y: 680, size: 16, color: rgb(0, 0, 0) });
  page.drawText('- Built a full stack application using React and Node.js', { x: 50, y: 650, size: 12, color: rgb(0, 0, 0) });

  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync('dummy.pdf', pdfBytes);
  console.log('Created dummy.pdf');

  const formData = new FormData();
  formData.append('resume', fs.createReadStream('dummy.pdf'));
  
  console.log('Sending dummy.pdf to local API...');
  
  try {
    const response = await fetch('http://localhost:5000/api/ai/parse-resume', {
        method: 'POST',
        body: formData,
        headers: {
             ...formData.getHeaders(),
             'authorization': 'Bearer TEST_TOKEN_BYPASS'
        }
    });

    const data = await response.text();
    console.log('Server Response HTTP:', response.status);
    console.log(data);
  } catch (err) {
      console.error(err);
  }
}

createAndUpload();
