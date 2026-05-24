/**
 * Custom offline client-side HTML to Word Document exporter.
 * Encapsulates the HTML content in Office XML metadata so Microsoft Word parses it with correct encoding and styles.
 */
export function exportToWord(filename: string, htmlContent: string) {
  const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' 
        xmlns:w='urn:schemas-microsoft-com:office:word' 
        xmlns='http://www.w3.org/TR/REC-html40'>
        <head>
        <meta charset="utf-8">
        <title>${filename}</title>
        <!--[if gte mso 9]>
        <xml>
        <w:WordDocument>
        <w:View>Print</w:View>
        <w:Zoom>100</w:Zoom>
        <w:DoNotOptimizeForBrowser/>
        </w:WordDocument>
        </xml>
        <![endif]-->
        <style>
          @page {
            size: 8.5in 11in; /* US Letter / A4 */
            margin: 1.0in 1.0in 1.0in 1.0in;
          }
          body {
            font-family: "Times New Roman", Times, serif;
            font-size: 12pt;
            line-height: 1.5;
            color: #000000;
          }
          h1, h2, h3, h4 {
            font-family: "Times New Roman", Times, serif;
            font-weight: bold;
            color: #000000;
            margin-top: 12pt;
            margin-bottom: 6pt;
          }
          h1 { font-size: 16pt; text-align: center; }
          h2 { font-size: 14pt; }
          h3 { font-size: 13pt; }
          table {
            border-collapse: collapse;
            width: 100%;
            margin: 12pt 0;
            font-size: 11pt;
          }
          table, th, td {
            border: 1px solid #000000;
          }
          th {
            background-color: #f2f2f2;
            font-weight: bold;
            text-align: center;
            padding: 6px;
          }
          td {
            padding: 6px;
            vertical-align: top;
          }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .font-bold { font-weight: bold; }
          .no-border, .no-border td {
            border: none !important;
          }
          .dotted-line {
            border-bottom: 1px dotted #333;
          }
          .signature-section {
            margin-top: 30pt;
            width: 100%;
          }
        </style>
        </head>
        <body>`;
        
  const footer = `</body></html>`;
  
  const fullHtml = header + htmlContent + footer;
  const blob = new Blob(['\ufeff' + fullHtml], {
    type: 'application/msword;charset=utf-8'
  });
  
  const url = URL.createObjectURL(blob);
  const tempLink = document.createElement('a');
  tempLink.href = url;
  tempLink.download = `${filename}.doc`;
  document.body.appendChild(tempLink);
  tempLink.click();
  document.body.removeChild(tempLink);
  URL.revokeObjectURL(url);
}
