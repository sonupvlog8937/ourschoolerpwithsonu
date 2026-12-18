const esc = (str = "") =>
  String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const num = (v) => Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const todayFormatted = () => {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getFullYear()}`;
};

function resolveTermsLabel(student, selectedTerms = []) {
  if (Array.isArray(selectedTerms) && selectedTerms.length > 0) {
    return selectedTerms.map((t) => t.label || t.value || t).join(", ");
  }
  if (Array.isArray(student?.matchedTerms) && student.matchedTerms.length > 0) {
    return student.matchedTerms.join(", ");
  }
  return "ALL TERMS";
}

function resolveNonZeroHeads(student, feeTypeColumns = []) {
  const map = student?.feeTypeBalances || {};
  const ordered = feeTypeColumns.length ? feeTypeColumns : Object.keys(map);
  return ordered
    .map((name) => ({ name, amount: Number(map[name]) || 0 }))
    .filter((item) => item.amount > 0);
}

function wrapHtmlDocument(title, css, bodyHtml) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${esc(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>${css}</style>
</head>
<body>${bodyHtml}</body>
</html>`;
}

function openPrintHtml(html) {
  const win = window.open("", "_blank", "width=920,height=740");
  if (!win) return false;
  win.document.write(html);
  win.document.close();
  setTimeout(() => {
    win.focus();
    win.print();
  }, 350);
  return true;
}

function schoolLogoHtml(school, size = 58) {
  if (school?.school_image) {
    return `<img src="${esc(school.school_image)}" alt="Logo" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;border:1.5px solid #cbd5e1;" />`;
  }
  const initials = String(school?.school_name || "SC")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || "")
    .join("")
    .toUpperCase();
  return `<div style="width:${size}px;height:${size}px;border-radius:50%;border:2px solid #334155;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:${Math.round(size * 0.32)}px;color:#1e293b;background:#f8fafc;">${esc(initials)}</div>`;
}

