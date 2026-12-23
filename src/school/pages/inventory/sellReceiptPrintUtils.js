const escapeHtml = (val) =>
  String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const fmtDateDash = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}-${mm}-${d.getFullYear()}`;
};

export const fmtDateSlash = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getFullYear()}`;
};

export const fmtDateIso = (value) => {
  if (!value) return "-";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
};

const fmtNum = (val) => {
  const n = Number(val || 0);
  return Number.isInteger(n) ? n.toLocaleString("en-IN") : n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const fmtPlain = (val) => {
  const n = Number(val || 0);
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
};

export function normalizeBillForPrint(record = {}) {
  const d = record.data || record || {};
  const items = Array.isArray(d.items) ? d.items : [];
  const sumTotal =
    Number(d.sumTotal) ||
    items.reduce((acc, it) => acc + (Number(it.unitPrice) || 0) * (Number(it.quantity) || 0), 0);
  const discountType = d.discountType || "Amount";
  const rawDiscount = Number(d.discount || 0);
  const discountValue =
    discountType === "Percentage"
      ? Number(((sumTotal * rawDiscount) / 100).toFixed(2))
      : rawDiscount;
  const totalAmount = Number(d.totalAmount ?? Math.max(0, sumTotal - discountValue));
  const paidAmount = Number(d.paidAmount || 0);
  const balanceAmount = Math.max(0, Number((totalAmount - paidAmount).toFixed(2)));

  let payments = Array.isArray(d.payments) ? d.payments : [];
  if (payments.length === 0 && paidAmount > 0) {
    payments = [
      {
        paidOn: d.lastPaymentDate || d.date || record.createdAt,
        amountPaid: paidAmount,
        transactionNo: d.transactionNo || "-",
        paymentMethod: d.paymentMethod || "Cash",
        collectedBy: d.collectedBy || "Admin",
      },
    ];
  }

  return {
    billNo: d.billNo ?? "-",
    studentName: String(d.studentName || "-").toUpperCase(),
    fatherName: String(d.fatherName || "-").toUpperCase(),
    username: String(d.username || "-").toUpperCase(),
    className: String(d.className || "-").toUpperCase(),
    section: String(d.section || "").toUpperCase(),
    rollNumber: String(d.rollNumber || "-"),
    admissionNo: String(d.admissionNo || "-").toUpperCase(),
    contact: String(d.contact || "-"),
    date: d.date || record.createdAt,
    items,
    sumTotal,
    discountType,
    rawDiscount,
    discountValue,
    totalAmount,
    paidAmount,
    balanceAmount,
    payments,
  };
}

const openPrintWindow = (title, htmlBody, styles, width = 1150, height = 780) => {
  const win = window.open("", "_blank", `width=${width},height=${height}`);
  if (!win) return false;
  win.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>${escapeHtml(title)}</title>
        <style>
          * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          ${styles}
        </style>
      </head>
      <body>${htmlBody}</body>
    </html>
  `);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 450);
  return true;
};

const renderDualSchoolHead = (school) => `
  <div class="sch-head">
    ${school.logo ? `<img class="sch-logo" src="${escapeHtml(school.logo)}" alt="Logo" />` : `<div class="sch-logo-spacer"></div>`}
    <div class="sch-text">
      <div class="sch-name">${escapeHtml((school.name || "SCHOOL").toUpperCase())}</div>
      ${school.address ? `<div class="sch-addr">${escapeHtml(school.address.toUpperCase())}</div>` : ""}
      ${school.email ? `<div class="sch-sub">Email: ${escapeHtml(school.email)}</div>` : ""}
      ${school.phone ? `<div class="sch-sub">Ph: ${escapeHtml(school.phone)}</div>` : ""}
    </div>
    <div class="sch-logo-spacer"></div>
  </div>
`;

/* ============================================================================
 * 1. PRINT RECEIPT (A4 Landscape — 2-Copy: Store Copy & Customer Copy) [PDF 2]
 * ============================================================================ */
export function printDualReceipt(record, school = {}) {
  const b = normalizeBillForPrint(record);
  const printDate = fmtDateSlash(new Date());
  const classSection = [b.className, b.section].filter(Boolean).join(" - ");

  const renderCopy = (copyLabel) => {
    const itemRows = b.items
      .map((it) => {
        const amt = (Number(it.unitPrice) || 0) * (Number(it.quantity) || 0);
        return `
          <tr>
            <td>${escapeHtml(String(it.itemName || "-").toUpperCase())}</td>
            <td>${fmtPlain(it.unitPrice)}</td>
            <td>${it.quantity || 0}</td>
            <td>${fmtPlain(amt)}</td>
          </tr>`;
      })
      .join("");

    const payRows = b.payments.length
      ? b.payments
          .map(
            (p) => `
          <tr>
            <td>${escapeHtml(fmtDateDash(p.paidOn))}</td>
            <td>Rs ${fmtPlain(p.amountPaid)}</td>
            <td>${escapeHtml(p.transactionNo || "-")}</td>
            <td>${escapeHtml(p.paymentMethod || "Cash")}</td>
          </tr>`
          )
          .join("")
      : `<tr><td colspan="4" style="text-align:center;color:#6b7280;">No payments recorded yet</td></tr>`;

    return `
      <div class="copy-col">
        ${renderDualSchoolHead(school)}
        <div class="copy-tag">(${copyLabel})</div>
        <div class="bill-heading">Bill No : ${escapeHtml(b.billNo)}</div>

        <div class="meta-grid">
          <div>
            <div><strong>Name:</strong> ${escapeHtml(b.studentName)}</div>
            <div><strong>Father:</strong> ${escapeHtml(b.fatherName)}</div>
            <div><strong>Phone:</strong> ${escapeHtml(b.contact)}</div>
            <div><strong>Purchase Date:</strong> ${escapeHtml(fmtDateIso(b.date))}</div>
          </div>
          <div>
            <div><strong>Username:</strong> ${escapeHtml(b.username)}</div>
            <div><strong>Class:</strong> ${escapeHtml(classSection)}</div>
            <div><strong>Adm No:</strong> ${escapeHtml(b.admissionNo)}</div>
          </div>
        </div>

        <table class="tbl">
          <thead>
            <tr>
              <th>Item sell</th>
              <th style="width:72px;">Unit Price</th>
              <th style="width:68px;">Quantity</th>
              <th style="width:82px;">Amount(Rs)</th>
            </tr>
          </thead>
          <tbody>
            ${itemRows}
            <tr><td colspan="4" style="height:14px;"></td></tr>
            <tr>
              <td colspan="2"></td>
              <td><strong>Sum Total</strong></td>
              <td><strong>${fmtPlain(b.sumTotal)}</strong></td>
            </tr>
            <tr>
              <td colspan="2"></td>
              <td>Discount${b.discountType === "Percentage" ? `(${b.rawDiscount}%)` : ""}</td>
              <td>${fmtPlain(b.discountValue)}</td>
            </tr>
            <tr>
              <td colspan="2"></td>
              <td><strong>Total</strong></td>
              <td><strong>${fmtPlain(b.totalAmount)}</strong></td>
            </tr>
          </tbody>
        </table>

        <div class="pay-title">PAYMENT DETAILS</div>
        <table class="tbl">
          <thead>
            <tr>
              <th style="width:76px;">Paid On</th>
              <th style="width:78px;">Amount Paid</th>
              <th>Transaction No</th>
              <th style="width:88px;">Payment Method</th>
            </tr>
          </thead>
          <tbody>
            ${payRows}
            <tr><td colspan="4" style="height:12px;"></td></tr>
            <tr>
              <td><strong>Amount Left</strong></td>
              <td>Rs ${fmtPlain(b.balanceAmount)}</td>
              <td><strong>Amount Paid</strong></td>
              <td>Rs ${fmtPlain(b.paidAmount)}</td>
            </tr>
          </tbody>
        </table>

        <div class="copy-foot">
          <div>Print Date: ${printDate}</div>
          <div class="sig-wrap">
            ${school.principalSignature ? `<img class="sig-img" src="${escapeHtml(school.principalSignature)}" alt="Sign" />` : ""}
            <div>Signature</div>
          </div>
        </div>
      </div>`;
  };

  const styles = `
    @page { size: A4 landscape; margin: 8mm; }
    body { margin: 0; font-family: Arial, sans-serif; color: #111827; background: #fff; }
    .dual-wrap { display: flex; width: 100%; min-height: 190mm; }
    .copy-col { width: 50%; padding: 8px 16px; }
    .copy-col:first-child { border-right: 1.5px dashed #9ca3af; }
    .sch-head { display: flex; align-items: center; justify-content: space-between; border-bottom: 1.5px solid #111827; padding-bottom: 8px; margin-bottom: 8px; gap: 8px; }
    .sch-logo { width: 44px; height: 44px; object-fit: contain; border-radius: 50%; flex-shrink: 0; }
    .sch-logo-spacer { width: 44px; flex-shrink: 0; }
    .sch-text { text-align: center; flex: 1; }
    .sch-name { font-size: 13px; font-weight: 800; letter-spacing: 0.3px; }
    .sch-addr { font-size: 9px; margin-top: 2px; color: #1f2937; }
    .sch-sub { font-size: 8.5px; margin-top: 1px; color: #374151; }
    .copy-tag { text-align: center; font-size: 11px; font-weight: 700; margin-top: 4px; }
    .bill-heading { text-align: center; font-size: 14px; font-weight: 800; margin: 6px 0 10px; }
    .meta-grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 6px 12px; font-size: 10px; line-height: 1.65; margin-bottom: 10px; }
    .tbl { width: 100%; border-collapse: collapse; font-size: 9.5px; margin-bottom: 10px; }
    .tbl th, .tbl td { border: 1px solid #1f2937; padding: 4px 6px; text-align: left; }
    .tbl th { background: #10b981; color: #ffffff; font-weight: 700; }
    .pay-title { text-align: center; font-size: 11px; font-weight: 800; margin: 8px 0 6px; letter-spacing: 0.4px; }
    .copy-foot { display: flex; justify-content: space-between; align-items: flex-end; font-size: 9.5px; margin-top: 18px; }
    .sig-wrap { text-align: center; }
    .sig-img { height: 24px; max-width: 90px; object-fit: contain; display: block; margin: 0 auto 2px; }
  `;

  return openPrintWindow(
    `Sell Receipt - Bill #${b.billNo}`,
    `<div class="dual-wrap">${renderCopy("Store Copy")}${renderCopy("Customer Copy")}</div>`,
    styles
  );
}

/* ============================================================================
 * 2. PRINT THERMAL RECEIPT (80mm POS Slip) [PDF 3]
 * ============================================================================ */
export function printThermalReceipt(record, school = {}) {
  const b = normalizeBillForPrint(record);
  const printDate = fmtDateSlash(new Date());
  const classSection = [b.className, b.section].filter(Boolean).join(" - ");

  const itemsHtml = b.items
    .map((it) => {
      const amt = (Number(it.unitPrice) || 0) * (Number(it.quantity) || 0);
      return `
        <div class="t-item">
          <div>
            <div class="t-item-name">${escapeHtml(String(it.itemName || "-").toUpperCase())}</div>
            <div class="t-item-sub">(${fmtPlain(it.unitPrice)} X ${it.quantity || 0})</div>
          </div>
          <div class="t-item-amt">${fmtPlain(amt)}</div>
        </div>`;
    })
    .join("");

  const payHtml = b.payments.length
    ? b.payments
        .map(
          (p) => `
        <div class="t-pay-block">
          <div class="t-bold">${escapeHtml(fmtDateDash(p.paidOn))}</div>
          <div class="t-row"><span>Amount Paid</span><span>Rs ${fmtPlain(p.amountPaid)}</span></div>
          <div class="t-row"><span>Payment Method</span><span>${escapeHtml(p.paymentMethod || "Cash")}</span></div>
        </div>`
        )
        .join("")
    : `<div class="t-row"><span>Payment Status</span><span>Pending</span></div>`;

  const body = `
    <div class="thermal">
      <div class="t-head">
        ${school.logo ? `<img class="t-logo" src="${escapeHtml(school.logo)}" alt="Logo" />` : ""}
        <div class="t-sch">${escapeHtml((school.name || "SCHOOL").toUpperCase())}</div>
        ${school.address ? `<div class="t-addr">${escapeHtml(school.address.toUpperCase())}</div>` : ""}
        ${school.email ? `<div class="t-sub">Email: ${escapeHtml(school.email)}</div>` : ""}
        ${school.phone ? `<div class="t-sub">Ph: ${escapeHtml(school.phone)}</div>` : ""}
      </div>
      <div class="t-dash"></div>
      <div class="t-bill">Bill No : ${escapeHtml(b.billNo)}</div>
      <div class="t-meta">
        <div>Name: ${escapeHtml(b.studentName)}</div>
        <div>Father: ${escapeHtml(b.fatherName)}</div>
        <div>Username: ${escapeHtml(b.username)}</div>
        <div>Class: ${escapeHtml(classSection)}</div>
        <div>Phone: ${escapeHtml(b.contact)}</div>
        <div>Purchase Date: ${escapeHtml(fmtDateIso(b.date))}</div>
      </div>
      <div class="t-dash"></div>
      <div class="t-row t-bold"><span>Item Sell</span><span>Amount (Rs)</span></div>
      <div class="t-dash"></div>
      ${itemsHtml}
      <div class="t-dash"></div>
      <div class="t-row"><span>Sum Total</span><span>${fmtPlain(b.sumTotal)}</span></div>
      <div class="t-row"><span>Discount</span><span>${fmtPlain(b.discountValue)}</span></div>
      <div class="t-row t-bold"><span>Total</span><span>${fmtPlain(b.totalAmount)}</span></div>
      <div class="t-dash"></div>
      <div class="t-section-title">Payment Details</div>
      <div class="t-dash"></div>
      ${payHtml}
      <div class="t-dash"></div>
      <div class="t-row"><span>Balance Amount</span><span>Rs ${fmtPlain(b.balanceAmount)}</span></div>
      <div class="t-row"><span>Paid Amount</span><span>Rs ${fmtPlain(b.paidAmount)}</span></div>
      <div class="t-foot">
        <span>Print Date: ${printDate}</span>
        <span>Signature</span>
      </div>
    </div>`;

  const styles = `
    @page { size: 80mm auto; margin: 4mm; }
    body { margin: 0; padding: 12px; font-family: Arial, sans-serif; color: #111827; background: #fff; }
    .thermal { width: 76mm; margin: 0 auto; font-size: 10.5px; line-height: 1.45; }
    .t-head { text-align: center; }
    .t-logo { width: 38px; height: 38px; object-fit: contain; border-radius: 50%; margin-bottom: 4px; }
    .t-sch { font-size: 13px; font-weight: 800; }
    .t-addr { font-size: 9.5px; margin-top: 2px; }
    .t-sub { font-size: 9.5px; margin-top: 1px; }
    .t-dash { border-top: 1px dashed #374151; margin: 7px 0; }
    .t-bill { text-align: center; font-size: 11px; font-weight: 700; margin-bottom: 6px; }
    .t-meta { font-size: 10px; line-height: 1.55; }
    .t-row { display: flex; justify-content: space-between; gap: 8px; margin: 2px 0; }
    .t-bold { font-weight: 700; }
    .t-item { display: flex; justify-content: space-between; align-items: flex-start; margin: 5px 0; }
    .t-item-name { font-size: 10px; font-weight: 600; }
    .t-item-sub { font-size: 9px; color: #4b5563; }
    .t-item-amt { font-size: 10px; font-weight: 600; }
    .t-section-title { text-align: center; font-weight: 700; font-size: 11px; }
    .t-pay-block { margin: 4px 0; }
    .t-foot { display: flex; justify-content: space-between; margin-top: 24px; font-size: 10px; }
  `;

  return openPrintWindow(`Thermal Receipt - Bill #${b.billNo}`, body, styles, 420, 740);
}

/* ============================================================================
 * 3. PRINT FULL INVOICE (A4 Portrait — Bill / Invoice) [PDF 4]
 * ============================================================================ */
export function printFullInvoice(record, school = {}) {
  const b = normalizeBillForPrint(record);
  const printDate = fmtDateSlash(new Date());
  const classLine = `${[b.className, b.section].filter(Boolean).join(" - ")}${b.rollNumber && b.rollNumber !== "-" ? ` (Roll No: ${b.rollNumber})` : ""}`;

  const itemRows = b.items
    .map((it, idx) => {
      const amt = (Number(it.unitPrice) || 0) * (Number(it.quantity) || 0);
      return `
        <tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td>${escapeHtml(String(it.itemName || "-").toUpperCase())}</td>
          <td style="text-align:right;">${fmtNum(it.unitPrice)}</td>
          <td style="text-align:right;">${it.quantity || 0}</td>
          <td style="text-align:right;">${fmtNum(amt)}</td>
        </tr>`;
    })
    .join("");

  const payRows = b.payments.length
    ? b.payments
        .map(
          (p) => `
        <tr>
          <td>${escapeHtml(fmtDateDash(p.paidOn))}</td>
          <td>Rs. ${fmtNum(p.amountPaid)}</td>
          <td>${escapeHtml(p.transactionNo || "-")}</td>
          <td>${escapeHtml(p.paymentMethod || "Cash")}</td>
        </tr>`
        )
        .join("")
    : `<tr><td colspan="4" style="text-align:center;color:#6b7280;">No payments recorded yet</td></tr>`;

  const contactLine = [
    school.email ? `Email: ${escapeHtml(school.email)}` : "",
    school.phone ? `Ph: ${escapeHtml(school.phone)}` : "",
  ]
    .filter(Boolean)
    .join(" | ");

  const body = `
    <div class="inv-wrap">
      <div class="inv-head">
        ${school.logo ? `<img class="inv-logo" src="${escapeHtml(school.logo)}" alt="Logo" />` : `<div class="inv-logo-sp"></div>`}
        <div class="inv-sch">
          <h1>${escapeHtml((school.name || "SCHOOL").toUpperCase())}</h1>
          ${school.address ? `<p>${escapeHtml(school.address.toUpperCase())}</p>` : ""}
          ${contactLine ? `<p class="inv-contact">${contactLine}</p>` : ""}
        </div>
        <div class="inv-logo-sp"></div>
      </div>

      <div class="inv-title">Bill / Invoice</div>

      <div class="inv-meta">
        <div class="inv-meta-row split">
          <div><span class="lbl">Bill No.</span><span class="col">:</span><span class="val">${escapeHtml(b.billNo)}</span></div>
          <div><span class="lbl-sm">Date</span><span class="col">:</span><span class="val">${escapeHtml(fmtDateSlash(b.date))}</span></div>
        </div>
        <div class="inv-meta-row"><span class="lbl">Name</span><span class="col">:</span><span class="val">${escapeHtml(b.studentName)}</span></div>
        <div class="inv-meta-row"><span class="lbl">Father's Name</span><span class="col">:</span><span class="val">${escapeHtml(b.fatherName)}</span></div>
        <div class="inv-meta-row"><span class="lbl">Class</span><span class="col">:</span><span class="val">${escapeHtml(classLine)}</span></div>
        <div class="inv-meta-row"><span class="lbl">Adm. No.</span><span class="col">:</span><span class="val">${escapeHtml(b.admissionNo)}</span></div>
        <div class="inv-meta-row"><span class="lbl">Username</span><span class="col">:</span><span class="val">${escapeHtml(b.username)}</span></div>
      </div>

      <table class="inv-tbl">
        <thead>
          <tr>
            <th style="width:54px;text-align:center;">S.No</th>
            <th>Item Name</th>
            <th style="width:110px;text-align:center;">Unit Price</th>
            <th style="width:84px;text-align:center;">Qty</th>
            <th style="width:130px;text-align:center;">Amount (Rs.)</th>
          </tr>
        </thead>
        <tbody>
          ${itemRows}
          <tr>
            <td></td><td></td><td></td>
            <td style="text-align:right;font-weight:700;">Sub Total</td>
            <td style="text-align:right;font-weight:700;">${fmtNum(b.sumTotal)}</td>
          </tr>
          <tr>
            <td></td><td></td><td></td>
            <td style="text-align:right;">Discount</td>
            <td style="text-align:right;">- ${fmtNum(b.discountValue)}</td>
          </tr>
          <tr class="total-row">
            <td></td><td></td><td></td>
            <td style="text-align:right;font-weight:800;">TOTAL</td>
            <td style="text-align:right;font-weight:800;">${fmtNum(b.totalAmount)}</td>
          </tr>
        </tbody>
      </table>

      <div class="inv-sub-title">Payment Details</div>
      <table class="inv-tbl">
        <thead>
          <tr>
            <th style="width:120px;">Date</th>
            <th style="width:150px;">Amount Paid</th>
            <th>Transaction No.</th>
            <th style="width:150px;">Payment Method</th>
          </tr>
        </thead>
        <tbody>
          ${payRows}
          <tr>
            <td></td>
            <td style="font-weight:700;">Paid: Rs. ${fmtNum(b.paidAmount)}</td>
            <td></td>
            <td style="font-weight:700;">Balance: Rs. ${fmtNum(b.balanceAmount)}</td>
          </tr>
        </tbody>
      </table>

      <div class="inv-foot">
        <div>Print Date: ${printDate}</div>
        <div class="inv-sig">
          ${school.principalSignature ? `<img class="inv-sig-img" src="${escapeHtml(school.principalSignature)}" alt="Sign" />` : `<div style="height:26px;"></div>`}
          <div class="inv-sig-line">Authorised Signature</div>
        </div>
      </div>
    </div>`;

  const styles = `
    @page { size: A4 portrait; margin: 12mm; }
    body { margin: 0; font-family: Arial, sans-serif; color: #111827; background: #fff; }
    .inv-wrap { max-width: 780px; margin: 0 auto; padding: 6px 12px; }
    .inv-head { display: flex; align-items: center; justify-content: space-between; border-bottom: 1.5px solid #1f2937; padding-bottom: 10px; margin-bottom: 10px; gap: 12px; }
    .inv-logo { width: 64px; height: 64px; object-fit: contain; border-radius: 50%; flex-shrink: 0; }
    .inv-logo-sp { width: 64px; flex-shrink: 0; }
    .inv-sch { text-align: center; flex: 1; }
    .inv-sch h1 { margin: 0; font-size: 18px; font-weight: 800; letter-spacing: 0.4px; }
    .inv-sch p { margin: 3px 0 0; font-size: 11px; color: #1f2937; }
    .inv-contact { font-size: 10.5px; color: #374151; }
    .inv-title { text-align: center; font-size: 15px; font-weight: 800; margin: 10px 0 14px; }
    .inv-meta { margin-bottom: 16px; font-size: 12px; }
    .inv-meta-row { display: flex; align-items: baseline; padding: 4px 0; border-bottom: 1px solid #e5e7eb; }
    .inv-meta-row.split { justify-content: space-between; border-bottom: none; }
    .inv-meta-row.split > div { display: flex; align-items: baseline; }
    .lbl { width: 115px; font-weight: 700; display: inline-block; }
    .lbl-sm { width: 55px; font-weight: 700; display: inline-block; }
    .col { width: 16px; display: inline-block; }
    .val { font-weight: 500; }
    .inv-tbl { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 18px; }
    .inv-tbl th, .inv-tbl td { border: 1px solid #374151; padding: 7px 10px; }
    .inv-tbl th { background: #e5e7eb; font-weight: 700; text-align: left; }
    .inv-tbl tr.total-row td { background: #e5e7eb; }
    .inv-sub-title { text-align: center; font-size: 13px; font-weight: 800; margin: 12px 0 8px; }
    .inv-foot { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 44px; font-size: 11.5px; }
    .inv-sig { text-align: center; min-width: 170px; }
    .inv-sig-img { height: 32px; max-width: 140px; object-fit: contain; display: block; margin: 0 auto 4px; }
    .inv-sig-line { border-top: 1.5px solid #111827; padding-top: 5px; font-weight: 700; }
  `;

  return openPrintWindow(`Invoice - Bill #${b.billNo}`, body, styles, 920, 780);
}

/* ============================================================================
 * 4. PRINT DELIVERY CHALLAN (A4 Landscape — 2-Copy: Store & Receiver) [PDF 1]
 * ============================================================================ */
export function printDeliveryChallan(record, school = {}) {
  const b = normalizeBillForPrint(record);
  const printDate = fmtDateSlash(new Date());
  const classSection = [b.className, b.section].filter(Boolean).join(" - ");

  const renderCopy = (copyLabel) => {
    const itemRows = b.items
      .map(
        (it) => `
        <tr>
          <td>${escapeHtml(String(it.itemName || "-").toUpperCase())}</td>
          <td>${it.quantity || 0}</td>
        </tr>`
      )
      .join("");

    return `
      <div class="copy-col">
        ${renderDualSchoolHead(school)}
        <div class="copy-tag">(${copyLabel})</div>
        <div class="challan-heading">DELIVERY CHALLAN</div>
        <div class="ref-no">Ref No : ${escapeHtml(b.billNo)}</div>

        <div class="meta-grid">
          <div>
            <div><strong>Name:</strong> ${escapeHtml(b.studentName)}</div>
            <div><strong>Father:</strong> ${escapeHtml(b.fatherName)}</div>
            <div><strong>Phone:</strong> ${escapeHtml(b.contact)}</div>
            <div><strong>Date:</strong> ${escapeHtml(fmtDateIso(b.date))}</div>
          </div>
          <div>
            <div><strong>Username:</strong> ${escapeHtml(b.username)}</div>
            <div><strong>Class:</strong> ${escapeHtml(classSection)}</div>
            <div><strong>Adm No:</strong> ${escapeHtml(b.admissionNo)}</div>
          </div>
        </div>

        <table class="tbl">
          <thead>
            <tr>
              <th>Item sell</th>
              <th style="width:120px;">Quantity</th>
            </tr>
          </thead>
          <tbody>${itemRows}</tbody>
        </table>

        <div class="print-dt">Print Date: ${printDate}</div>
        <div class="copy-foot">
          <div>Received By</div>
          <div class="sig-wrap">
            ${school.principalSignature ? `<img class="sig-img" src="${escapeHtml(school.principalSignature)}" alt="Sign" />` : ""}
            <div>Signature</div>
          </div>
        </div>
      </div>`;
  };

  const styles = `
    @page { size: A4 landscape; margin: 8mm; }
    body { margin: 0; font-family: Arial, sans-serif; color: #111827; background: #fff; }
    .dual-wrap { display: flex; width: 100%; min-height: 190mm; }
    .copy-col { width: 50%; padding: 8px 16px; }
    .copy-col:first-child { border-right: 1.5px dashed #9ca3af; }
    .sch-head { display: flex; align-items: center; justify-content: space-between; border-bottom: 1.5px solid #111827; padding-bottom: 8px; margin-bottom: 8px; gap: 8px; }
    .sch-logo { width: 44px; height: 44px; object-fit: contain; border-radius: 50%; flex-shrink: 0; }
    .sch-logo-spacer { width: 44px; flex-shrink: 0; }
    .sch-text { text-align: center; flex: 1; }
    .sch-name { font-size: 13px; font-weight: 800; letter-spacing: 0.3px; }
    .sch-addr { font-size: 9px; margin-top: 2px; color: #1f2937; }
    .sch-sub { font-size: 8.5px; margin-top: 1px; color: #374151; }
    .copy-tag { text-align: center; font-size: 11px; font-weight: 700; margin-top: 4px; }
    .challan-heading { text-align: center; font-size: 14px; font-weight: 800; margin: 6px 0 2px; letter-spacing: 0.4px; }
    .ref-no { text-align: center; font-size: 12px; font-weight: 600; margin-bottom: 12px; }
    .meta-grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 6px 12px; font-size: 10px; line-height: 1.65; margin-bottom: 12px; }
    .tbl { width: 100%; border-collapse: collapse; font-size: 10px; margin-bottom: 16px; }
    .tbl th, .tbl td { border: 1px solid #1f2937; padding: 5px 7px; text-align: left; }
    .tbl th { background: #10b981; color: #ffffff; font-weight: 700; }
    .print-dt { font-size: 9.5px; margin-top: 16px; }
    .copy-foot { display: flex; justify-content: space-between; align-items: flex-end; font-size: 10px; margin-top: 28px; }
    .sig-wrap { text-align: center; }
    .sig-img { height: 24px; max-width: 90px; object-fit: contain; display: block; margin: 0 auto 2px; }
  `;

  return openPrintWindow(
    `Delivery Challan - Ref #${b.billNo}`,
    `<div class="dual-wrap">${renderCopy("Store Copy")}${renderCopy("Receiver Copy")}</div>`,
    styles
  );
}
