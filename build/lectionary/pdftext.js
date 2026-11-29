// usage: osascript -l JavaScript pdftext.js in.pdf  -> prints the PDF's text (PDFKit)
ObjC.import('PDFKit');
function run(argv) {
  const url = $.NSURL.fileURLWithPath(argv[0]);
  const doc = $.PDFDocument.alloc.initWithURL(url);
  if (!doc || doc.isNil()) return 'cannot open ' + argv[0];
  const out = [];
  for (let i = 0; i < doc.pageCount; i++) {
    const p = doc.pageAtIndex(i);
    out.push('=====PAGE ' + (i + 1) + '\n' + ObjC.unwrap(p.string));
  }
  return out.join('\n');
}
