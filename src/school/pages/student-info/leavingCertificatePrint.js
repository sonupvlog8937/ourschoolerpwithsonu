import * as XLSX from 'xlsx';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];

const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

const numToWords = (n) => {
  const num = Number(n);
  if (!Number.isFinite(num) || num <= 0) return '';
  if (num < 20) return ONES[num];
  if (num < 100) return `${TENS[Math.floor(num / 10)]}${num % 10 ? ` ${ONES[num % 10]}` : ''}`;
  if (num < 1000) return `${ONES[Math.floor(num / 100)]} Hundred${num % 100 ? ` ${numToWords(num % 100)}` : ''}`;
  if (num < 10000) return `${ONES[Math.floor(num / 1000)]} Thousand${num % 1000 ? ` ${numToWords(num % 1000)}` : ''}`;
  return String(num);
};

export const fmtDateCompact = (val) => {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getDate()}-${d.getMonth() + 1}-${d.getFullYear()}`;
};

export const fmtDateDash = (val) => {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}-${mm}-${d.getFullYear()}`;
};

export const fmtDateTime = (val) => {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${dd}-${mm}-${d.getFullYear()} ${hh}:${mi}`;
};

export const dateWithWords = (val) => {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  const day = d.getDate();
  const month = MONTHS[d.getMonth()];
  const year = d.getFullYear();
  return `${day}-${d.getMonth() + 1}-${year} (${numToWords(day)} ${month} ${numToWords(year)})`;
};

const esc = (v) => String(v ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const removeMovedFooterFields = (text = '') => String(text)
  .replace(/Date\s+of\s+Issue\s*:?\s*(?:_{2,}|\.{2,}|\b\d{1,2}[-/]\d{1,2}[-/]\d{2,4}\b)?/gi, '')
  .replace(/School\s+Seal/gi, '')
  .replace(/<([a-z][\w-]*)(?:\s[^>]*)?>\s*<\/\1>/gi, '')
  .replace(/(?:<br\s*\/?>\s*){2,}/gi, '<br/>')
  .replace(/^(?:<br\s*\/?>\s*)+|(?:<br\s*\/?>\s*)+$/gi, '');

export const printLeavingCertificate = (cert, school = {}, template = null) => {
  if (!cert) return;
  const schoolName = school.name || 'SCHOOL';
  const schoolAddr = school.schoolInfoAddress ?? school.address ?? '';
  const schoolEmail = school.email || '';
  const schoolPhone = school.phone || '';
  const logoHtml = school.logo
    ? `<img src="${esc(school.logo)}" class="logo" alt="Logo" />`
    : `<div class="logo-fallback">${esc((school.shortCode || schoolName.slice(0, 2)).toUpperCase())}</div>`;
  const showLogo = template?.showLogo !== false;
  const visibleLogoHtml = showLogo ? logoHtml : '';
  const signatoryName = template?.signatoryName || 'Signature of Principal';
  const signatoryDesignation = template?.signatoryDesignation || '(with date & school seal)';
  const distinctSignatoryDesignation = String(signatoryName).trim().toLowerCase() === String(signatoryDesignation).trim().toLowerCase()
    ? ''
    : signatoryDesignation;
  const replacePlaceholders = (text = '') => {
    const values = {
      studentName: cert.studentName,
      fatherName: cert.fatherName,
      motherName: cert.motherName,
      admissionNo: cert.admissionNo,
      certificateNo: cert.certificateNo,
      className: cert.className,
      section: cert.section,
      dateOfBirth: fmtDateDash(cert.dateOfBirth),
      dateOfIssue: fmtDateDash(cert.dateOfIssue),
      schoolName,
      session: cert.session,
    };
    return String(text).replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key) => esc(values[key] ?? ''));
  };
  const templateHeader = replacePlaceholders(template?.headerText || '');
  const templateBody = replacePlaceholders(removeMovedFooterFields(template?.bodyTemplate || ''));
  const templateFooter = replacePlaceholders(removeMovedFooterFields(template?.footerText || ''));
  const paperSize = template?.paperSize === 'Letter' ? 'letter' : 'A4';
  const orientation = template?.orientation === 'Landscape' ? 'landscape' : 'portrait';

  const row1 = (label, val) => `
    <div class="row-single">
      <div class="lbl">${label}</div>
      <div class="colon">:</div>
      <div class="val">${esc(val)}</div>
    </div>`;

  const row2 = (l1, v1, l2, v2) => `
    <div class="row-pair">
      <div class="pair-col">
        <div class="lbl">${l1}</div>
        <div class="colon">:</div>
        <div class="val">${esc(v1)}</div>
      </div>
      <div class="pair-col">
        <div class="lbl">${l2}</div>
        <div class="colon">:</div>
        <div class="val">${esc(v2)}</div>
      </div>
    </div>`;

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>School Leaving Certificate - ${esc(cert.certificateNo || cert.studentName)}</title>
  <style>
    @page { size: ${paperSize} ${orientation}; margin: 12mm 14mm; }
    * { box-sizing: border-box; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111827; margin: 0; font-size: 11.5px; line-height: 1.4; }
    .hdr { display: flex; align-items: center; gap: 14px; border-bottom: 1.5px solid #111827; padding-bottom: 10px; margin-bottom: 10px; }
    .logo { width: 64px; height: 64px; object-fit: contain; flex-shrink: 0; }
    .logo-fallback { width: 62px; height: 62px; border-radius: 50%; border: 2px solid #92400e; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 18px; color: #92400e; flex-shrink: 0; }
    .hdr-center { flex: 1; text-align: center; padding-right: 64px; }
    .hdr-center h1 { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: 0.4px; text-transform: uppercase; }
    .hdr-center p { margin: 2px 0; font-size: 11px; color: #1f2937; }

    .title-bar { display: flex; justify-content: space-between; align-items: baseline; margin: 8px 0 12px; }
    .title-bar .side { font-size: 11.5px; min-width: 150px; }
    .title-bar .side b { font-weight: 700; }
    .title-bar .side.right { text-align: right; }
    .title-bar h2 { margin: 0; font-size: 15.5px; font-weight: 800; text-align: center; }

    .meta-grid { display: grid; grid-template-columns: 1fr 1.25fr 1fr; gap: 6px 12px; margin-bottom: 12px; font-size: 11.2px; }
    .meta-cell { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .meta-cell b { font-weight: 700; }

    .rows { display: flex; flex-direction: column; gap: 6.5px; }
    .row-single { display: flex; align-items: flex-start; gap: 8px; }
    .row-single .lbl { width: 225px; flex-shrink: 0; font-weight: 700; }
    .row-single .colon { width: 10px; flex-shrink: 0; font-weight: 700; }
    .row-single .val { flex: 1; font-weight: 500; word-break: break-word; }

    .row-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .pair-col { display: flex; align-items: flex-start; gap: 6px; }
    .pair-col .lbl { width: 175px; flex-shrink: 0; font-weight: 700; }
    .pair-col .colon { width: 8px; flex-shrink: 0; font-weight: 700; }
    .pair-col .val { flex: 1; font-weight: 500; word-break: break-word; }

    .certificate-footer { display: grid; grid-template-columns: 1fr 1fr 1fr; align-items: end; gap: 12px; margin-top: 38px; break-inside: avoid; }
    .issue-date { font-size: 11.2px; font-weight: 700; }
    .seal-box { min-height: 58px; display: flex; align-items: flex-end; justify-content: center; font-size: 11.2px; font-weight: 700; }
    .sign-box { text-align: center; min-width: 195px; }
    .sign-img { max-height: 44px; max-width: 160px; object-fit: contain; display: block; margin: 0 auto 4px; }
    .sign-lbl { font-weight: 700; font-size: 11.2px; line-height: 1.35; }
  </style>
</head>
<body>
  <div class="hdr">
    ${visibleLogoHtml}
    <div class="hdr-center">
      <h1>${esc(schoolName)}</h1>
      ${schoolAddr ? `<p>${esc(schoolAddr)}</p>` : ''}
      ${schoolEmail ? `<p>Email : ${esc(schoolEmail)}</p>` : ''}
      ${schoolPhone ? `<p>Ph : ${esc(schoolPhone)}</p>` : ''}
    </div>
  </div>

  ${templateHeader ? `<div style="text-align:center;font-weight:700;margin:8px 0">${templateHeader}</div>` : ''}

  <div class="title-bar">
    <div class="side"><b>Sl. No.:</b> &nbsp;${esc(cert.slNo)}</div>
    <h2>School Leaving/Transfer Certificate</h2>
    <div class="side right"><b>Apaar ID:</b> &nbsp;${esc(cert.apaarId)}</div>
  </div>

  <div class="meta-grid">
    <div class="meta-cell"><b>UDISE No.:</b> ${esc(cert.udiseNo)}</div>
    <div class="meta-cell"><b>School Code:</b> ${esc(cert.schoolCode)}</div>
    <div class="meta-cell"><b>Board Reg. No.:</b> ${esc(cert.boardRegNo)}</div>
    <div class="meta-cell"><b>TC No.:</b> ${esc(cert.certificateNo)}</div>
    <div class="meta-cell"><b>Admission No.:</b> ${esc(cert.admissionNo)}</div>
    <div class="meta-cell"><b>Board Roll No.:</b> ${esc(cert.boardRollNo)}</div>
  </div>

  <div class="rows">
    ${row1('1. Name of Student', cert.studentName)}
    ${row1("2. Mother's Name", cert.motherName)}
    ${row1("3. Father's/Guardian's Name", cert.fatherName)}
    ${row1('4. Date of Birth (in Christian Era) according to admission register', dateWithWords(cert.dateOfBirth))}
    ${row1('5. Religion', cert.religion)}
    ${row2('6. Nationality', cert.nationality, '7. Category', cert.category)}
    ${row2('8. Whether the Candidate belongs to SC/ST/OBC/EBC', cert.belongsToReserved, '9. Gender', cert.gender)}
    ${row2('10. Date of first admission in the school', fmtDateCompact(cert.firstAdmissionDate), '11. Class of first admission in the school', cert.firstAdmissionClass)}
    ${row2('12. Whether Failed, if so once/twice in the same Class', cert.whetherFailed, '13. Class in which the pupil last studied', cert.lastStudiedClass)}
    ${row2('14. School/Board annual examination last taken with result', cert.lastExamResult, '15. Whether Qualified for promotion to the higher class if so, to which class', cert.qualifiedForPromotion)}
    ${row2('16. Month upto which the student has paid school dues', cert.duesPaidUpto, '17. Any Fee Concession availed of.', cert.feeConcessionAvailed)}
    ${row1('18. If so, the nature of Concession', cert.feeConcessionNature)}
    ${row2('19. Total number of Working Days in the academic session', cert.totalWorkingDays, '20. Total number of working days student present in the school', cert.totalPresentDays)}
    ${row1('21. Subjects Studied', cert.subjectsStudied)}
    ${row1('22. Whether NCC cadet/Boy Scout/Girl Scout (details)', cert.nccScoutDetail)}
    ${row1('23. Extra curricular activities', cert.extraCurricular)}
    ${row1('24. General Conduct/Character', cert.generalConduct)}
    ${row1('25. Reasons for leaving school', cert.reason)}
    ${row2('26. Date of application for certificate', fmtDateCompact(cert.dateOfApplication), '27. Date of issue of certificate', fmtDateCompact(cert.dateOfIssue))}
    ${row1('28. Any other Remarks', cert.remarks)}
  </div>

  ${templateBody ? `<div style="margin-top:12px;text-align:justify">${templateBody}</div>` : ''}
  ${templateFooter ? `<div style="margin-top:10px;text-align:center">${templateFooter}</div>` : ''}

  <div class="certificate-footer">
    <div class="issue-date">Date of Issue: ${esc(fmtDateDash(cert.dateOfIssue))}</div>
    <div class="seal-box">School Seal</div>
    <div class="sign-box">
      ${school.principalSignature ? `<img src="${esc(school.principalSignature)}" class="sign-img" alt="Principal Signature" />` : ''}
      <div class="sign-lbl">${esc(signatoryName)}${distinctSignatoryDesignation ? `<br/>${esc(distinctSignatoryDesignation)}` : ''}</div>
    </div>
  </div>
</body>
</html>`;

  const w = window.open('', '_blank', 'width=940,height=760');
  if (!w) return;
  w.document.open();
  w.document.write(html);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 350);
};

export const exportLeavingCertificatesExcel = (rows = [], filename = 'school_leaving_certificate_report.xlsx') => {
  const sheetRows = rows.map((r, i) => ({
    'S.No': i + 1,
    'Certificate No': r.certificateNo || '',
    'Sl. No': r.slNo || '',
    Username: r.username || '',
    Name: r.studentName || '',
    'Admission No': r.admissionNo || '',
    Class: r.className || '',
    Section: r.section || '',
    Session: r.session || '',
    'Date of Issue': fmtDateDash(r.dateOfIssue),
    'Date of Leaving': fmtDateDash(r.dateOfLeaving),
    Reason: r.reason || '',
    'Issued By': r.issuedBy || '',
    'Record Created': fmtDateTime(r.createdAt),
  }));
  const ws = XLSX.utils.json_to_sheet(sheetRows);
  ws['!cols'] = [
    { wch: 6 }, { wch: 16 }, { wch: 12 }, { wch: 14 }, { wch: 24 }, { wch: 15 },
    { wch: 12 }, { wch: 10 }, { wch: 13 }, { wch: 14 }, { wch: 14 }, { wch: 28 },
    { wch: 18 }, { wch: 18 },
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Leaving Certificates');
  XLSX.writeFile(wb, filename);
};
