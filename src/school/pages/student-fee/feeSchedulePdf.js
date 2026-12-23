import { jsPDF } from "jspdf";
import * as XLSX from "xlsx";
import { baseUrl } from "../../../environment";

const fmtAmount = (value) => {
  const num = Number(value) || 0;
  if (!num) return "-";
  return num.toLocaleString("en-IN", { maximumFractionDigits: 2 });
};

const fmtTotal = (value) => {
  const num = Number(value) || 0;
  return num.toLocaleString("en-IN", { maximumFractionDigits: 2 });
};

const safeFilename = (str) =>
  String(str || "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "");

const loadImageDataUrl = async (rawUrl) => {
  const url = String(rawUrl || "").trim();
  if (!url || typeof window === "undefined") return null;

  const toPngFromImage = (src) =>
    new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          const w = img.naturalWidth || img.width || 128;
          const h = img.naturalHeight || img.height || 128;
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          resolve({
            dataUrl: canvas.toDataURL("image/png"),
            width: w,
            height: h,
          });
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });

  const tryLoad = async (src) => {
    try {
      const res = await fetch(src, { mode: "cors" });
      if (res.ok) {
        const blob = await res.blob();
        const objectUrl = URL.createObjectURL(blob);
        const loaded = await toPngFromImage(objectUrl);
        URL.revokeObjectURL(objectUrl);
        if (loaded) return loaded;
      }
    } catch {
      // Fall through to direct Image load attempt
    }
    return toPngFromImage(src);
  };

  if (url.startsWith("data:image/")) {
    return toPngFromImage(url);
  }

  if (/^https?:\/\//i.test(url)) {
    return tryLoad(url);
  }

  // Relative school_image values are files served by the API server under
  // /images/uploaded/school/ (same convention used by the report pages).
  const serverBase = baseUrl.replace(/\/api\/?$/, "");
  const cleaned = url.replace(/^\/+/, "").replace(/\\/g, "/");
  const fileName = cleaned
    .replace(/^images\//, "")
    .replace(/^uploaded\/school\//, "")
    .replace(/^uploaded\//, "");
  const candidates = [
    `${serverBase}/images/uploaded/school/${fileName}`,
    `${serverBase}/images/${cleaned}`,
    `${serverBase}/${cleaned}`,
    `${window.location.origin}/${cleaned}`,
  ];

  for (const candidate of candidates) {
    const loaded = await tryLoad(candidate);
    if (loaded) return loaded;
  }
  return null;
};

/**
 * Generates and downloads a print-ready A4 Landscape PDF for the Class-Wise Fee Schedule.
 */
export async function downloadClassFeeSchedulePdf(schedule) {
  if (!schedule) return;

  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth(); // 297
  const pageHeight = doc.internal.pageSize.getHeight(); // 210
  const marginX = 12;
  const usableWidth = pageWidth - marginX * 2; // 273

  const terms = Array.isArray(schedule.terms) ? schedule.terms : [];
  const rows = Array.isArray(schedule.rows) ? schedule.rows : [];
  const termTotals = schedule.termTotals || {};
  const grandTotal = Number(schedule.grandTotal) || 0;
  const dueDates = Array.isArray(schedule.dueDates) ? schedule.dueDates : [];
  const school = schedule.school || {};

  // Brand top bar
  doc.setFillColor(234, 88, 12); // #ea580c
  doc.rect(0, 0, pageWidth, 3, "F");

  // School logo (left side, if available)
  const logoInfo = await loadImageDataUrl(school.logo);
  const logoBox = 14;
  const logoY = 6.5;
  let headerTextX = marginX;
  if (logoInfo?.dataUrl) {
    const ratio = logoInfo.width && logoInfo.height ? logoInfo.width / logoInfo.height : 1;
    let drawW = logoBox;
    let drawH = logoBox;
    if (ratio > 1) {
      drawH = logoBox / ratio;
    } else if (ratio < 1) {
      drawW = logoBox * ratio;
    }
    const offsetX = marginX + (logoBox - drawW) / 2;
    const offsetY = logoY + (logoBox - drawH) / 2;
    doc.addImage(logoInfo.dataUrl, "PNG", offsetX, offsetY, drawW, drawH);
    headerTextX = marginX + logoBox + 4;
  }

  // School header
  let cursorY = logoInfo?.dataUrl ? 12.2 : 12;
  const schoolName = (school.name || "SCHOOL FEE SCHEDULE").toUpperCase();
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text(schoolName, headerTextX, cursorY);

  // Right-aligned session/class badge box
  const metaTitle = `Session: ${schedule.session || "-"}  |  Class: ${schedule.className || "-"}${
    schedule.section ? ` (${schedule.section})` : ""
  }`;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(234, 88, 12);
  doc.text(metaTitle, pageWidth - marginX, cursorY, { align: "right" });

  cursorY += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  const subParts = [
    school.address,
    school.phone ? `Phone: ${school.phone}` : "",
    school.email ? `Email: ${school.email}` : "",
    school.affiliationNo ? `Affiliation No: ${school.affiliationNo}` : "",
  ].filter(Boolean);
  if (subParts.length) {
    const maxSubWidth = usableWidth - (headerTextX - marginX) - 60;
    const subText = doc.splitTextToSize(subParts.join("  |  "), Math.max(maxSubWidth, 80));
    doc.text(subText[0], headerTextX, cursorY);
  }
  const generatedStr = `Generated: ${new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })}`;
  doc.text(generatedStr, pageWidth - marginX, cursorY, { align: "right" });

  // Divider + Section heading
  cursorY = logoInfo?.dataUrl ? Math.max(cursorY + 4.5, logoY + logoBox + 2.5) : cursorY + 4.5;
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.35);
  doc.line(marginX, cursorY, pageWidth - marginX, cursorY);

  cursorY += 7;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(234, 88, 12);
  doc.text("CLASS-WISE FEE SCHEDULE", marginX, cursorY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Fee Heads: ${rows.length}   |   Terms: ${terms.length}   |   Annual Total: INR ${fmtTotal(grandTotal)}`,
    pageWidth - marginX,
    cursorY,
    { align: "right" }
  );

  cursorY += 5;

  // Dynamic column geometry
  const termCount = Math.max(terms.length, 1);
  const feeColWidth = termCount > 12 ? 42 : 50;
  const totalColWidth = 22;
  const remainingWidth = usableWidth - feeColWidth - totalColWidth;
  const termColWidth = remainingWidth / termCount;

  const headerFontSize = termCount > 12 ? 6.5 : termCount > 9 ? 7.2 : 8;
  const bodyFontSize = termCount > 12 ? 7 : 8;
  const headerHeight = 9.5;
  const rowHeight = 8.5;

  const drawTableHeader = (y) => {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.25);
    doc.rect(marginX, y, usableWidth, headerHeight, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(headerFontSize);
    doc.setTextColor(30, 41, 59);

    let x = marginX;
    doc.text("Fee Type", x + 2.5, y + headerHeight / 2 + 1.2);
    x += feeColWidth;

    terms.forEach((term) => {
      doc.line(x, y, x, y + headerHeight);
      const label = String(term.name || "").toUpperCase();
      const shortLabel =
        termColWidth < 16 && label.length > 6 ? label.slice(0, 3) : label.length > 10 && termColWidth < 20 ? label.slice(0, 8) : label;
      doc.text(shortLabel, x + termColWidth - 2, y + headerHeight / 2 + 1.2, { align: "right" });
      x += termColWidth;
    });

    doc.line(x, y, x, y + headerHeight);
    doc.text("Total", x + totalColWidth - 2.5, y + headerHeight / 2 + 1.2, { align: "right" });
    return y + headerHeight;
  };

  cursorY = drawTableHeader(cursorY);

  const ensureSpace = (neededHeight) => {
    if (cursorY + neededHeight > pageHeight - 18) {
      doc.addPage();
      doc.setFillColor(234, 88, 12);
      doc.rect(0, 0, pageWidth, 2, "F");
      cursorY = 12;
      cursorY = drawTableHeader(cursorY);
    }
  };

  // Data rows
  rows.forEach((row, idx) => {
    ensureSpace(rowHeight);
    if (idx % 2 === 1) {
      doc.setFillColor(252, 253, 255);
      doc.rect(marginX, cursorY, usableWidth, rowHeight, "F");
    }
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.rect(marginX, cursorY, usableWidth, rowHeight, "S");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(bodyFontSize);
    doc.setTextColor(51, 65, 85);

    let x = marginX;
    const feeLabel = doc.splitTextToSize(String(row.feeType || ""), feeColWidth - 4)[0] || "";
    doc.text(feeLabel, x + 2.5, cursorY + rowHeight / 2 + 1.2);
    x += feeColWidth;

    terms.forEach((term) => {
      doc.line(x, cursorY, x, cursorY + rowHeight);
      const val = row.cells?.[term.key] ?? 0;
      doc.setTextColor(val ? 51 : 148, val ? 65 : 163, val ? 85 : 184);
      doc.text(fmtAmount(val), x + termColWidth - 2, cursorY + rowHeight / 2 + 1.2, { align: "right" });
      x += termColWidth;
    });

    doc.line(x, cursorY, x, cursorY + rowHeight);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.text(fmtTotal(row.total), x + totalColWidth - 2.5, cursorY + rowHeight / 2 + 1.2, { align: "right" });

    cursorY += rowHeight;
  });

  // Term Total footer row
  ensureSpace(rowHeight + 2);
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.rect(marginX, cursorY, usableWidth, rowHeight + 0.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(bodyFontSize + 0.2);
  doc.setTextColor(15, 23, 42);

  let fx = marginX;
  doc.text("Term Total", fx + 2.5, cursorY + rowHeight / 2 + 1.4);
  fx += feeColWidth;

  terms.forEach((term) => {
    doc.line(fx, cursorY, fx, cursorY + rowHeight + 0.5);
    doc.setTextColor(15, 23, 42);
    doc.text(fmtTotal(termTotals[term.key] || 0), fx + termColWidth - 2, cursorY + rowHeight / 2 + 1.4, {
      align: "right",
    });
    fx += termColWidth;
  });

  doc.line(fx, cursorY, fx, cursorY + rowHeight + 0.5);
  doc.setTextColor(2, 132, 199); // #0284c7 blue accent matching screenshot
  doc.text(fmtTotal(grandTotal), fx + totalColWidth - 2.5, cursorY + rowHeight / 2 + 1.4, { align: "right" });

  cursorY += rowHeight + 7;

  // Due Dates Strip
  if (dueDates.length) {
    const dueLine = dueDates.map((d) => `${d.term}: ${d.dueDate}`).join("  •  ");
    doc.setFontSize(8);
    const wrapped = doc.splitTextToSize(`Due dates: ${dueLine}`, usableWidth - 6);
    const boxHeight = Math.max(10, wrapped.length * 4.2 + 4.5);

    if (cursorY + boxHeight > pageHeight - 16) {
      doc.addPage();
      cursorY = 14;
    }

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(marginX, cursorY, usableWidth, boxHeight, 1.5, 1.5, "FD");

    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    doc.text(wrapped, marginX + 3, cursorY + 5);
  }

  // Page numbers & footer
  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.25);
    doc.line(marginX, pageHeight - 11, pageWidth - marginX, pageHeight - 11);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(`${school.name || "School ERP"} — Official Class-Wise Fee Schedule`, marginX, pageHeight - 6.5);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - marginX, pageHeight - 6.5, { align: "right" });
  }

  const filename = `Fee_Schedule_${safeFilename(schedule.className || "Class")}_${safeFilename(
    schedule.session || "Session"
  )}.pdf`;
  doc.save(filename);
}

/**
 * Generates and downloads an Excel (.xlsx) workbook with the Fee Schedule matrix & due dates.
 */
export function downloadClassFeeScheduleExcel(schedule) {
  if (!schedule) return;
  const terms = Array.isArray(schedule.terms) ? schedule.terms : [];
  const rows = Array.isArray(schedule.rows) ? schedule.rows : [];
  const termTotals = schedule.termTotals || {};
  const dueDates = Array.isArray(schedule.dueDates) ? schedule.dueDates : [];
  const schoolName = schedule.school?.name || "School Fee Schedule";

  const sheetData = [
    [schoolName],
    [`CLASS-WISE FEE SCHEDULE — Class: ${schedule.className || "-"} | Session: ${schedule.session || "-"}`],
    [],
    ["Fee Type", ...terms.map((t) => t.name), "Total"],
    ...rows.map((row) => [
      row.feeType,
      ...terms.map((t) => Number(row.cells?.[t.key]) || 0),
      Number(row.total) || 0,
    ]),
    ["Term Total", ...terms.map((t) => Number(termTotals[t.key]) || 0), Number(schedule.grandTotal) || 0],
    [],
    ["Due Dates", ...terms.map((t) => dueDates.find((d) => d.key === t.key || d.term === t.name)?.dueDate || "-")],
  ];

  const ws = XLSX.utils.aoa_to_sheet(sheetData);
  ws["!cols"] = [{ wch: 24 }, ...terms.map(() => ({ wch: 13 })), { wch: 14 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Fee Schedule");
  const filename = `Fee_Schedule_${safeFilename(schedule.className || "Class")}_${safeFilename(
    schedule.session || "Session"
  )}.xlsx`;
  XLSX.writeFile(wb, filename);
}

