import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs'
const doc = await getDocument({data:new Uint8Array((await import('node:fs')).readFileSync('yakap.pdf')),verbosity:0}).promise
for (let i=1; i<=doc.numPages;i++){
 const pg=await doc.getPage(i),t=(await pg.getTextContent()).items.map(j=>j.str).join(' ')
 if(i===1) console.log(t.slice(0,450))
 for (let match of t.matchAll(/(?:DOCTORS.{1,5}PRESCRIPT|DPI CLIN|TGP,? BREN)/ig))console.log(i,t.slice(match.index-70,match.index+235))
}