/* ─── FORMAT 1: Print Fee Demand Notice (2 per A4, Dual-Column Fee Table) ─── */
export function buildDemandNoticeStandardHtml({ school, students, feeTypeColumns, selectedTerms, note, noteInHindi }) {
  const dateStr = todayFormatted();
  const cleanNote = String(note || "").trim();

  const pages = [];
  for (let i = 0; i < students.length; i += 2) {
    const pair = students.slice(i, i + 2);
    const slipsHtml = pair
      .map((st) => {
        const heads = resolveNonZeroHeads(st, feeTypeColumns);
        const rows = [];
        for (let r = 0; r < heads.length; r += 2) {
          const left = heads[r];
          const right = heads[r + 1];
          rows.push(`<tr>
            <td>${esc(left.name)}</td>
            <td class="num">${num(left.amount)}</td>
            <td>${right ? esc(right.name) : ""}</td>
            <td class="num">${right ? num(right.amount) : ""}</td>
          </tr>`);
        }

        const termsText = resolveTermsLabel(st, selectedTerms);
        const classSec = [st.className, st.section].filter(Boolean).join("/") || "-";

        return `<div class="slip">
          <div class="top-row">
            <div class="logo-col">${schoolLogoHtml(school, 60)}</div>
            <div class="school-col">
              <div class="school-name">${esc(school?.school_name || "SCHOOL")}</div>
              ${school?.address ? `<div class="school-sub">${esc(school.address)}</div>` : ""}
              <div class="school-meta">
                ${school?.email ? `<div>Email: ${esc(school.email)}</div>` : ""}
                ${school?.phone ? `<div>Ph: ${esc(school.phone)}</div>` : ""}
              </div>
              <div class="doc-title">Fee Demand Notice</div>
            </div>
            <div class="logo-col"></div>
          </div>

          <div class="info-grid">
            <div class="info-col">
              <div class="kv"><span class="k">Ledger Folio No.</span><span class="c">:</span><span class="v">${esc(st.ledgerFolioNo || st.admissionNo || "-")}</span></div>
              <div class="kv"><span class="k">Student Name</span><span class="c">:</span><span class="v">${esc(st.name || "-")}</span></div>
              <div class="kv"><span class="k">Admission No.</span><span class="c">:</span><span class="v">${esc(st.admissionNo || "-")}</span></div>
              <div class="kv"><span class="k">Father Name</span><span class="c">:</span><span class="v">${esc(st.fatherName || "-")}</span></div>
              <div class="kv"><span class="k">Term</span><span class="c">:</span><span class="v">${esc(termsText)}</span></div>
            </div>
            <div class="info-col right-info">
              <div class="date-line">Date: ${esc(dateStr)}</div>
              <div class="kv"><span class="k">Roll No.</span><span class="c">:</span><span class="v">${esc(st.rollNo || "-")}</span></div>
              <div class="kv"><span class="k">Class/Section</span><span class="c">:</span><span class="v">${esc(classSec)}</span></div>
              <div class="kv"><span class="k">Contact No.</span><span class="c">:</span><span class="v">${esc(st.contactNo || "-")}</span></div>
            </div>
          </div>

          <table class="fee-table">
            <thead>
              <tr>
                <th style="width:32%">Fee Type</th>
                <th style="width:18%" class="num">Balance</th>
                <th style="width:32%">Fee Type</th>
                <th style="width:18%" class="num">Balance</th>
              </tr>
            </thead>
            <tbody>${rows.join("")}</tbody>
          </table>

          <div class="total-line">
            <span class="tot-k">Total</span>
            <span class="tot-c">:</span>
            <span class="tot-v">${num(st.balance)}</span>
          </div>

          ${cleanNote ? `<div class="note-box ${noteInHindi ? "hindi" : ""}"><b>${noteInHindi ? "नोट:" : "Note:"}</b> ${esc(cleanNote)}</div>` : ""}

          <div class="sig-row">Authorized Signature</div>
        </div>`;
      })
      .join('<div class="cut-line"></div>');

    pages.push(`<div class="page">${slipsHtml}</div>`);
  }

  const css = `
    @page { size: A4 portrait; margin: 10mm 12mm; }
    * { box-sizing: border-box; font-family: Arial, 'Noto Sans Devanagari', sans-serif; color: #111827; }
    body { margin: 0; padding: 14px; font-size: 11px; background: #e2e8f0; }
    .page { background: #fff; max-width: 780px; margin: 0 auto 16px; padding: 20px 24px; border-radius: 6px; box-shadow: 0 4px 16px rgba(15,23,42,0.12); page-break-after: always; }
    .page:last-child { page-break-after: auto; margin-bottom: 0; }
    .slip { padding: 6px 4px 10px; }
    .cut-line { border-top: 1px dashed #cbd5e1; margin: 20px 0; }
    .top-row { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 6px; }
    .logo-col { width: 70px; flex-shrink: 0; }
    .school-col { flex: 1; text-align: center; }
    .school-name { font-size: 16px; font-weight: 800; letter-spacing: 0.03em; text-transform: uppercase; }
    .school-sub { font-size: 10.5px; margin-top: 2px; text-transform: uppercase; }
    .school-meta { font-size: 10px; margin-top: 5px; line-height: 1.45; }
    .doc-title { font-size: 12.5px; font-weight: 700; margin-top: 8px; }
    .info-grid { display: flex; justify-content: space-between; gap: 16px; margin-top: 6px; margin-bottom: 8px; }
    .info-col { flex: 1; }
    .right-info { max-width: 245px; }
    .date-line { text-align: right; font-size: 11px; margin-bottom: 4px; }
    .kv { display: flex; align-items: baseline; line-height: 1.55; font-size: 11px; }
    .kv .k { width: 108px; font-weight: 700; flex-shrink: 0; }
    .kv .c { width: 14px; text-align: center; flex-shrink: 0; }
    .kv .v { flex: 1; }
    .right-info .kv .k { width: 88px; text-align: right; }
    .right-info .kv .v { text-align: right; }
    .fee-table { width: 100%; border-collapse: collapse; margin-top: 4px; }
    .fee-table th { background: #e5e7eb; border: 1px solid #4b5563; padding: 4px 7px; font-size: 10.5px; text-align: left; }
    .fee-table td { border: 1px solid #9ca3af; padding: 4px 7px; font-size: 10.5px; }
    .fee-table .num { text-align: right; }
    .total-line { display: flex; align-items: baseline; margin-top: 7px; font-size: 11.5px; font-weight: 800; }
    .tot-k { width: 108px; }
    .tot-c { width: 14px; text-align: center; }
    .note-box { margin-top: 8px; font-size: 10.5px; line-height: 1.45; border: 1px dashed #cbd5e1; padding: 5px 8px; border-radius: 4px; }
    .note-box.hindi { font-family: 'Noto Sans Devanagari', sans-serif; font-size: 11px; }
    .sig-row { margin-top: 34px; text-align: right; font-weight: 700; font-size: 11px; }
    @media print {
      body { background: #fff; padding: 0; }
      .page { max-width: none; margin: 0; padding: 0; box-shadow: none; border-radius: 0; }
    }
  `;

  return wrapHtmlDocument("Fee Demand Notice", css, pages.join(""));
}

/* ─── FORMAT 2: Demand Notice with Thermal Print (80mm Roll) ──────────────── */
export function buildDemandNoticeThermalHtml({ school, students, feeTypeColumns, selectedTerms, note, noteInHindi }) {
  const dateStr = todayFormatted();
  const cleanNote = String(note || "").trim();

  const slips = students
    .map((st) => {
      const heads = resolveNonZeroHeads(st, feeTypeColumns);
      const rows = heads
        .map((h) => `<tr><td>${esc(h.name)}</td><td class="num">${num(h.amount)}</td></tr>`)
        .join("");
      const termsText = resolveTermsLabel(st, selectedTerms);
      const classSec = [st.className, st.section].filter(Boolean).join("/") || "-";

      return `<div class="thermal-page">
        <div class="center">${schoolLogoHtml(school, 48)}</div>
        <div class="school-name">${esc(school?.school_name || "SCHOOL")}</div>
        ${school?.address ? `<div class="school-sub">${esc(school.address)}</div>` : ""}
        <div class="school-meta">
          ${school?.email ? `<div>Email: ${esc(school.email)}</div>` : ""}
          ${school?.phone ? `<div>Ph: ${esc(school.phone)}</div>` : ""}
        </div>
        <div class="doc-title">Fee Demand Notice</div>

        <div class="meta-lines">
          <div class="flex-between"><span>Ledger Folio No.: ${esc(st.ledgerFolioNo || st.admissionNo || "-")}</span><span>Date: ${esc(dateStr)}</span></div>
          <div>Student Name: <b>${esc(st.name || "-")}</b></div>
          <div>Roll No.: ${esc(st.rollNo || "-")}</div>
          <div>Admission No.: ${esc(st.admissionNo || "-")}</div>
          <div>Class/Section: ${esc(classSec)}</div>
          <div>Father Name: ${esc(st.fatherName || "-")}</div>
          <div>Contact No.: ${esc(st.contactNo || "-")}</div>
          <div>Term : ${esc(termsText)}</div>
        </div>

        <table class="fee-table">
          <thead>
            <tr><th>Fee Type Name</th><th class="num" style="width:36%">Balance</th></tr>
          </thead>
          <tbody>
            ${rows}
            <tr class="tot-row"><td>Total</td><td class="num">${num(st.balance)}</td></tr>
          </tbody>
        </table>

        ${cleanNote ? `<div class="note-box ${noteInHindi ? "hindi" : ""}"><b>${noteInHindi ? "नोट:" : "Note:"}</b> ${esc(cleanNote)}</div>` : ""}

        <div class="sig-row">Authorized Signature</div>
      </div>`;
    })
    .join("");

  const css = `
    @page { size: 80mm auto; margin: 4mm; }
    * { box-sizing: border-box; font-family: Arial, 'Noto Sans Devanagari', sans-serif; color: #111827; }
    body { margin: 0; padding: 14px; background: #e2e8f0; }
    .thermal-page { width: 78mm; background: #fff; padding: 12px; border-radius: 6px; box-shadow: 0 4px 16px rgba(15,23,42,0.12); margin: 0 auto 16px; page-break-after: always; font-size: 10px; }
    .thermal-page:last-child { page-break-after: auto; margin-bottom: 0; }
    .center { text-align: center; margin-bottom: 4px; }
    .school-name { text-align: center; font-size: 13px; font-weight: 800; text-transform: uppercase; }
    .school-sub { text-align: center; font-size: 9px; margin-top: 2px; text-transform: uppercase; }
    .school-meta { text-align: center; font-size: 8.8px; margin-top: 4px; line-height: 1.35; }
    .doc-title { text-align: center; font-size: 11px; font-weight: 800; margin: 7px 0 5px; }
    .meta-lines { line-height: 1.55; font-size: 9.5px; margin-bottom: 6px; }
    .flex-between { display: flex; justify-content: space-between; gap: 4px; }
    .fee-table { width: 100%; border-collapse: collapse; margin-top: 4px; }
    .fee-table th { background: #e5e7eb; border: 1px solid #374151; padding: 3px 5px; font-size: 9.2px; text-align: left; }
    .fee-table td { border: 1px solid #374151; padding: 3px 5px; font-size: 9.2px; }
    .fee-table .num { text-align: right; }
    .fee-table .tot-row td { font-weight: 800; }
    .note-box { margin-top: 6px; font-size: 9px; line-height: 1.4; border-top: 1px dashed #9ca3af; padding-top: 4px; }
    .note-box.hindi { font-family: 'Noto Sans Devanagari', sans-serif; font-size: 9.5px; }
    .sig-row { margin-top: 24px; text-align: right; font-size: 9.5px; font-weight: 700; }
    @media print {
      body { background: #fff; padding: 0; }
      .thermal-page { width: 72mm; margin: 0 auto; padding: 0; box-shadow: none; border-radius: 0; }
    }
  `;

  return wrapHtmlDocument("Fee Demand Notice (Thermal)", css, slips);
}

/* ─── FORMAT 3: Fee Demand New (2 per A4, Single Full-Width Bordered Table) ─ */
export function buildDemandNoticeNewHtml({ school, students, feeTypeColumns, selectedTerms, note, noteInHindi }) {
  const dateStr = todayFormatted();
  const cleanNote = String(note || "").trim();

  const pages = [];
  for (let i = 0; i < students.length; i += 2) {
    const pair = students.slice(i, i + 2);
    const slipsHtml = pair
      .map((st) => {
        const heads = resolveNonZeroHeads(st, feeTypeColumns);
        const rows = heads
          .map((h) => `<tr><td>${esc(h.name)}</td><td class="num">${num(h.amount)}</td></tr>`)
          .join("");
        const termsText = resolveTermsLabel(st, selectedTerms);
        const classSec = [st.className, st.section].filter(Boolean).join("/") || "-";

        return `<div class="slip">
          <div class="top-row">
            <div class="logo-col">${schoolLogoHtml(school, 60)}</div>
            <div class="school-col">
              <div class="school-name">${esc(school?.school_name || "SCHOOL")}</div>
              ${school?.address ? `<div class="school-sub">${esc(school.address)}</div>` : ""}
              <div class="school-meta">
                ${school?.email ? `<div>Email: ${esc(school.email)}</div>` : ""}
                ${school?.phone ? `<div>Ph: ${esc(school.phone)}</div>` : ""}
              </div>
              <div class="doc-title">Fee Demand Notice</div>
            </div>
            <div class="logo-col"></div>
          </div>

          <div class="info-grid">
            <div class="info-col">
              <div class="kv"><span class="k">Ledger Folio No.</span><span class="c">:</span><span class="v">${esc(st.ledgerFolioNo || st.admissionNo || "-")}</span></div>
              <div class="kv"><span class="k">Student Name</span><span class="c">:</span><span class="v">${esc(st.name || "-")}</span></div>
              <div class="kv"><span class="k">Admission No.</span><span class="c">:</span><span class="v">${esc(st.admissionNo || "-")}</span></div>
              <div class="kv"><span class="k">Father Name</span><span class="c">:</span><span class="v">${esc(st.fatherName || "-")}</span></div>
              <div class="kv"><span class="k">Term</span><span class="c">:</span><span class="v">${esc(termsText)}</span></div>
            </div>
            <div class="info-col right-info">
              <div class="date-line">Date: ${esc(dateStr)}</div>
              <div class="kv"><span class="k">Roll No.</span><span class="c">:</span><span class="v">${esc(st.rollNo || "-")}</span></div>
              <div class="kv"><span class="k">Class/Section</span><span class="c">:</span><span class="v">${esc(classSec)}</span></div>
              <div class="kv"><span class="k">Contact No.</span><span class="c">:</span><span class="v">${esc(st.contactNo || "-")}</span></div>
            </div>
          </div>

          <table class="fee-table">
            <thead>
              <tr>
                <th style="width:64%">Fee Type Name</th>
                <th style="width:36%" class="num">Balance</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
              <tr class="tot-row"><td>Total</td><td class="num">${num(st.balance)}</td></tr>
            </tbody>
          </table>

          ${cleanNote ? `<div class="note-box ${noteInHindi ? "hindi" : ""}"><b>${noteInHindi ? "नोट:" : "Note:"}</b> ${esc(cleanNote)}</div>` : ""}

          <div class="sig-row">Authorized Signature</div>
        </div>`;
      })
      .join('<div class="cut-line"></div>');

    pages.push(`<div class="page">${slipsHtml}</div>`);
  }

  const css = `
    @page { size: A4 portrait; margin: 10mm 12mm; }
    * { box-sizing: border-box; font-family: Arial, 'Noto Sans Devanagari', sans-serif; color: #111827; }
    body { margin: 0; padding: 14px; font-size: 11px; background: #e2e8f0; }
    .page { background: #fff; max-width: 780px; margin: 0 auto 16px; padding: 20px 24px; border-radius: 6px; box-shadow: 0 4px 16px rgba(15,23,42,0.12); page-break-after: always; }
    .page:last-child { page-break-after: auto; margin-bottom: 0; }
    .slip { padding: 6px 4px 10px; }
    .cut-line { border-top: 1px dashed #cbd5e1; margin: 20px 0; }
    .top-row { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 6px; }
    .logo-col { width: 70px; flex-shrink: 0; }
    .school-col { flex: 1; text-align: center; }
    .school-name { font-size: 16px; font-weight: 800; letter-spacing: 0.03em; text-transform: uppercase; }
    .school-sub { font-size: 10.5px; margin-top: 2px; text-transform: uppercase; }
    .school-meta { font-size: 10px; margin-top: 5px; line-height: 1.45; }
    .doc-title { font-size: 12.5px; font-weight: 700; margin-top: 8px; }
    .info-grid { display: flex; justify-content: space-between; gap: 16px; margin-top: 6px; margin-bottom: 8px; }
    .info-col { flex: 1; }
    .right-info { max-width: 245px; }
    .date-line { text-align: right; font-size: 11px; margin-bottom: 4px; }
    .kv { display: flex; align-items: baseline; line-height: 1.55; font-size: 11px; }
    .kv .k { width: 108px; font-weight: 700; flex-shrink: 0; }
    .kv .c { width: 14px; text-align: center; flex-shrink: 0; }
    .kv .v { flex: 1; }
    .right-info .kv .k { width: 88px; text-align: right; }
    .right-info .kv .v { text-align: right; }
    .fee-table { width: 100%; border-collapse: collapse; margin-top: 6px; }
    .fee-table th { background: #e5e7eb; border: 1px solid #374151; padding: 5px 8px; font-size: 10.5px; text-align: left; }
    .fee-table td { border: 1px solid #374151; padding: 5px 8px; font-size: 10.5px; }
    .fee-table .num { text-align: right; }
    .fee-table .tot-row td { font-weight: 800; background: #f9fafb; }
    .note-box { margin-top: 8px; font-size: 10.5px; line-height: 1.45; border: 1px dashed #cbd5e1; padding: 5px 8px; border-radius: 4px; }
    .note-box.hindi { font-family: 'Noto Sans Devanagari', sans-serif; font-size: 11px; }
    .sig-row { margin-top: 34px; text-align: right; font-weight: 700; font-size: 11px; }
    @media print {
      body { background: #fff; padding: 0; }
      .page { max-width: none; margin: 0; padding: 0; box-shadow: none; border-radius: 0; }
    }
  `;

  return wrapHtmlDocument("Fee Demand Notice (New)", css, pages.join(""));
}

export function buildDemandNoticeHtml(format, params) {
  if (format === "thermal") return buildDemandNoticeThermalHtml(params);
  if (format === "new") return buildDemandNoticeNewHtml(params);
  return buildDemandNoticeStandardHtml(params);
}

export function printDemandNoticeStandard(params) {
  return openPrintHtml(buildDemandNoticeStandardHtml(params));
}

export function printDemandNoticeThermal(params) {
  return openPrintHtml(buildDemandNoticeThermalHtml(params));
}

export function printDemandNoticeNew(params) {
  return openPrintHtml(buildDemandNoticeNewHtml(params));
}

/* ─── TERMWISE FORMAT 1: Standard A4 (with Notices Per Page 1..4) ─────────── */
export function buildTermwiseStandardHtml({ school, students, noticesPerPage = 1, note, noteInHindi }) {
  const dateStr = todayFormatted();
  const cleanNote = String(note || "").trim();
  const perPage = Math.max(1, Math.min(4, Number(noticesPerPage) || 1));

  const pages = [];
  for (let i = 0; i < students.length; i += perPage) {
    const chunk = students.slice(i, i + perPage);
    const slipsHtml = chunk
      .map((st) => {
        const termRows = (st.termDetails || [])
          .map(
            (td) => `<tr>
              <td class="term-col">${esc(td.term)}</td>
              <td class="bal-col">${num(td.balance)}</td>
              <td class="det-col">${esc(td.detailsText || "")}</td>
            </tr>`
          )
          .join("");

        const classSec = [st.className, st.section].filter(Boolean).join("/") || "-";
        const metaLine = [
          school?.email ? `Email: ${esc(school.email)}` : "",
          school?.phone ? `Ph: ${esc(school.phone)}` : "",
        ]
          .filter(Boolean)
          .join(" | ");

        return `<div class="slip ${perPage > 2 ? "compact" : ""}">
          <div class="top-row">
            <div class="logo-col">${schoolLogoHtml(school, perPage > 2 ? 46 : 58)}</div>
            <div class="school-col">
              <div class="school-name">${esc(school?.school_name || "SCHOOL")}</div>
              ${school?.address ? `<div class="school-sub">${esc(school.address)}</div>` : ""}
              ${metaLine ? `<div class="school-meta">${metaLine}</div>` : ""}
              <div class="doc-title">Fee Demand Notice</div>
            </div>
            <div class="logo-col"></div>
          </div>

          <div class="info-grid">
            <div class="info-col">
              <div class="kv"><span class="k">Ledger Folio No.</span><span class="c">:</span><span class="v">${esc(st.ledgerFolioNo || st.admissionNo || "-")}</span></div>
              <div class="kv"><span class="k">Student Name</span><span class="c">:</span><span class="v">${esc(st.name || "-")}</span></div>
              <div class="kv"><span class="k">Admission No.</span><span class="c">:</span><span class="v">${esc(st.admissionNo || "-")}</span></div>
              <div class="kv"><span class="k">Father Name</span><span class="c">:</span><span class="v">${esc(st.fatherName || "-")}</span></div>
            </div>
            <div class="info-col right-info">
              <div class="date-line">Date: ${esc(dateStr)}</div>
              <div class="kv"><span class="k">Roll No.</span><span class="c">:</span><span class="v">${esc(st.rollNo || "-")}</span></div>
              <div class="kv"><span class="k">Class/Section</span><span class="c">:</span><span class="v">${esc(classSec)}</span></div>
              <div class="kv"><span class="k">Contact No.</span><span class="c">:</span><span class="v">${esc(st.contactNo || "-")}</span></div>
            </div>
          </div>

          <table class="fee-table">
            <thead>
              <tr>
                <th style="width:22%">Fee Term</th>
                <th style="width:16%">Balance</th>
                <th style="width:62%">Fee Type Details</th>
              </tr>
            </thead>
            <tbody>
              ${termRows}
              <tr class="tot-row">
                <td>Total</td>
                <td>${num(st.balance)}</td>
                <td></td>
              </tr>
            </tbody>
          </table>

          ${cleanNote ? `<div class="note-box ${noteInHindi ? "hindi" : ""}"><b>${noteInHindi ? "नोट:" : "Note:"}</b> ${esc(cleanNote)}</div>` : ""}

          <div class="sig-row">Authorized Signature</div>
        </div>`;
      })
      .join('<div class="cut-line"></div>');

    pages.push(`<div class="page">${slipsHtml}</div>`);
  }

  const css = `
    @page { size: A4 portrait; margin: 10mm 12mm; }
    * { box-sizing: border-box; font-family: Arial, 'Noto Sans Devanagari', sans-serif; color: #111827; }
    body { margin: 0; padding: 14px; font-size: 11px; background: #e2e8f0; }
    .page { background: #fff; max-width: 790px; margin: 0 auto 16px; padding: 20px 24px; border-radius: 6px; box-shadow: 0 4px 16px rgba(15,23,42,0.12); page-break-after: always; }
    .page:last-child { page-break-after: auto; margin-bottom: 0; }
    .slip { padding: 4px 2px 10px; }
    .slip.compact { font-size: 9.8px; }
    .cut-line { border-top: 1px dashed #cbd5e1; margin: 16px 0; }
    .top-row { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 6px; }
    .logo-col { width: 68px; flex-shrink: 0; }
    .school-col { flex: 1; text-align: center; }
    .school-name { font-size: 16px; font-weight: 800; letter-spacing: 0.03em; text-transform: uppercase; }
    .school-sub { font-size: 10.2px; margin-top: 2px; text-transform: uppercase; }
    .school-meta { font-size: 9.8px; margin-top: 3px; }
    .doc-title { font-size: 12.5px; font-weight: 700; margin-top: 6px; }
    .info-grid { display: flex; justify-content: space-between; gap: 16px; margin-top: 6px; margin-bottom: 8px; }
    .info-col { flex: 1; }
    .right-info { max-width: 245px; }
    .date-line { text-align: right; font-size: 11px; margin-bottom: 3px; }
    .kv { display: flex; align-items: baseline; line-height: 1.55; font-size: 11px; }
    .kv .k { width: 108px; font-weight: 700; flex-shrink: 0; }
    .kv .c { width: 14px; text-align: center; flex-shrink: 0; }
    .kv .v { flex: 1; }
    .right-info .kv .k { width: 88px; text-align: right; }
    .right-info .kv .v { text-align: left; }
    .fee-table { width: 100%; border-collapse: collapse; margin-top: 6px; }
    .fee-table th { background: #e5e7eb; border: 1px solid #374151; padding: 5px 7px; font-size: 10.2px; text-align: left; }
    .fee-table td { border: 1px solid #374151; padding: 4.5px 7px; font-size: 10.2px; vertical-align: top; }
    .fee-table .tot-row td { font-weight: 800; background: #f9fafb; }
    .note-box { margin-top: 8px; font-size: 10.5px; line-height: 1.45; border: 1px dashed #cbd5e1; padding: 5px 8px; border-radius: 4px; }
    .note-box.hindi { font-family: 'Noto Sans Devanagari', sans-serif; font-size: 11px; }
    .sig-row { margin-top: 30px; text-align: right; font-weight: 700; font-size: 11px; }
    @media print {
      body { background: #fff; padding: 0; }
      .page { max-width: none; margin: 0; padding: 0; box-shadow: none; border-radius: 0; }
    }
  `;

  return wrapHtmlDocument("Fee Demand Notice Termwise", css, pages.join(""));
}

/* ─── TERMWISE FORMAT 2: Thermal Print (80mm Roll) ────────────────────────── */
export function buildTermwiseThermalHtml({ school, students, note, noteInHindi }) {
  const dateStr = todayFormatted();
  const cleanNote = String(note || "").trim();

  const slips = students
    .map((st) => {
      const termRows = (st.termDetails || [])
        .map(
          (td) => `<tr>
            <td>${esc(td.term)}</td>
            <td class="num">${num(td.balance)}</td>
            <td>${esc(td.detailsText || "")}</td>
          </tr>`
        )
        .join("");

      const classSec = [st.className, st.section].filter(Boolean).join("/") || "-";

      return `<div class="thermal-page">
        <div class="center">${schoolLogoHtml(school, 46)}</div>
        <div class="school-name">${esc(school?.school_name || "SCHOOL")}</div>
        ${school?.address ? `<div class="school-sub">${esc(school.address)}</div>` : ""}
        <div class="school-meta">
          ${school?.email ? `<div>Email: ${esc(school.email)}</div>` : ""}
          ${school?.phone ? `<div>Ph: ${esc(school.phone)}</div>` : ""}
        </div>
        <div class="doc-title">Fee Demand Notice</div>

        <div class="meta-lines">
          <div class="flex-between"><span>Ledger Folio No.: ${esc(st.ledgerFolioNo || st.admissionNo || "-")}</span><span>Date: ${esc(dateStr)}</span></div>
          <div>Student Name: <b>${esc(st.name || "-")}</b></div>
          <div>Roll No.: ${esc(st.rollNo || "-")}</div>
          <div>Admission No.: ${esc(st.admissionNo || "-")}</div>
          <div>Class/Section: ${esc(classSec)}</div>
          <div>Father Name: ${esc(st.fatherName || "-")}</div>
          <div>Contact No.: ${esc(st.contactNo || "-")}</div>
        </div>

        <table class="fee-table">
          <thead>
            <tr>
              <th style="width:28%">Fee Type Name</th>
              <th style="width:18%">Balance</th>
              <th style="width:54%">Fee Type Details</th>
            </tr>
          </thead>
          <tbody>
            ${termRows}
            <tr class="tot-row"><td>Total</td><td class="num">${num(st.balance)}</td><td></td></tr>
          </tbody>
        </table>

        ${cleanNote ? `<div class="note-box ${noteInHindi ? "hindi" : ""}"><b>${noteInHindi ? "नोट:" : "Note:"}</b> ${esc(cleanNote)}</div>` : ""}

        <div class="sig-row">Authorized Signature</div>
      </div>`;
    })
    .join("");

  const css = `
    @page { size: 80mm auto; margin: 4mm; }
    * { box-sizing: border-box; font-family: Arial, 'Noto Sans Devanagari', sans-serif; color: #111827; }
    body { margin: 0; padding: 14px; background: #e2e8f0; }
    .thermal-page { width: 82mm; background: #fff; padding: 12px; border-radius: 6px; box-shadow: 0 4px 16px rgba(15,23,42,0.12); margin: 0 auto 16px; page-break-after: always; font-size: 9.6px; }
    .thermal-page:last-child { page-break-after: auto; margin-bottom: 0; }
    .center { text-align: center; margin-bottom: 4px; }
    .school-name { text-align: center; font-size: 13px; font-weight: 800; text-transform: uppercase; }
    .school-sub { text-align: center; font-size: 8.8px; margin-top: 2px; text-transform: uppercase; }
    .school-meta { text-align: center; font-size: 8.6px; margin-top: 4px; line-height: 1.35; }
    .doc-title { text-align: center; font-size: 11px; font-weight: 800; margin: 7px 0 5px; }
    .meta-lines { line-height: 1.52; font-size: 9.2px; margin-bottom: 6px; }
    .flex-between { display: flex; justify-content: space-between; gap: 4px; }
    .fee-table { width: 100%; border-collapse: collapse; margin-top: 4px; }
    .fee-table th { background: #e5e7eb; border: 1px solid #374151; padding: 3px 4px; font-size: 8.6px; text-align: left; vertical-align: top; }
    .fee-table td { border: 1px solid #374151; padding: 3px 4px; font-size: 8.6px; vertical-align: top; line-height: 1.3; }
    .fee-table .num { text-align: left; }
    .fee-table .tot-row td { font-weight: 800; }
    .note-box { margin-top: 6px; font-size: 8.8px; line-height: 1.4; border-top: 1px dashed #9ca3af; padding-top: 4px; }
    .note-box.hindi { font-family: 'Noto Sans Devanagari', sans-serif; font-size: 9.2px; }
    .sig-row { margin-top: 24px; text-align: right; font-size: 9.5px; font-weight: 700; }
    @media print {
      body { background: #fff; padding: 0; }
      .thermal-page { width: 72mm; margin: 0 auto; padding: 0; box-shadow: none; border-radius: 0; }
    }
  `;

  return wrapHtmlDocument("Fee Demand Notice Termwise (Thermal)", css, slips);
}

export function buildTermwiseDemandHtml(format, params) {
  if (format === "thermal") return buildTermwiseThermalHtml(params);
  return buildTermwiseStandardHtml(params);
}
