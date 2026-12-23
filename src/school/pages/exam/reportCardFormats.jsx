import React from "react";
import PropTypes from "prop-types";

/* ═══════════ Report Card & Progress Report — shared renderers ═══════════
   All formats render one A4 page per student inside .rc-page (print page-break).
   Data comes from GET /exam/report-card-data payload. */

export const FORMATS = [
  { id: "cbse", label: "CBSE Pattern" },
  { id: "progress", label: "Progress Report" },
  { id: "standard", label: "Standard Marks" },
  { id: "converted", label: "Converted Marks" },
  { id: "weightage", label: "Weightage Total" },
  { id: "kg", label: "KG Progress" },
  { id: "general", label: "Report Card" },
];

export const fmtDate = (v) => {
  if (!v) return "-";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleDateString("en-IN");
};
export const fmtDateDash = (v) => {
  if (!v) return "-";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return String(v);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
};
export const fmtDateSlash = (v) => {
  if (!v) return "-";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return String(v);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};
export const formatHeight = (raw, unit = "cm") => {
  if (raw === undefined || raw === null || raw === "") return "-";
  const str = String(raw).trim();
  const num = Number(str);
  if (!Number.isFinite(num) || num <= 0) return str;
  if (unit === "ft/in") {
    const totalIn = Math.round(num / 2.54);
    const ft = Math.floor(totalIn / 12);
    const inches = totalIn % 12;
    return `${ft}' ${inches}"`;
  }
  return `${num} cm`;
};
const r2 = (n) => Math.round(n * 100) / 100;

export const rcTheme = (design = {}) => ({
  headerBg: design.headerColor || "#1a4a7c",
  headerText: design.textColor || "#ffffff",
  headerSubtext: design.subtextColor || "#e0e0e0",
  header: "#0f172a",
  text: "#0f172a",
  subtext: "#475569",
  tableHead: design.tableHeaderColor || design.headerColor || "#1a4a7c",
  accent: design.accentColor || "#14b895",
  soft: "#f8fafc",
  line: "#94a3b8",
});

/* ── lookups ─────────────────────────────────────────────── */
const pick = (map, student) => {
  if (!map) return null;
  for (const k of student.keys || []) {
    if (map[k]) return map[k];
  }
  if (student.value && map[`id:${student.value}`]) return map[`id:${student.value}`];
  if (student.admissionNo && map[`adm:${student.admissionNo}`]) return map[`adm:${student.admissionNo}`];
  const studentName = `${student.studentName || ""}`.trim().toLowerCase();
  if (studentName && map[`name:${studentName}`]) return map[`name:${studentName}`];
  return null;
};
export const getMarks = (payload, student) => pick(payload.marksByStudent, student) || {};

const normSub = (s) => String(s || "").trim().toLowerCase();
export function subjectCell(subjects, name) {
  if (!subjects || !name) return null;
  if (subjects[name]) return subjects[name];
  const n = normSub(name);
  const key = Object.keys(subjects).find((k) => normSub(k) === n);
  return key ? subjects[key] : null;
}
export const getCoScholastic = (payload, student) => pick(payload.coScholasticByStudent, student) || {};
export const getRemarks = (payload, student) => {
  const map = payload?.remarksByStudent;
  if (!map || !student) return { subjects: {}, general: "" };
  const keys = [
    ...(student.keys || []),
    student.value ? `id:${student.value}` : "",
    student.admissionNo ? `adm:${student.admissionNo}` : "",
    student.studentName ? `name:${String(student.studentName).trim().toLowerCase()}` : "",
  ].filter(Boolean);
  const subjects = {};
  let general = "";
  const seen = new Set();
  keys.forEach((k) => {
    if (seen.has(k) || !map[k]) return;
    seen.add(k);
    const entry = map[k];
    if (!general && entry.general) general = entry.general;
    Object.entries(entry.subjects || {}).forEach(([sub, val]) => {
      if (val && !subjectCell(subjects, sub)) subjects[sub] = val;
    });
  });
  return { subjects, general };
};
const formatSubjectRemarksSummary = (subjectsMap = {}, subjectList = []) => {
  const parts = [];
  const used = new Set();
  (subjectList || []).forEach((sn) => {
    const val = subjectCell(subjectsMap, sn);
    if (val) {
      parts.push(`${sn}: ${val}`);
      used.add(normSub(sn));
    }
  });
  Object.entries(subjectsMap || {}).forEach(([sub, val]) => {
    if (val && !used.has(normSub(sub))) parts.push(`${sub}: ${val}`);
  });
  return parts.join(" | ");
};

export const gradeForPct = (bands, pct) =>
  (bands || []).find((b) => pct >= b.minPct && pct <= b.maxPct) || null;

// exams selected by the generator filters (examName / examType / term)
export const scopeExams = (payload, filters = {}) => {
  const exams = payload.exams || [];
  const f = exams.filter((e) =>
    (!filters.examName || e.examName === filters.examName) &&
    (!filters.examType || e.examType === filters.examType) &&
    (!filters.term || e.term === filters.term));
  return f.length ? f : exams;
};

// per-subject consolidated marks across the scoped exams
export function consolidatedSubjects(payload, student, exams) {
  const marks = getMarks(payload, student);
  const out = [];
  (payload.subjects || []).forEach((sub) => {
    let obtained = 0, max = 0, has = false;
    const perExam = [];
    exams.forEach((e) => {
      const cell = subjectCell(marks[e.key]?.subjects, sub.name);
      if (cell) {
        has = true;
        obtained += cell.obtained || 0;
        max += cell.max || sub.maxMarks || 100;
        perExam.push({ exam: e, ...cell });
      }
    });
    out.push({ name: sub.name, maxMarks: sub.maxMarks, obtained, max: max || (has ? 0 : sub.maxMarks || 100), hasMark: has, perExam });
  });
  return out;
}

export function totals(cells) {
  const marked = cells.filter((c) => c.hasMark);
  const totalObtained = marked.reduce((s, c) => s + c.obtained, 0);
  const totalMax = marked.reduce((s, c) => s + c.max, 0);
  const pct = totalMax ? r2((totalObtained / totalMax) * 100) : null;
  return { totalObtained, totalMax, pct, markedCount: marked.length };
}

// ── marks conversion (admin-configurable, never hardcoded) ──
export function convertPct(pct, conv = {}) {
  if (!conv?.enabled || pct === null || pct === undefined) return pct;
  if (conv.mode === "ranges" && Array.isArray(conv.rules) && conv.rules.length) {
    const rule = conv.rules.find((r) => pct >= Number(r.fromMin) && pct <= Number(r.fromMax));
    if (!rule) return pct;
    const span = Number(rule.fromMax) - Number(rule.fromMin);
    const toSpan = Number(rule.toMax) - Number(rule.toMin);
    if (!span) return Number(rule.toMin);
    return r2(Number(rule.toMin) + ((pct - Number(rule.fromMin)) / span) * toSpan);
  }
  // linear: converted = pct * slope + intercept, capped
  const slope = Number(conv.slope ?? 1);
  const intercept = Number(conv.intercept ?? 0);
  const cap = conv.cap === "" || conv.cap === null || conv.cap === undefined ? 100 : Number(conv.cap);
  const v = pct * slope + intercept;
  return r2(Math.min(Math.max(v, 0), cap));
}

const remarkFor = (pct, bands) => {
  const b = pct === null || pct === undefined ? null : gradeForPct(bands, pct);
  return b?.remark || b?.description || "";
};

/* ── shared building blocks ──────────────────────────────── */
const th = (theme, extra = {}) => ({
  border: `1px solid ${theme.line}`, padding: "4px 6px", fontSize: 10,
  fontWeight: 700, color: "#fff", background: theme.tableHead, textAlign: "center", whiteSpace: "nowrap", ...extra,
});
const td = (theme, extra = {}) => ({
  border: `1px solid ${theme.line}`, padding: "3px 6px", fontSize: 10.5,
  color: theme.text, textAlign: "center", whiteSpace: "nowrap", ...extra,
});

export function RCHeader({ payload, title, theme, session, classLabel, children }) {
  const d = payload.config?.design || {};
  const studentInfo = payload.config?.studentInfo || {};
  const otherSettings = payload.config?.otherSettings || {};
  const school = payload.school || {};
  const logo = d.logo || school.logo || "";
  const showBoardLogo = otherSettings.boardLogo ?? studentInfo.boardLogo;
  const boardLogo = showBoardLogo ? (d.boardLogo || school.boardLogo || "") : "";
  const schoolDetails = [
    otherSettings.registrationDescription && school.registrationDescription,
    otherSettings.affiliationNumber && school.affiliationNo ? `Affiliation No: ${school.affiliationNo}` : "",
  ].filter(Boolean).join("  |  ");
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ background: theme.headerBg, color: theme.headerText, borderRadius: 4, padding: "10px 14px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div style={{ width: 54, display: "flex", justifyContent: "flex-start" }}>
          {logo ? <img src={logo} alt="logo" style={{ height: 46, width: 46, objectFit: "contain", background: "#fff", borderRadius: 4, padding: 2 }} /> : null}
        </div>
        <div style={{ flex: 1, textAlign: "center" }}>
          <div style={{ fontSize: 17, fontWeight: 800, color: theme.headerText, letterSpacing: 0.5 }}>{d.schoolName || school.name || "School"}</div>
          <div style={{ fontSize: 10, color: theme.headerSubtext }}>{d.address || school.address || ""}</div>
          <div style={{ fontSize: 9.5, color: theme.headerSubtext }}>
            {[d.phone || school.phone ? `Ph: ${d.phone || school.phone}` : "", d.email || school.email ? `Email: ${d.email || school.email}` : ""].filter(Boolean).join("  |  ")}
          </div>
          {schoolDetails ? <div style={{ fontSize: 9.5, color: theme.headerSubtext, marginTop: 2 }}>{schoolDetails}</div> : null}
        </div>
        <div style={{ width: 54, display: "flex", justifyContent: "flex-end" }}>
          {boardLogo ? <img src={boardLogo} alt="board" style={{ height: 40, width: 40, objectFit: "contain", background: "#fff", borderRadius: 4, padding: 2 }} /> : null}
        </div>
      </div>
      <div style={{ textAlign: "center", borderBottom: `2px solid ${theme.accent}`, padding: "5px 0 4px" }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: theme.text, letterSpacing: 1 }}>{title}</div>
        <div style={{ fontSize: 10.5, fontWeight: 600, color: theme.subtext }}>
          {classLabel}{session ? ` · Session ${session}` : ""}{children}
          {otherSettings.showPromotedClass && payload.promotedClass ? ` · Promoted to ${payload.promotedClass}` : ""}
        </div>
        {otherSettings.showDate ? <div style={{ fontSize: 9, color: theme.subtext, marginTop: 2 }}>Date: {fmtDate(new Date())}</div> : null}
      </div>
    </div>
  );
}
RCHeader.propTypes = { payload: PropTypes.object.isRequired, title: PropTypes.string.isRequired, theme: PropTypes.object.isRequired, session: PropTypes.string, classLabel: PropTypes.string, children: PropTypes.node };

const infoCell = (theme, label, value) => (
  <div key={label} style={{ display: "flex", border: `1px solid ${theme.line}`, borderRadius: 3, overflow: "hidden", marginBottom: 4 }}>
    <div style={{ width: "36%", background: theme.soft, padding: "3px 6px", fontSize: 9.5, fontWeight: 700, color: theme.subtext, borderRight: `1px solid ${theme.line}` }}>{label}</div>
    <div style={{ flex: 1, padding: "3px 6px", fontSize: 11, fontWeight: 700, color: theme.text }}>{value || "-"}</div>
  </div>
);

export function RCStudentGrid({ payload, student, theme, showPhoto = true }) {
  const cfg = payload.config?.studentInfo || {};
  const other = payload.config?.otherSettings || {};
  const showAttendance = other.showAttendance ?? cfg.showAttendance;
  const cells = [];
  if (cfg.studentName !== false) cells.push(["Student's Name", (student.studentName || "").toUpperCase()]);
  if (cfg.className !== false) cells.push(["Class", student.className]);
  if (cfg.section !== false && student.section) cells.push(["Section", student.section]);
  if (cfg.rollNumber !== false) cells.push(["Roll No", student.rollNumber]);
  if (cfg.admissionNo !== false) cells.push(["Admission No", student.admissionNo]);
  if (cfg.fatherName !== false) cells.push(["Father's Name", (student.fatherName || "").toUpperCase()]);
  if (cfg.motherName !== false) cells.push(["Mother's Name", (student.motherName || "").toUpperCase()]);
  if (cfg.dob !== false) cells.push(["Date of Birth", fmtDate(student.dob)]);
  if (cfg.contactNumber) cells.push(["Contact", student.mobile]);
  if (cfg.height) cells.push(["Height", formatHeight(student.height, cfg.heightUnit)]);
  if (cfg.weight) cells.push(["Weight", student.weight ? `${student.weight} kg` : "-"]);
  if (showAttendance && student.attendance) {
    cells.push(["Attendance", `${student.attendance.present}/${student.attendance.total} (${student.attendance.percentage}%)`]);
  }
  const photo = cfg.profileImage && showPhoto ? student.photo : null;
  return (
    <div style={{ display: "flex", gap: 10, marginBottom: 8 }}>
      {photo ? <img src={photo} alt="" style={{ width: 64, height: 76, objectFit: "cover", borderRadius: 4, border: `1px solid ${theme.line}` }} /> : null}
      <div style={{ flex: 1, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", columnGap: 8 }}>{cells.map(([l, v]) => infoCell(theme, l, v))}</div>
    </div>
  );
}
RCStudentGrid.propTypes = { payload: PropTypes.object.isRequired, student: PropTypes.object.isRequired, theme: PropTypes.object.isRequired, showPhoto: PropTypes.bool };

export function RCSignatures({ payload, theme, classLabel }) {
  const cfg = { ...(payload.config?.studentInfo || {}), ...(payload.config?.otherSettings || {}) };
  const items = [];
  if (cfg.principalSignature !== false) items.push({ label: "Principal's Signature", img: cfg.signature ? (payload.school?.principalSignature || "") : "" });
  if (cfg.classTeacherSignature !== false) items.push({ label: "Class Teacher's Signature", img: "" });
  if (cfg.parentSignature !== false) items.push({ label: "Parent's Signature", img: "" });
  if (!items.length) return null;
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${items.length}, 1fr)`, columnGap: 30, marginTop: 34 }}>
      {items.map((it) => (
        <div key={it.label} style={{ textAlign: "center" }}>
          {it.img ? <img src={it.img} alt="" style={{ height: 34, marginBottom: 2 }} /> : null}
          <div style={{ borderTop: `1.5px solid ${theme.header}`, paddingTop: 4, fontSize: 10, fontWeight: 600, color: "#475569" }}>{it.label}{classLabel ? ` — ${classLabel}` : ""}</div>
        </div>
      ))}
    </div>
  );
}
RCSignatures.propTypes = { payload: PropTypes.object.isRequired, theme: PropTypes.object.isRequired, classLabel: PropTypes.string };

export function RCGradingTable({ payload, theme, highlightPct = null }) {
  const bands = payload.grading?.grades || [];
  if (!bands.length) return null;
  return (
    <div style={{ margin: "6px 0" }}>
      <div style={{ fontSize: 11.5, fontWeight: 800, color: theme.text, borderBottom: `1.5px solid ${theme.header}`, paddingBottom: 3, marginBottom: 4 }}>
        Scholastic Areas (Grading on {payload.grading?.name ? `${payload.grading.name} scale` : "percentage scale"})
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>{["GRADE", "MARKS RANGE", "POINTS", "DESCRIPTION"].map((h) => <th key={h} style={th(theme)}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {bands.map((b) => {
            const hit = highlightPct !== null && highlightPct !== undefined && highlightPct >= b.minPct && highlightPct <= b.maxPct;
            return (
              <tr key={b.grade} style={hit ? { background: "#fef9c3" } : {}}>
                <td style={{ ...td(theme), fontWeight: 800, color: hit ? "#b45309" : theme.text }}>{b.grade || "-"}</td>
                <td style={td(theme)}>{b.minPct}–{b.maxPct}%</td>
                <td style={td(theme)}>{b.gradePoint ?? "-"}</td>
                <td style={{ ...td(theme), textAlign: "left" }}>{b.remark || b.description || ""}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
RCGradingTable.propTypes = { payload: PropTypes.object.isRequired, theme: PropTypes.object.isRequired, highlightPct: PropTypes.number };

export function RCPerfBars({ cells, theme }) {
  const marked = cells.filter((c) => c.hasMark);
  if (!marked.length) return null;
  return (
    <div style={{ margin: "6px 0" }}>
      <div style={{ fontSize: 11.5, fontWeight: 800, color: theme.text, borderBottom: `1.5px solid ${theme.header}`, paddingBottom: 3, marginBottom: 5 }}>Subject-wise Performance</div>
      {marked.map((c) => {
        const pct = c.max ? r2((c.obtained / c.max) * 100) : 0;
        return (
          <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <div style={{ width: 70, fontSize: 10, fontWeight: 600, color: "#475569", textAlign: "right", flexShrink: 0 }}>{c.name}</div>
            <div style={{ flex: 1, height: 10, background: "#e2e8f0", borderRadius: 5, overflow: "hidden" }}>
              <div style={{ width: `${Math.min(pct, 100)}%`, height: "100%", background: pct >= 60 ? "#059669" : pct >= 40 ? "#0284c7" : "#e11d48", borderRadius: 5 }} />
            </div>
            <div style={{ width: 44, fontSize: 10, fontWeight: 700, color: theme.text }}>{pct}%</div>
          </div>
        );
      })}
    </div>
  );
}
RCPerfBars.propTypes = { cells: PropTypes.array.isRequired, theme: PropTypes.object.isRequired };

const overallBlock = (theme, t, grade, remark, { showMarks = true, showGrade = true } = {}) => (
  <div style={{ fontSize: 11.5, fontWeight: 700, color: theme.subtext, lineHeight: 1.9 }}>
    {showMarks ? <div>Overall Marks: <b>{t.pct !== null ? `${t.totalObtained}/${t.totalMax}` : "-"}</b></div> : null}
    <div>Overall Percentage: <b>{t.pct !== null ? `${t.pct}%` : "-"}</b></div>
    {showGrade ? <div>Overall Grade: <b>{grade || "-"}</b></div> : null}
    {remark ? <div style={{ color: theme.accent }}>Remarks: {remark}</div> : null}
  </div>
);

/* ═══════════ A. CBSE PATTERN (Matches Progress Report PDF) ═══════════ */
export function FormatCBSE({ payload, student, theme, classLabel, exams }) {
  const cfg = payload.config || {};
  const d = cfg.design || {};
  const es = cfg.examSettings || {};
  const si = cfg.studentInfo || {};
  const os = cfg.otherSettings || {};
  const coSettings = cfg.coScholastic || {};
  const school = payload.school || {};

  const marks = getMarks(payload, student);
  const bands = payload.grading?.grades || [];
  const remarks = getRemarks(payload, student);
  const coMarks = getCoScholastic(payload, student);

  const barBg = theme.accent || "#14b895";
  const showBoardLogo = os.boardLogo ?? si.boardLogo;
  const showAttendance = os.showAttendance ?? si.showAttendance;
  const showClassTeacherSign = os.classTeacherSignature ?? si.classTeacherSignature;
  const showSignatureImg = os.signature ?? si.signature;
  const schoolLogo = d.logo || school.logo || "";
  const boardLogoUrl = showBoardLogo ? (d.boardLogo || school.boardLogo || "") : "";

  // Group scoped exams by Term
  const termGroups = [];
  const termMap = new Map();
  (exams || []).forEach((e) => {
    const tName = e.term || e.examName || "Term 1";
    if (!termMap.has(tName)) {
      const grp = { term: tName, exams: [] };
      termMap.set(tName, grp);
      termGroups.push(grp);
    }
    termMap.get(tName).exams.push(e);
  });

  // Subjects ordered from payload.subjects + any extra subjects found in student marks
  const subjectList = [];
  const seenSub = new Set();
  (payload.subjects || []).forEach((s) => {
    const k = normSub(s.name);
    if (k && !seenSub.has(k)) { seenSub.add(k); subjectList.push(s.name); }
  });
  (exams || []).forEach((e) => {
    Object.keys(marks[e.key]?.subjects || {}).forEach((sn) => {
      const k = normSub(sn);
      if (k && !seenSub.has(k)) { seenSub.add(k); subjectList.push(sn); }
    });
  });

  const weightForExam = (e) => {
    const list = cfg.weightage || [];
    const found = list.find((w) =>
      (w.examName && w.examName === e.examName) ||
      (w.term && w.term === e.term && (!w.examType || w.examType === e.examType)) ||
      (w.label && w.label === e.examName));
    if (found && Number(found.weightage) > 0) return Number(found.weightage);
    const mapWt = payload.examTypeWeights?.[String(e.examType || "").trim().toLowerCase()];
    return Number(mapWt) || 0;
  };

  // Build column metadata per term group
  const hasExamCols = termGroups.length > 0;
  const groupCols = termGroups.map((grp) => {
    const cols = [];
    grp.exams.forEach((e) => {
      cols.push({ kind: "exam", exam: e, label: e.examName || e.examType || "Exam" });
      if (es.examGrade) cols.push({ kind: "examGrade", exam: e, label: "Grade" });
    });
    if (es.termTotal !== false) {
      cols.push({ kind: "termTotal", exams: grp.exams, label: "Term Total" });
    }
    if (es.showWeightage && grp.exams.some((e) => weightForExam(e) > 0)) {
      cols.push({ kind: "termWeightage", exams: grp.exams, label: "Weightage" });
    }
    if (es.termTotalGrade) {
      cols.push({ kind: "termGrade", exams: grp.exams, label: "Grade" });
    }
    return { term: grp.term, cols };
  });

  const showSubjectRemarksCol = Boolean(es.subjectRemarks);
  const trailingCols = [];
  if (hasExamCols && es.overall) trailingCols.push({ kind: "overall", label: "OverAll" });
  if (hasExamCols && es.overallGrade) trailingCols.push({ kind: "overallGrade", label: "OverAll Grade" });
  if (hasExamCols && showSubjectRemarksCol) trailingCols.push({ kind: "subjectRemark", label: "Remarks" });

  const allDynamicCols = [...groupCols.flatMap((g) => g.cols), ...trailingCols];
  const totalTableCols = 1 + (allDynamicCols.length || 1);

  // Compute column totals & percentages
  const colTotals = allDynamicCols.map((col) => {
    let obtained = 0;
    let max = 0;
    let wtScore = 0;
    let wtTotal = 0;
    let has = false;
    if (col.kind === "exam") {
      subjectList.forEach((sn) => {
        const c = subjectCell(marks[col.exam.key]?.subjects, sn);
        if (c) { has = true; obtained += Number(c.obtained) || 0; max += Number(c.max) || 0; }
      });
    } else if (col.kind === "termTotal" || col.kind === "termGrade" || col.kind === "termWeightage") {
      col.exams.forEach((e) => {
        const wt = weightForExam(e);
        let eObt = 0;
        let eMax = 0;
        let eHas = false;
        subjectList.forEach((sn) => {
          const c = subjectCell(marks[e.key]?.subjects, sn);
          if (c) { eHas = true; has = true; eObt += Number(c.obtained) || 0; eMax += Number(c.max) || 0; }
        });
        obtained += eObt;
        max += eMax;
        if (eHas && eMax > 0 && wt > 0) {
          wtScore += ((eObt / eMax) * wt);
          wtTotal += wt;
        }
      });
    } else if (col.kind === "overall" || col.kind === "overallGrade") {
      (exams || []).forEach((e) => {
        subjectList.forEach((sn) => {
          const c = subjectCell(marks[e.key]?.subjects, sn);
          if (c) { has = true; obtained += Number(c.obtained) || 0; max += Number(c.max) || 0; }
        });
      });
    }
    const pct = max > 0 ? r2((obtained / max) * 100) : null;
    const wtPct = wtTotal > 0 ? r2(wtScore) : null;
    return { has, obtained: r2(obtained), max: r2(max), pct, wtPct, wtTotal };
  });

  const cellBorder = "1px solid #1e293b";
  const tdBase = { border: cellBorder, padding: "4px 7px", fontSize: 10.5, color: "#000", lineHeight: 1.25 };

  const overallPctForRemark = (() => {
    let obt = 0;
    let max = 0;
    let has = false;
    (exams || []).forEach((e) => {
      subjectList.forEach((sn) => {
        const c = subjectCell(marks[e.key]?.subjects, sn);
        if (c) {
          has = true;
          obt += Number(c.obtained) || 0;
          max += Number(c.max) || 0;
        }
      });
    });
    return has && max > 0 ? r2((obt / max) * 100) : null;
  })();
  const gradeRemark = overallPctForRemark !== null ? remarkFor(overallPctForRemark, bands) : "";
  const cbseFinalRemark = es.subjectRemarks
    ? (remarks.general || cfg.remarks || formatSubjectRemarksSummary(remarks.subjects, subjectList) || gradeRemark || "")
    : (gradeRemark || remarks.general || cfg.remarks || "");

  const schoolName = (d.schoolName || school.name || "SCHOOL NAME").toUpperCase();
  const schoolAddress = (d.address || school.address || "").toUpperCase();
  const schoolEmail = d.email || school.email || "";
  const schoolPhone = d.phone || school.phone || "";
  const contactLine = [schoolEmail ? `Email: ${schoolEmail}` : "", schoolPhone ? `Ph: ${schoolPhone}` : ""].filter(Boolean).join(" | ");
  const classText = `${classLabel || student.className || ""}${student.section ? ` ${student.section}` : ""}`.trim();

  const leftInfoRows = [
    ["Student's Name", (student.studentName || "-").toUpperCase(), true],
    ["Father's Name", (student.fatherName || "-").toUpperCase(), false],
    ...(si.motherName !== false ? [["Mother's Name", (student.motherName || "-").toUpperCase(), false]] : []),
    ...(si.height ? [["Height", formatHeight(student.height, si.heightUnit), false]] : []),
    ...(showAttendance && student.attendance ? [["Attendance", `${student.attendance.present}/${student.attendance.total} (${student.attendance.percentage}%)`, false]] : []),
  ];
  const rightInfoRows = [
    ["Roll No.", student.rollNumber || "-", false],
    ...(si.admissionNo !== false ? [["Admission No.", student.admissionNo || "-", false]] : []),
    ...(si.dob !== false ? [["Date of Birth", fmtDateDash(student.dob), false]] : []),
    ...(si.weight ? [["Weight", student.weight ? `${student.weight} kg` : "-", false]] : []),
    ...(si.contactNumber ? [["Contact No.", student.mobile || "-", false]] : []),
  ];

  const gradingScaleText = (bands.length ? bands : [])
    .map((b) => `${b.grade}>=${b.minPct}(${b.gradePoint ?? 0}Points)`)
    .join("; ");

  return (
    <div
      className="rc-page"
      style={{
        background: "#fff",
        border: "1px solid #000",
        padding: "14px 18px 18px",
        fontFamily: "Arial, Helvetica, sans-serif",
        color: "#000",
        boxSizing: "border-box",
      }}
    >
      {/* Header: Logo left, School Info + Progress Report centered, Board logo right */}
      <div style={{ display: "grid", gridTemplateColumns: "82px 1fr 82px", alignItems: "start", marginBottom: 14 }}>
        <div style={{ display: "flex", justifyContent: "flex-start" }}>
          {schoolLogo ? <img src={schoolLogo} alt="School Logo" style={{ width: 68, height: 68, objectFit: "contain" }} /> : null}
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 16.5, fontWeight: 700, color: "#000", letterSpacing: 0.3, lineHeight: 1.2 }}>{schoolName}</div>
          {schoolAddress ? (
            <div style={{ fontSize: 10.5, color: "#000", marginTop: 3, lineHeight: 1.35 }}>{schoolAddress}</div>
          ) : null}
          {contactLine ? (
            <div style={{ fontSize: 10, color: "#000", marginTop: 6 }}>{contactLine}</div>
          ) : null}
          {os.affiliationNumber && school.affiliationNo ? (
            <div style={{ fontSize: 9.5, color: "#000", marginTop: 2 }}>Affiliation No: {school.affiliationNo}</div>
          ) : null}
          {os.registrationDescription && school.registrationDescription ? (
            <div style={{ fontSize: 9.5, color: "#000", marginTop: 2 }}>{school.registrationDescription}</div>
          ) : null}
          <div style={{ fontSize: 13.5, fontWeight: 700, color: "#000", marginTop: 8 }}>Progress Report</div>
          {classText ? (
            <div style={{ fontSize: 10.5, fontWeight: 700, color: "#000", marginTop: 4 }}>Class : {classText}</div>
          ) : null}
          {payload.session ? (
            <div style={{ fontSize: 10.5, fontWeight: 700, color: "#000", marginTop: 3 }}>Academic Session: {payload.session}</div>
          ) : null}
          {os.showPromotedClass && payload.promotedClass ? (
            <div style={{ fontSize: 10, fontWeight: 700, color: "#000", marginTop: 2 }}>Promoted to Class : {payload.promotedClass}</div>
          ) : null}
          {os.showDate ? (
            <div style={{ fontSize: 9.5, color: "#000", marginTop: 2 }}>Date : {fmtDateDash(new Date())}</div>
          ) : null}
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          {boardLogoUrl ? <img src={boardLogoUrl} alt="Board Logo" style={{ width: 64, height: 64, objectFit: "contain" }} /> : null}
        </div>
      </div>

      {/* Student Info Row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, marginBottom: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: "112px 14px auto", rowGap: 6, fontSize: 10.5 }}>
          {leftInfoRows.map(([lbl, val, isBold]) => (
            <React.Fragment key={lbl}>
              <span style={{ fontWeight: 700 }}>{lbl}</span>
              <span style={{ fontWeight: 700 }}>:</span>
              <span style={{ fontWeight: isBold ? 600 : 400, paddingLeft: 4 }}>{val}</span>
            </React.Fragment>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "105px 14px auto", rowGap: 6, fontSize: 10.5 }}>
            {rightInfoRows.map(([lbl, val]) => (
              <React.Fragment key={lbl}>
                <span style={{ fontWeight: 700, textAlign: "right", paddingRight: 6 }}>{lbl}</span>
                <span style={{ fontWeight: 700 }}>:</span>
                <span style={{ paddingLeft: 4 }}>{val}</span>
              </React.Fragment>
            ))}
          </div>
          {si.profileImage && student.photo ? (
            <img src={student.photo} alt="" style={{ width: 54, height: 64, objectFit: "cover", border: "1px solid #1e293b" }} />
          ) : null}
        </div>
      </div>

      {/* EXAMS Section */}
      {es.exams !== false ? (
        <div style={{ marginBottom: 14 }}>
          <div style={{ background: barBg, color: "#000", padding: "5px 8px", fontSize: 10.5, fontWeight: 700, border: cellBorder, borderBottom: "none" }}>
            EXAMS
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <tbody>
              {/* Row 1: Term */}
              <tr>
                {hasExamCols ? (
                  <>
                    <td style={{ ...tdBase, fontWeight: 700, textAlign: "left" }}>Term</td>
                    {groupCols.map((g) => (
                      <td key={g.term} colSpan={g.cols.length} style={{ ...tdBase, fontWeight: 700, textAlign: "center" }}>
                        {g.term}
                      </td>
                    ))}
                    {trailingCols.length ? (
                      <td colSpan={trailingCols.length} style={{ ...tdBase, fontWeight: 700, textAlign: "center" }}>
                        Overall
                      </td>
                    ) : null}
                  </>
                ) : (
                  <td colSpan={totalTableCols} style={{ ...tdBase, fontWeight: 700, textAlign: "left" }}>Term</td>
                )}
              </tr>

              {/* Row 2: Subjects + Sub-headers */}
              <tr>
                {hasExamCols ? (
                  <>
                    <td style={{ ...tdBase, fontWeight: 700, textAlign: "left" }}>Subjects</td>
                    {allDynamicCols.map((col, idx) => (
                      <td key={idx} style={{ ...tdBase, fontWeight: 700, textAlign: "center", fontSize: 9.5 }}>
                        {col.label}
                      </td>
                    ))}
                  </>
                ) : (
                  <td colSpan={totalTableCols} style={{ ...tdBase, fontWeight: 700, textAlign: "left" }}>Subjects</td>
                )}
              </tr>

              {/* Subject rows (vertical, exact match to PDF) */}
              {subjectList.map((sn) => {
                let rowObtained = 0;
                let rowMax = 0;
                (exams || []).forEach((e) => {
                  const c = subjectCell(marks[e.key]?.subjects, sn);
                  if (c) { rowObtained += Number(c.obtained) || 0; rowMax += Number(c.max) || 0; }
                });
                const rowPct = rowMax > 0 ? r2((rowObtained / rowMax) * 100) : null;
                const rowGrade = rowPct !== null ? (gradeForPct(bands, rowPct)?.grade || "-") : "-";

                return (
                  <tr key={sn}>
                    <td style={{ ...tdBase, textAlign: "left" }}>{sn.toUpperCase()}</td>
                    {hasExamCols ? allDynamicCols.map((col, idx) => {
                      if (col.kind === "exam") {
                        const c = subjectCell(marks[col.exam.key]?.subjects, sn);
                        return (
                          <td key={idx} style={{ ...tdBase, textAlign: "center" }}>
                            {c ? `${c.obtained}${es.maxMarks !== false ? `/${c.max}` : ""}` : "-"}
                          </td>
                        );
                      }
                      if (col.kind === "examGrade") {
                        const c = subjectCell(marks[col.exam.key]?.subjects, sn);
                        const p = c && c.max ? r2((c.obtained / c.max) * 100) : null;
                        const g = p !== null ? (c.grade || gradeForPct(bands, p)?.grade || "-") : "-";
                        return <td key={idx} style={{ ...tdBase, textAlign: "center" }}>{g}</td>;
                      }
                      if (col.kind === "termTotal" || col.kind === "termGrade" || col.kind === "termWeightage") {
                        let tObt = 0;
                        let tMax = 0;
                        let tHas = false;
                        let wtVal = 0;
                        let wtSum = 0;
                        col.exams.forEach((e) => {
                          const c = subjectCell(marks[e.key]?.subjects, sn);
                          if (c) {
                            tHas = true;
                            tObt += Number(c.obtained) || 0;
                            tMax += Number(c.max) || 0;
                            const wt = weightForExam(e);
                            if (c.max > 0 && wt > 0) {
                              wtVal += (c.obtained / c.max) * wt;
                              wtSum += wt;
                            }
                          }
                        });
                        if (col.kind === "termTotal") {
                          return (
                            <td key={idx} style={{ ...tdBase, textAlign: "center", fontWeight: 700 }}>
                              {tHas ? `${r2(tObt)}${es.maxMarks !== false ? `/${r2(tMax)}` : ""}` : "-"}
                            </td>
                          );
                        }
                        if (col.kind === "termWeightage") {
                          return (
                            <td key={idx} style={{ ...tdBase, textAlign: "center" }}>
                              {wtSum > 0 ? `${r2(wtVal)}` : "-"}
                            </td>
                          );
                        }
                        const tPct = tHas && tMax > 0 ? r2((tObt / tMax) * 100) : null;
                        return (
                          <td key={idx} style={{ ...tdBase, textAlign: "center" }}>
                            {tPct !== null ? (gradeForPct(bands, tPct)?.grade || "-") : "-"}
                          </td>
                        );
                      }
                      if (col.kind === "overall") {
                        return (
                          <td key={idx} style={{ ...tdBase, textAlign: "center", fontWeight: 700 }}>
                            {rowMax > 0 ? `${r2(rowObtained)}${es.maxMarks !== false ? `/${r2(rowMax)}` : ""}` : "-"}
                          </td>
                        );
                      }
                      if (col.kind === "overallGrade") {
                        return <td key={idx} style={{ ...tdBase, textAlign: "center", fontWeight: 700 }}>{rowGrade}</td>;
                      }
                      if (col.kind === "subjectRemark") {
                        return (
                          <td key={idx} style={{ ...tdBase, textAlign: "left" }}>
                            {subjectCell(remarks.subjects, sn) || ""}
                          </td>
                        );
                      }
                      return <td key={idx} style={tdBase}>-</td>;
                    }) : null}
                  </tr>
                );
              })}

              {/* Total Row */}
              <tr>
                <td style={{ ...tdBase, fontWeight: 700, textAlign: "left" }}>Total</td>
                {hasExamCols ? allDynamicCols.map((col, idx) => {
                  const t = colTotals[idx];
                  if (col.kind === "exam" || col.kind === "termTotal" || col.kind === "overall") {
                    return (
                      <td key={idx} style={{ ...tdBase, fontWeight: 700, textAlign: "center" }}>
                        {t.has ? `${t.obtained}${es.maxMarks !== false ? `/${t.max}` : ""}` : "-"}
                      </td>
                    );
                  }
                  if (col.kind === "termWeightage") {
                    return (
                      <td key={idx} style={{ ...tdBase, fontWeight: 700, textAlign: "center" }}>
                        {t.wtPct !== null ? `${t.wtPct}${t.wtTotal ? `/${t.wtTotal}` : ""}` : "-"}
                      </td>
                    );
                  }
                  if (col.kind === "examGrade" || col.kind === "termGrade" || col.kind === "overallGrade") {
                    return (
                      <td key={idx} style={{ ...tdBase, fontWeight: 700, textAlign: "center" }}>
                        {t.pct !== null ? (gradeForPct(bands, t.pct)?.grade || "-") : "-"}
                      </td>
                    );
                  }
                  return <td key={idx} style={{ ...tdBase, textAlign: "center" }}>-</td>;
                }) : null}
              </tr>

              {/* Percentage Row */}
              <tr>
                <td style={{ ...tdBase, fontWeight: 700, textAlign: "left" }}>Percentage</td>
                {hasExamCols ? allDynamicCols.map((col, idx) => {
                  const t = colTotals[idx];
                  if (col.kind === "exam" || col.kind === "termTotal" || col.kind === "overall") {
                    return (
                      <td key={idx} style={{ ...tdBase, fontWeight: 700, textAlign: "center" }}>
                        {t.pct !== null ? `${t.pct}%` : "-"}
                      </td>
                    );
                  }
                  return <td key={idx} style={{ ...tdBase, textAlign: "center" }}>-</td>;
                }) : null}
              </tr>

              {/* Grading Scale Row */}
              <tr>
                <td colSpan={totalTableCols} style={{ ...tdBase, fontSize: 9.5, fontWeight: 700, textAlign: "left", padding: "6px 7px" }}>
                  Grading Scale: {gradingScaleText ? `${gradingScaleText};` : ""}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : null}

      {/* Co-Scholastic Areas (only when enabled in settings) */}
      {coSettings.enabled ? (
        <div style={{ marginBottom: 14 }}>
          <div style={{ background: barBg, color: "#000", padding: "5px 8px", fontSize: 10.5, fontWeight: 700, textAlign: "center", border: cellBorder, borderBottom: "none" }}>
            Co-Scholastic Areas
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ ...tdBase, fontWeight: 700, textAlign: "left" }}>Area</th>
                {coSettings.gradeDisplay !== false ? <th style={{ ...tdBase, fontWeight: 700, textAlign: "center", width: 90 }}>Grade</th> : null}
                <th style={{ ...tdBase, fontWeight: 700, textAlign: "left" }}>Remark</th>
              </tr>
            </thead>
            <tbody>
              {(payload.coScholasticAreas || []).map((area) => {
                const c = coMarks[area] || {};
                return (
                  <tr key={area}>
                    <td style={{ ...tdBase, textAlign: "left" }}>{area}</td>
                    {coSettings.gradeDisplay !== false ? <td style={{ ...tdBase, textAlign: "center" }}>{c.grade || "-"}</td> : null}
                    <td style={{ ...tdBase, textAlign: "left" }}>{c.remark || ""}</td>
                  </tr>
                );
              })}
              {!payload.coScholasticAreas?.length ? (
                <tr>
                  <td colSpan={coSettings.gradeDisplay !== false ? 3 : 2} style={{ ...tdBase, textAlign: "center" }}>
                    No co-scholastic areas configured
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
          {coSettings.gradingComment ? (
            <div style={{ fontSize: 9.5, color: "#1e293b", marginTop: 4 }}>{coSettings.gradingComment}</div>
          ) : null}
        </div>
      ) : null}

      {/* Remarks Section */}
      {es.showRemarks !== false ? (
        <div style={{ marginBottom: 18 }}>
          <div style={{ background: barBg, color: "#000", padding: "5px 8px", fontSize: 10.5, fontWeight: 700, textAlign: "center", border: cellBorder, borderBottom: "none" }}>
            Remarks
          </div>
          <div style={{ border: cellBorder, minHeight: 28, padding: "5px 8px", fontSize: 10.5, color: "#000" }}>
            {cbseFinalRemark}
          </div>
        </div>
      ) : null}

      {/* Signatures Row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 48, padding: "0 4px", fontSize: 10.5, fontWeight: 700, color: "#000" }}>
        {os.principalSignature !== false ? (
          <div style={{ textAlign: "left" }}>
            {showSignatureImg && school.principalSignature ? (
              <img src={school.principalSignature} alt="Principal Signature" style={{ height: 32, display: "block", marginBottom: 4 }} />
            ) : null}
            <span>Principal's Signature</span>
          </div>
        ) : <span />}
        {showClassTeacherSign !== false ? (
          <div style={{ textAlign: "center" }}>Class Teacher's Signature</div>
        ) : <span />}
        {os.parentSignature !== false ? (
          <div style={{ textAlign: "right" }}>Parent's Signature</div>
        ) : <span />}
      </div>
    </div>
  );
}
FormatCBSE.propTypes = { payload: PropTypes.object.isRequired, student: PropTypes.object.isRequired, theme: PropTypes.object.isRequired, classLabel: PropTypes.string, exams: PropTypes.array };

/* ═══════════ B. PROGRESS REPORT (matches Progress Report PDF) ═══════════ */
export function FormatProgress({ payload, student, theme, classLabel, exams }) {
  return <FormatCBSE payload={payload} student={student} theme={theme} classLabel={classLabel} exams={exams} />;
}
FormatProgress.propTypes = { payload: PropTypes.object.isRequired, student: PropTypes.object.isRequired, theme: PropTypes.object.isRequired, classLabel: PropTypes.string, exams: PropTypes.array };

/* ═══════════ C. STANDARD MARKS (Matches Standard Marks PDF) ═══════════ */
const GRADE_BAR_COLORS = ["#16a34a", "#84cc16", "#eab308", "#f59e0b", "#f97316", "#ef4444", "#dc2626"];
const BAR_PALETTE = ["#2563eb", "#0d9488", "#16a34a", "#eab308", "#f97316", "#8b5cf6", "#ec4899", "#0284c7", "#14b8a6"];

function abbrSubject(name, maxLen = 6) {
  const clean = String(name || "").trim().toUpperCase();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1)}.`;
}

function StandardCharts({ cells }) {
  const items = (cells || []).map((c) => {
    const pct = c.hasMark && c.max > 0 ? Math.min(100, Math.max(0, r2((c.obtained / c.max) * 100))) : 0;
    return { name: c.name, pct };
  });
  const count = Math.max(items.length, 1);

  // Line chart geometry (left: Performance Graph)
  const wL = 330;
  const hL = 135;
  const padL = { top: 12, right: 14, bottom: 26, left: 32 };
  const plotWL = wL - padL.left - padL.right;
  const plotHL = hL - padL.top - padL.bottom;
  const xAt = (i) => padL.left + (count === 1 ? plotWL / 2 : (i * plotWL) / (count - 1));
  const yAtL = (v) => padL.top + plotHL - (v / 100) * plotHL;
  const linePts = items.map((it, i) => `${xAt(i)},${yAtL(it.pct)}`).join(" ");

  // Bar chart geometry (right: Subject-wise Performance)
  const wR = 330;
  const hR = 135;
  const padR = { top: 16, right: 10, bottom: 26, left: 28 };
  const plotWR = wR - padR.left - padR.right;
  const plotHR = hR - padR.top - padR.bottom;
  const slotW = plotWR / count;
  const barW = Math.min(22, Math.max(10, slotW * 0.52));
  const yAtR = (v) => padR.top + plotHR - (v / 100) * plotHR;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
      {/* Left: Performance Graph */}
      <div>
        <div style={{ background: "#d1d5db", padding: "4px 8px", fontSize: 10, fontWeight: 700, color: "#000", marginBottom: 4 }}>
          Performance Graph
        </div>
        <svg viewBox={`0 0 ${wL} ${hL}`} style={{ width: "100%", height: "auto", display: "block", background: "#fff" }}>
          <rect x={padL.left} y={padL.top} width={plotWL} height={plotHL} fill="#fff" stroke="#334155" strokeWidth="1" />
          {[0, 25, 50, 75, 100].map((tick) => {
            const y = yAtL(tick);
            return (
              <g key={tick}>
                <line x1={padL.left} y1={y} x2={padL.left + plotWL} y2={y} stroke="#cbd5e1" strokeWidth="0.7" />
                <text x={padL.left - 4} y={y + 3} fontSize="7" fill="#334155" textAnchor="end">{tick}</text>
              </g>
            );
          })}
          <text x={9} y={padL.top + plotHL / 2} fontSize="7.5" fontWeight="700" fill="#1e293b" textAnchor="middle" transform={`rotate(-90 9 ${padL.top + plotHL / 2})`}>
            Marks %
          </text>
          {items.length > 1 ? (
            <polyline fill="none" stroke="#2563eb" strokeWidth="1.6" points={linePts} />
          ) : null}
          {items.map((it, i) => {
            const cx = xAt(i);
            const cy = yAtL(it.pct);
            return (
              <g key={it.name}>
                <circle cx={cx} cy={cy} r="2.8" fill="#2563eb" />
                <text x={cx} y={padL.top + plotHL + 10} fontSize="6.5" fontWeight="600" fill="#1e293b" textAnchor="middle">
                  {abbrSubject(it.name, 7)}
                </text>
              </g>
            );
          })}
          <text x={padL.left + plotWL / 2} y={hL - 3} fontSize="7.5" fontWeight="700" fill="#000" textAnchor="middle">
            Subjects
          </text>
        </svg>
      </div>

      {/* Right: Subject-wise Performance */}
      <div>
        <div style={{ background: "#d1d5db", padding: "4px 8px", fontSize: 10, fontWeight: 700, color: "#000", marginBottom: 4 }}>
          Subject-wise Performance
        </div>
        <svg viewBox={`0 0 ${wR} ${hR}`} style={{ width: "100%", height: "auto", display: "block", background: "#fff" }}>
          <rect x={padR.left} y={padR.top} width={plotWR} height={plotHR} fill="#fff" stroke="#334155" strokeWidth="1" />
          {[0, 50, 100].map((tick) => {
            const y = yAtR(tick);
            return (
              <g key={tick}>
                <line x1={padR.left} y1={y} x2={padR.left + plotWR} y2={y} stroke="#cbd5e1" strokeWidth="0.7" />
                <text x={padR.left - 4} y={y + 3} fontSize="7" fill="#334155" textAnchor="end">{tick}</text>
              </g>
            );
          })}
          <text x={9} y={padR.top + plotHR / 2} fontSize="7.5" fontWeight="700" fill="#1e293b" textAnchor="middle" transform={`rotate(-90 9 ${padR.top + plotHR / 2})`}>
            %
          </text>
          {items.map((it, i) => {
            const bx = padR.left + i * slotW + (slotW - barW) / 2;
            const barH = (it.pct / 100) * plotHR;
            const by = padR.top + plotHR - barH;
            const cx = padR.left + i * slotW + slotW / 2;
            return (
              <g key={it.name}>
                {barH > 0 ? <rect x={bx} y={by} width={barW} height={barH} fill={BAR_PALETTE[i % BAR_PALETTE.length]} /> : null}
                <text x={cx} y={Math.max(padR.top + 8, by - 3)} fontSize="6.5" fontWeight="700" fill="#000" textAnchor="middle">
                  {it.pct}%
                </text>
                <text x={cx} y={padR.top + plotHR + 10} fontSize="6.5" fontWeight="600" fill="#1e293b" textAnchor="middle">
                  {abbrSubject(it.name, 5)}
                </text>
              </g>
            );
          })}
          <text x={padR.left + plotWR / 2} y={hR - 3} fontSize="7.5" fontWeight="700" fill="#000" textAnchor="middle">
            Subjects
          </text>
        </svg>
      </div>
    </div>
  );
}
StandardCharts.propTypes = { cells: PropTypes.array.isRequired };

export function FormatStandard({ payload, student, theme, classLabel, exams, formatId }) {
  const cfg = payload.config || {};
  const d = cfg.design || {};
  const es = cfg.examSettings || {};
  const si = cfg.studentInfo || {};
  const os = cfg.otherSettings || {};
  const coSettings = cfg.coScholastic || {};
  const school = payload.school || {};

  const marks = getMarks(payload, student);
  const cells = consolidatedSubjects(payload, student, exams);
  const t = totals(cells);
  const bands = payload.grading?.grades || [];
  const remarks = getRemarks(payload, student);
  const conv = cfg.conversion || {};
  const showConv = conv.enabled;

  const showBoardLogo = os.boardLogo ?? si.boardLogo;
  const showAttendance = os.showAttendance ?? si.showAttendance;
  const showClassTeacherSign = os.classTeacherSignature ?? si.classTeacherSignature;
  const showSignatureImg = os.signature ?? si.signature;
  const schoolLogo = d.logo || school.logo || "";
  const boardLogoUrl = showBoardLogo ? (d.boardLogo || school.boardLogo || "") : "";

  const schoolName = (d.schoolName || school.name || "SCHOOL NAME").toUpperCase();
  const schoolAddress = (d.address || school.address || "").toUpperCase();
  const phone = d.phone || school.phone || "";
  const email = d.email || school.email || "";
  const contactBanner = [phone ? `Ph:- ${phone}` : "", email ? `Email:- ${email}` : ""].filter(Boolean).join(", ");
  const classText = `${classLabel || student.className || ""}${student.section ? ` - ${student.section}` : ""}`.trim();

  // Ordered subjects (payload.subjects + any marks subjects)
  const subjectList = [];
  const seenSub = new Set();
  (payload.subjects || []).forEach((s) => {
    const k = normSub(s.name);
    if (k && !seenSub.has(k)) { seenSub.add(k); subjectList.push(s.name); }
  });
  (exams || []).forEach((e) => {
    Object.keys(marks[e.key]?.subjects || {}).forEach((sn) => {
      const k = normSub(sn);
      if (k && !seenSub.has(k)) { seenSub.add(k); subjectList.push(sn); }
    });
  });

  const activeExams = exams || [];
  const hasExamCols = activeExams.length > 0;
  const weightForExam = (e) => {
    const list = cfg.weightage || [];
    const found = list.find((w) =>
      (w.examName && w.examName === e.examName) ||
      (w.term && w.term === e.term && (!w.examType || w.examType === e.examType)) ||
      (w.label && w.label === e.examName));
    if (found && Number(found.weightage) > 0) return Number(found.weightage);
    const mapWt = payload.examTypeWeights?.[String(e.examType || "").trim().toLowerCase()];
    return Number(mapWt) || 0;
  };
  const anyExamWeight = activeExams.some((e) => weightForExam(e) > 0);

  const colDefs = [];
  if (hasExamCols) {
    activeExams.forEach((e) => {
      const wt = formatId === "weightage" ? weightForExam(e) : 0;
      colDefs.push({
        kind: "exam",
        exam: e,
        label: wt > 0 ? `${e.examName || e.examType || "MARKS"} (${wt}%)` : (e.examName || e.examType || "MARKS"),
      });
      if (es.examGrade) colDefs.push({ kind: "examGrade", exam: e, label: "GRADE" });
    });
    if (formatId === "weightage" && anyExamWeight) {
      colDefs.push({ kind: "weightedTotal", label: "WEIGHTAGE TOTAL" });
    } else if (es.termTotal !== false && activeExams.length > 1) {
      colDefs.push({ kind: "total", label: "TOTAL" });
    }
    if (es.overallGrade || es.termTotalGrade) {
      colDefs.push({ kind: "overallGrade", label: "GRADE" });
    }
    if (showConv) {
      colDefs.push({ kind: "converted", label: "CONVERTED %" });
    }
    if (es.subjectRemarks) {
      colDefs.push({ kind: "remark", label: "REMARK" });
    }
  }

  const colTotals = colDefs.map((col) => {
    let obt = 0;
    let max = 0;
    let has = false;
    if (col.kind === "exam") {
      subjectList.forEach((sn) => {
        const c = subjectCell(marks[col.exam.key]?.subjects, sn);
        if (c) { has = true; obt += Number(c.obtained) || 0; max += Number(c.max) || 0; }
      });
    } else if (col.kind === "weightedTotal") {
      let wtTotal = 0;
      activeExams.forEach((e) => {
        const wt = weightForExam(e);
        if (wt <= 0) return;
        let eObt = 0;
        let eMax = 0;
        let eHas = false;
        subjectList.forEach((sn) => {
          const c = subjectCell(marks[e.key]?.subjects, sn);
          if (c) { eHas = true; has = true; eObt += Number(c.obtained) || 0; eMax += Number(c.max) || 0; }
        });
        if (eHas && eMax > 0) {
          obt += (eObt / eMax) * wt;
          wtTotal += wt;
        }
      });
      max = wtTotal;
    } else if (col.kind === "total" || col.kind === "overallGrade" || col.kind === "converted") {
      obt = t.totalObtained;
      max = t.totalMax;
      has = t.markedCount > 0;
    }
    const pct = max > 0 ? r2((obt / max) * 100) : null;
    return { has, obt: r2(obt), max: r2(max), pct };
  });

  const cellBorder = "1px solid #1e293b";
  const tdBase = { border: cellBorder, padding: "4px 7px", fontSize: 10, color: "#000", lineHeight: 1.25 };
  const activeBands = bands.length ? bands : [];
  const weightedIdx = colDefs.findIndex((c) => c.kind === "weightedTotal");
  const weightedCol = weightedIdx >= 0 ? colTotals[weightedIdx] : null;
  const overallDisplayObt = formatId === "weightage" && weightedCol?.has ? weightedCol.obt : (t.markedCount ? r2(t.totalObtained) : 0);
  const overallDisplayMax = formatId === "weightage" && weightedCol?.has ? weightedCol.max : (t.markedCount ? r2(t.totalMax) : 0);
  const overallDisplayPct = formatId === "weightage" && weightedCol?.has && weightedCol.pct !== null ? weightedCol.pct : (t.pct !== null ? t.pct : 0);
  const effectivePctForRemark = formatId === "weightage" && weightedCol?.has && weightedCol.pct !== null ? weightedCol.pct : t.pct;
  const gradeRemark = effectivePctForRemark !== null ? remarkFor(effectivePctForRemark, bands) : "";
  const finalRemark = es.subjectRemarks
    ? (remarks.general || cfg.remarks || formatSubjectRemarksSummary(remarks.subjects, subjectList) || gradeRemark || "")
    : (gradeRemark || remarks.general || cfg.remarks || "");

  return (
    <div
      className="rc-page"
      style={{
        background: "#fff",
        padding: "10px 14px 16px",
        fontFamily: "Arial, Helvetica, sans-serif",
        color: "#000",
        boxSizing: "border-box",
      }}
    >
      {/* Top Modern Design Header Banner */}
      <div
        style={{
          background: theme.headerBg || "#1a4a7c",
          color: theme.headerText || "#ffffff",
          padding: "10px 16px",
          display: "grid",
          gridTemplateColumns: "68px 1fr 68px",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div style={{ display: "flex", justifyContent: "flex-start" }}>
          {schoolLogo ? (
            <img src={schoolLogo} alt="School Logo" style={{ width: 58, height: 58, objectFit: "contain", borderRadius: "50%", background: "#fff", padding: 2 }} />
          ) : null}
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: theme.headerText || "#ffffff", letterSpacing: 0.4, lineHeight: 1.2 }}>
            {schoolName}
          </div>
          {schoolAddress ? (
            <div style={{ fontSize: 10, color: theme.headerSubtext || "#e0e0e0", marginTop: 3 }}>
              {schoolAddress}
            </div>
          ) : null}
          {contactBanner ? (
            <div style={{ fontSize: 9.5, color: theme.headerSubtext || "#e0e0e0", marginTop: 2 }}>
              {contactBanner}
            </div>
          ) : null}
          {os.affiliationNumber && school.affiliationNo ? (
            <div style={{ fontSize: 9, color: theme.headerSubtext || "#e0e0e0", marginTop: 2 }}>
              Affiliation No: {school.affiliationNo}
            </div>
          ) : null}
          {os.registrationDescription && school.registrationDescription ? (
            <div style={{ fontSize: 9, color: theme.headerSubtext || "#e0e0e0", marginTop: 2 }}>
              {school.registrationDescription}
            </div>
          ) : null}
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          {boardLogoUrl ? (
            <img src={boardLogoUrl} alt="Board Logo" style={{ width: 54, height: 54, objectFit: "contain", background: "#fff", borderRadius: 4, padding: 2 }} />
          ) : null}
        </div>
      </div>

      {/* Grey Session Strip */}
      <div style={{ background: "#d1d5db", textAlign: "center", padding: "4px 8px", fontSize: 11.5, fontWeight: 700, color: "#000", marginTop: 4 }}>
        {formatId === "kg" ? "KG Progress Report" : ""}{formatId === "kg" && payload.session ? " · " : ""}
        {payload.session ? `Academic Session ${payload.session}` : "Academic Performance"}
        {os.showPromotedClass && payload.promotedClass ? ` · Promoted to ${payload.promotedClass}` : ""}
        {os.showDate ? ` · Date: ${fmtDateSlash(new Date())}` : ""}
      </div>

      {/* Bordered Student Info Box */}
      <div style={{ border: "1px solid #000", padding: "8px 10px", margin: "8px 0", display: "flex", justifyContent: "space-between", gap: 14, alignItems: "flex-start" }}>
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 20px", fontSize: 10 }}>
          <div style={{ display: "grid", gridTemplateColumns: "105px 1fr", rowGap: 3 }}>
            <span style={{ fontWeight: 700 }}>Student's Name:</span>
            <span>{(student.studentName || "-").toUpperCase()}</span>
            <span style={{ fontWeight: 700 }}>Class:</span>
            <span>{classText || "-"}</span>
            <span style={{ fontWeight: 700 }}>Roll No:</span>
            <span>{student.rollNumber || "-"}</span>
            {si.admissionNo !== false ? (
              <>
                <span style={{ fontWeight: 700 }}>Admission No:</span>
                <span>{student.admissionNo || "-"}</span>
              </>
            ) : null}
            {si.height ? (
              <>
                <span style={{ fontWeight: 700 }}>Height:</span>
                <span>{formatHeight(student.height, si.heightUnit)}</span>
              </>
            ) : null}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "105px 1fr", rowGap: 3 }}>
            <span style={{ fontWeight: 700 }}>Father's Name:</span>
            <span>{(student.fatherName || "-").toUpperCase()}</span>
            {si.motherName !== false ? (
              <>
                <span style={{ fontWeight: 700 }}>Mother's Name:</span>
                <span>{(student.motherName || "-").toUpperCase()}</span>
              </>
            ) : null}
            {si.dob !== false ? (
              <>
                <span style={{ fontWeight: 700 }}>Date of Birth:</span>
                <span>{fmtDateSlash(student.dob)}</span>
              </>
            ) : null}
            <span style={{ fontWeight: 700 }}>Contact:</span>
            <span>{student.mobile || "-"}</span>
            {si.weight ? (
              <>
                <span style={{ fontWeight: 700 }}>Weight:</span>
                <span>{student.weight ? `${student.weight} kg` : "-"}</span>
              </>
            ) : null}
            {showAttendance && student.attendance ? (
              <>
                <span style={{ fontWeight: 700 }}>Attendance:</span>
                <span>{student.attendance.present}/{student.attendance.total} ({student.attendance.percentage}%)</span>
              </>
            ) : null}
          </div>
        </div>
        {si.profileImage && student.photo ? (
          <img src={student.photo} alt="" style={{ width: 54, height: 64, objectFit: "cover", border: "1px solid #334155" }} />
        ) : null}
      </div>

      {/* Academic Performance */}
      {es.exams !== false ? (
        <div style={{ marginBottom: 8 }}>
          <div style={{ background: "#d1d5db", textAlign: "center", padding: "4px 8px", fontSize: 11, fontWeight: 700, color: "#000", marginBottom: 4 }}>
            Academic Performance
          </div>
          <table style={{ width: hasExamCols ? "100%" : "auto", minWidth: hasExamCols ? "100%" : 155, borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#52525b", color: "#fff" }}>
                <th style={{ ...tdBase, background: "#52525b", color: "#fff", fontWeight: 700, textAlign: "left" }}>SUBJECTS</th>
                {colDefs.map((col, idx) => (
                  <th key={idx} style={{ ...tdBase, background: "#52525b", color: "#fff", fontWeight: 700, textAlign: "center", fontSize: 9.5 }}>
                    {col.label.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {subjectList.map((sn) => {
                const subCell = cells.find((c) => normSub(c.name) === normSub(sn));
                const subPct = subCell?.hasMark && subCell.max ? r2((subCell.obtained / subCell.max) * 100) : null;
                return (
                  <tr key={sn}>
                    <td style={{ ...tdBase, textAlign: "left" }}>{sn.toUpperCase()}</td>
                    {colDefs.map((col, idx) => {
                      if (col.kind === "exam") {
                        const c = subjectCell(marks[col.exam.key]?.subjects, sn);
                        return (
                          <td key={idx} style={{ ...tdBase, textAlign: "center" }}>
                            {c ? `${c.obtained}${es.maxMarks !== false ? `/${c.max}` : ""}` : "-"}
                          </td>
                        );
                      }
                      if (col.kind === "examGrade") {
                        const c = subjectCell(marks[col.exam.key]?.subjects, sn);
                        const p = c && c.max ? r2((c.obtained / c.max) * 100) : null;
                        return (
                          <td key={idx} style={{ ...tdBase, textAlign: "center" }}>
                            {p !== null ? (c.grade || gradeForPct(bands, p)?.grade || "-") : "-"}
                          </td>
                        );
                      }
                      if (col.kind === "weightedTotal") {
                        let wObt = 0;
                        let wMax = 0;
                        let wHas = false;
                        activeExams.forEach((e) => {
                          const wt = weightForExam(e);
                          const c = subjectCell(marks[e.key]?.subjects, sn);
                          if (c && c.max > 0 && wt > 0) {
                            wHas = true;
                            wObt += (c.obtained / c.max) * wt;
                            wMax += wt;
                          }
                        });
                        return (
                          <td key={idx} style={{ ...tdBase, textAlign: "center", fontWeight: 700 }}>
                            {wHas ? `${r2(wObt)}${es.maxMarks !== false ? `/${r2(wMax)}` : ""}` : "-"}
                          </td>
                        );
                      }
                      if (col.kind === "total") {
                        return (
                          <td key={idx} style={{ ...tdBase, textAlign: "center", fontWeight: 700 }}>
                            {subCell?.hasMark ? `${r2(subCell.obtained)}${es.maxMarks !== false ? `/${r2(subCell.max)}` : ""}` : "-"}
                          </td>
                        );
                      }
                      if (col.kind === "overallGrade") {
                        return (
                          <td key={idx} style={{ ...tdBase, textAlign: "center", fontWeight: 700 }}>
                            {subPct !== null ? (gradeForPct(bands, subPct)?.grade || "-") : "-"}
                          </td>
                        );
                      }
                      if (col.kind === "converted") {
                        const cp = subPct !== null ? convertPct(subPct, conv) : null;
                        return <td key={idx} style={{ ...tdBase, textAlign: "center" }}>{cp !== null ? `${cp}%` : "-"}</td>;
                      }
                      if (col.kind === "remark") {
                        return <td key={idx} style={{ ...tdBase, textAlign: "left" }}>{subjectCell(remarks.subjects, sn) || ""}</td>;
                      }
                      return <td key={idx} style={tdBase}>-</td>;
                    })}
                  </tr>
                );
              })}
              <tr style={{ background: "#e5e7eb" }}>
                <td style={{ ...tdBase, fontWeight: 700, textAlign: "left" }}>Total</td>
                {colDefs.map((col, idx) => {
                  const ct = colTotals[idx];
                  if (col.kind === "exam" || col.kind === "total" || col.kind === "weightedTotal") {
                    return (
                      <td key={idx} style={{ ...tdBase, fontWeight: 700, textAlign: "center" }}>
                        {ct.has ? `${ct.obt}${es.maxMarks !== false ? `/${ct.max}` : ""}` : "-"}
                      </td>
                    );
                  }
                  if (col.kind === "examGrade" || col.kind === "overallGrade") {
                    return (
                      <td key={idx} style={{ ...tdBase, fontWeight: 700, textAlign: "center" }}>
                        {ct.pct !== null ? (gradeForPct(bands, ct.pct)?.grade || "-") : "-"}
                      </td>
                    );
                  }
                  return <td key={idx} style={{ ...tdBase, textAlign: "center" }}>-</td>;
                })}
              </tr>
              <tr style={{ background: "#e5e7eb" }}>
                <td style={{ ...tdBase, fontWeight: 700, textAlign: "left" }}>Percentage</td>
                {colDefs.map((col, idx) => {
                  const ct = colTotals[idx];
                  if (col.kind === "exam" || col.kind === "total" || col.kind === "weightedTotal") {
                    return (
                      <td key={idx} style={{ ...tdBase, fontWeight: 700, textAlign: "center" }}>
                        {ct.pct !== null ? `${ct.pct}%` : "-"}
                      </td>
                    );
                  }
                  if (col.kind === "converted") {
                    const cp = ct.pct !== null ? convertPct(ct.pct, conv) : null;
                    return <td key={idx} style={{ ...tdBase, fontWeight: 700, textAlign: "center" }}>{cp !== null ? `${cp}%` : "-"}</td>;
                  }
                  return <td key={idx} style={{ ...tdBase, textAlign: "center" }}>-</td>;
                })}
              </tr>
            </tbody>
          </table>
        </div>
      ) : null}

      {/* Scholastic Areas (Grading on N point scale) — Horizontal color bar */}
      {es.exams !== false && activeBands.length ? (
        <div style={{ marginBottom: 8 }}>
          <div style={{ background: "#d1d5db", padding: "4px 8px", fontSize: 10, fontWeight: 700, color: "#000" }}>
            Scholastic Areas (Grading on {activeBands.length} point scale)
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ border: "1px solid #e2e8f0", background: theme.headerBg || "#1a4a7c", color: "#fff", padding: "4px 6px", fontSize: 9.5, fontWeight: 700, textAlign: "center", width: 88 }}>
                  GRADE
                </th>
                {activeBands.map((b, idx) => (
                  <th
                    key={b.grade}
                    style={{
                      border: "1px solid #e2e8f0",
                      background: GRADE_BAR_COLORS[idx % GRADE_BAR_COLORS.length],
                      color: "#fff",
                      padding: "4px 4px",
                      fontSize: 9,
                      fontWeight: 700,
                      textAlign: "center",
                    }}
                  >
                    {b.grade}{b.remark || b.description ? ` (${b.remark || b.description})` : ""}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ border: "1px solid #cbd5e1", background: "#fff", padding: "4px 6px", fontSize: 9.5, fontWeight: 700, textAlign: "center" }}>
                  Marks Range
                </td>
                {activeBands.map((b) => {
                  const hit = t.pct !== null && t.pct >= b.minPct && t.pct <= b.maxPct;
                  return (
                    <td
                      key={b.grade}
                      style={{
                        border: "1px solid #cbd5e1",
                        background: hit ? "#fef9c3" : "#fff",
                        padding: "4px 4px",
                        fontSize: 9.5,
                        fontWeight: hit ? 700 : 400,
                        textAlign: "center",
                      }}
                    >
                      {b.minPct}-{b.maxPct}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      ) : null}

      {/* Overall Marks | 0/0 | Overall Percentage | 0 % */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 110px 1fr 110px", border: "1px solid #cbd5e1", marginBottom: 10, fontSize: 10, fontWeight: 700 }}>
        <div style={{ background: "#d1d5db", padding: "5px 8px", textAlign: "center", borderRight: "1px solid #cbd5e1" }}>Overall Marks</div>
        <div style={{ background: "#fff", padding: "5px 8px", textAlign: "center", borderRight: "1px solid #cbd5e1" }}>{overallDisplayObt}/{overallDisplayMax}</div>
        <div style={{ background: "#d1d5db", padding: "5px 8px", textAlign: "center", borderRight: "1px solid #cbd5e1" }}>Overall Percentage</div>
        <div style={{ background: "#fff", padding: "5px 8px", textAlign: "center" }}>{overallDisplayPct} %</div>
      </div>

      {/* Performance Graph & Subject-wise Performance Charts */}
      <StandardCharts cells={cells} />

      {/* KG Co-Scholastic Section */}
      {formatId === "kg" && coSettings.enabled !== false && coSettings.assessment !== false ? (
        <div style={{ marginBottom: 10 }}>
          <div style={{ background: "#d1d5db", padding: "4px 8px", fontSize: 10.5, fontWeight: 700, color: "#000", marginBottom: 4 }}>
            Activity-based Assessment & Student Development
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 4 }}>
            <thead>
              <tr>
                {["ACTIVITY / AREA", ...(coSettings.gradeDisplay !== false ? ["GRADE"] : []), "REMARK"].map((h) => (
                  <th key={h} style={th(theme)}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(payload.coScholasticAreas || []).map((a) => {
                const c = getCoScholastic(payload, student)[a] || {};
                return (
                  <tr key={a}>
                    <td style={{ ...td(theme), textAlign: "left" }}>{a}</td>
                    {coSettings.gradeDisplay !== false ? <td style={td(theme)}>{c.grade || "-"}</td> : null}
                    <td style={{ ...td(theme), textAlign: "left" }}>{c.remark || ""}</td>
                  </tr>
                );
              })}
              {!payload.coScholasticAreas?.length ? (
                <tr><td style={td(theme)} colSpan={coSettings.gradeDisplay !== false ? 3 : 2}>No activities configured</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* Yellow Remarks Badge */}
      {es.showRemarks !== false && finalRemark ? (
        <div style={{ marginTop: 10, marginBottom: 8 }}>
          <span
            style={{
              display: "inline-block",
              background: "#fef9c3",
              border: "1px solid #eab308",
              borderRadius: 4,
              padding: "4px 10px",
              fontSize: 10,
              color: "#000",
            }}
          >
            <b>Remarks :</b> {finalRemark}
          </span>
        </div>
      ) : null}

      {/* Signatures Row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 44, padding: "0 4px", fontSize: 10, fontWeight: 600, color: "#000" }}>
        {os.principalSignature !== false ? (
          <div style={{ textAlign: "left" }}>
            {showSignatureImg && school.principalSignature ? (
              <img src={school.principalSignature} alt="Principal Signature" style={{ height: 30, display: "block", marginBottom: 4 }} />
            ) : null}
            <span>Principal's Signature</span>
          </div>
        ) : <span />}
        {showClassTeacherSign !== false ? (
          <div style={{ textAlign: "center" }}>Class Teacher's Signature</div>
        ) : <span />}
        {os.parentSignature !== false ? (
          <div style={{ textAlign: "right" }}>Parent's Signature</div>
        ) : <span />}
      </div>
    </div>
  );
}
FormatStandard.propTypes = { payload: PropTypes.object.isRequired, student: PropTypes.object.isRequired, theme: PropTypes.object.isRequired, classLabel: PropTypes.string, exams: PropTypes.array, formatId: PropTypes.string };

/* ═══════════ D. CONVERTED MARKS ═══════════ */
export function FormatConverted({ payload, student, theme, classLabel, exams }) {
  const cfg = payload.config || {};
  const conv = cfg.conversion || {};
  const es = cfg.examSettings || {};
  const cells = consolidatedSubjects(payload, student, exams);
  const remarks = getRemarks(payload, student);
  const showSubjectRemarksCol = Boolean(es.subjectRemarks);
  const marked = cells.filter((c) => c.hasMark);
  const bands = payload.grading?.grades || [];

  const rows = marked.map((c) => {
    const origPct = c.max ? r2((c.obtained / c.max) * 100) : null;
    const convPct = convertPct(origPct, conv);
    const band = convPct === null ? null : gradeForPct(bands, convPct);
    return { ...c, origPct, convPct, grade: band?.grade || "" };
  });
  const origT = totals(marked);
  const convOverall = origT.pct === null ? null : convertPct(origT.pct, conv);
  const finalBand = convOverall === null ? null : gradeForPct(bands, convOverall);
  const convertedGradeRemark = convOverall !== null ? remarkFor(convOverall, bands) : "";
  const convertedRemark = es.subjectRemarks
    ? (remarks.general || cfg.remarks || formatSubjectRemarksSummary(remarks.subjects, rows.map((r) => r.name)) || convertedGradeRemark)
    : (convertedGradeRemark || remarks.general || cfg.remarks || "");

  return (
    <div className="rc-page" style={{ padding: "2mm 4mm", fontFamily: "Arial, sans-serif" }}>
      <RCHeader payload={payload} title="Converted Marks Report" theme={theme} session={payload.session} classLabel={classLabel} />
      <RCStudentGrid payload={payload} student={student} theme={theme} />
      {conv.enabled ? (
        <div style={{ fontSize: 9.5, color: theme.subtext, marginBottom: 4 }}>
          Conversion: {conv.mode === "ranges" ? `range mapping (${(conv.rules || []).length} rule(s))` : `linear (×${conv.slope ?? 1}${Number(conv.intercept) ? ` ${Number(conv.intercept) >= 0 ? "+" : ""}${conv.intercept}` : ""}, cap ${conv.cap ?? 100})`}
        </div>
      ) : <div style={{ fontSize: 9.5, color: theme.accent, marginBottom: 4 }}>Conversion rules not configured — showing original marks</div>}

      {es.exams !== false ? <>
      <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 6 }}>
        <thead>
          <tr>{["SUBJECT", "ORIGINAL", "ORIGINAL %", "CONVERTED %", ...(es.examGrade !== false || es.termTotalGrade !== false ? ["GRADE"] : []), ...(showSubjectRemarksCol ? ["REMARKS"] : [])].map((h) => <th key={h} style={th(theme)}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.name} style={i % 2 ? { background: theme.soft } : {}}>
              <td style={{ ...td(theme), textAlign: "left", fontWeight: 700 }}>{r.name}</td>
              <td style={td(theme)}>{r.obtained}{es.maxMarks !== false ? `/${r.max}` : ""}</td>
              <td style={td(theme)}>{r.origPct === null ? "-" : `${r.origPct}%`}</td>
              <td style={{ ...td(theme), fontWeight: 700 }}>{r.convPct === null ? "-" : `${r.convPct}%`}</td>
              {es.examGrade !== false || es.termTotalGrade !== false ? <td style={td(theme)}>{es.examGrade !== false ? (r.grade || "-") : ""}</td> : null}
              {showSubjectRemarksCol ? <td style={{ ...td(theme), textAlign: "left" }}>{subjectCell(remarks.subjects, r.name) || "-"}</td> : null}
            </tr>
          ))}
          {es.termTotal !== false ? <tr style={{ background: theme.soft, fontWeight: 800 }}>
            <td style={{ ...td(theme), textAlign: "left" }}>Total / Final</td>
            <td style={td(theme)}>{origT.totalObtained}/{origT.totalMax}</td>
            <td style={td(theme)}>{origT.pct === null ? "-" : `${origT.pct}%`}</td>
            <td style={td(theme)}>{convOverall === null ? "-" : `${convOverall}%`}</td>
            {es.examGrade !== false || es.termTotalGrade !== false ? <td style={td(theme)}>{es.termTotalGrade !== false ? (finalBand?.grade || "-") : ""}</td> : null}
            {showSubjectRemarksCol ? <td style={{ ...td(theme), textAlign: "left" }}>{remarks.general || ""}</td> : null}
          </tr> : null}
        </tbody>
      </table>
      </> : null}

      <div style={{ display: "flex", gap: 30, flexWrap: "wrap" }}>
        {es.overall !== false ? <div style={{ fontSize: 11.5, fontWeight: 700, color: theme.subtext, lineHeight: 1.9 }}>
          <div>Original Percentage: <b>{origT.pct === null ? "-" : `${origT.pct}%`}</b></div>
          <div>Final Percentage: <b>{convOverall === null ? "-" : `${convOverall}%`}</b></div>
          {es.overallGrade !== false ? <div>Final Grade: <b>{finalBand?.grade || "-"}</b></div> : null}
          {es.showRemarks !== false ? <div style={{ color: theme.accent }}>Remarks: {convertedRemark}</div> : null}
        </div> : null}
        {es.exams !== false && es.overall !== false ? <RCGradingTable payload={payload} theme={theme} highlightPct={convOverall} /> : null}
      </div>
      <RCSignatures payload={payload} theme={theme} classLabel={classLabel} />
    </div>
  );
}
FormatConverted.propTypes = { payload: PropTypes.object.isRequired, student: PropTypes.object.isRequired, theme: PropTypes.object.isRequired, classLabel: PropTypes.string, exams: PropTypes.array };

/* ═══════════ E. WEIGHTAGE TOTAL ═══════════ */
export function WeightageSummary({ payload, student, theme, exams }) {
  const weightage = payload.config?.weightage || [];
  const marks = getMarks(payload, student);
  const bands = payload.grading?.grades || [];
  let weighted = 0, weightSum = 0, hasAny = false;
  const rows = weightage.map((w) => {
    const match = (payload.exams || []).find((e) =>
      (w.examName && e.examName === w.examName) ||
      (w.term && e.term === w.term && (!w.examType || e.examType === w.examType)) ||
      (w.label && (e.examName === w.label || `${e.term} ${e.examName}` === w.label)));
    const bucket = match ? marks[match.key] : null;
    let pct = null;
    if (bucket) {
      let o = 0, m = 0;
      Object.values(bucket.subjects || {}).forEach((c) => { o += c.obtained || 0; m += c.max || 0; });
      pct = m ? r2((o / m) * 100) : null;
    }
    const wt = Number(w.weightage) || 0;
    if (pct !== null && wt) { weighted += (pct * wt) / 100; weightSum += wt; hasAny = true; }
    return { w, label: w.label || w.examName || w.term || "Exam", pct, wt };
  });
  const finalPct = hasAny && weightSum ? r2((weighted / weightSum) * 100) : null;
  const band = finalPct === null ? null : gradeForPct(bands, finalPct);
  return (
    <div style={{ fontSize: 11, fontWeight: 700, color: "#334155", lineHeight: 1.8, minWidth: 200 }}>
      <div style={{ fontWeight: 800, color: theme.text, marginBottom: 2 }}>Weightage Total</div>
      {rows.map((r) => <div key={r.label}>{r.label}: {r.pct === null ? "-" : `${r.pct}%`} × {r.wt}%</div>)}
      <div>Weighted Score: <b>{finalPct === null ? "-" : `${finalPct}%`}</b></div>
      <div>Final Grade: <b>{band?.grade || "-"}</b></div>
    </div>
  );
}
WeightageSummary.propTypes = { payload: PropTypes.object.isRequired, student: PropTypes.object.isRequired, theme: PropTypes.object.isRequired, exams: PropTypes.array };

export function FormatWeightage({ payload, student, theme, classLabel, exams }) {
  return <FormatStandard payload={payload} student={student} theme={theme} classLabel={classLabel} exams={exams} formatId="weightage" />;
}
FormatWeightage.propTypes = { payload: PropTypes.object.isRequired, student: PropTypes.object.isRequired, theme: PropTypes.object.isRequired, classLabel: PropTypes.string, exams: PropTypes.array };

/* ═══════════ G. GENERAL REPORT CARD (Enhanced Colorful Single-Page A4 Report Card) ═══════════ */
const hexToRgb = (hex) => {
  const raw = String(hex || "").trim();
  const m = raw.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const num = parseInt(h, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
};

const hexToRgba = (hex, alpha = 0.1) => {
  const rgb = hexToRgb(hex) || { r: 26, g: 74, b: 124 };
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
};

const colorLuminance = (hex) => {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0.2;
  return (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
};

const pickContrastText = (bgHex, preferredHex, fallbackLight = "#ffffff", fallbackDark = "#0f172a") => {
  const bgLum = colorLuminance(bgHex);
  const prefRgb = hexToRgb(preferredHex);
  if (prefRgb) {
    const prefLum = (0.299 * prefRgb.r + 0.587 * prefRgb.g + 0.114 * prefRgb.b) / 255;
    if (Math.abs(bgLum - prefLum) >= 0.42) return preferredHex;
  }
  return bgLum < 0.55 ? fallbackLight : fallbackDark;
};

const RC_SUBJECT_COLORS = [
  "#2563eb", "#0d9488", "#7c3aed", "#ea580c", "#16a34a",
  "#db2777", "#0284c7", "#d97706", "#4f46e5", "#059669",
];

const RC_GRADE_BAND_COLORS = [
  "#059669", "#10b981", "#2563eb", "#0284c7",
  "#d97706", "#ea580c", "#f97316", "#e11d48",
];

const gradeBadgeColors = (pct) => {
  if (pct === null || pct === undefined) return { bg: "#f1f5f9", color: "#475569", border: "#cbd5e1" };
  if (pct >= 81) return { bg: "#dcfce7", color: "#15803d", border: "#4ade80" };
  if (pct >= 61) return { bg: "#dbeafe", color: "#1d4ed8", border: "#60a5fa" };
  if (pct >= 41) return { bg: "#fef3c7", color: "#b45309", border: "#fbbf24" };
  if (pct >= 33) return { bg: "#ffedd5", color: "#c2410c", border: "#fb923c" };
  return { bg: "#ffe4e6", color: "#be123c", border: "#fb7185" };
};

export function FormatGeneral({ payload, student, theme, classLabel, exams }) {
  const cfg = payload.config || {};
  const d = cfg.design || {};
  const es = cfg.examSettings || {};
  const si = cfg.studentInfo || {};
  const os = cfg.otherSettings || {};
  const coSettings = cfg.coScholastic || {};
  const conv = cfg.conversion || {};
  const school = payload.school || {};

  const primary = theme.headerBg || "#1a4a7c";
  const accent = theme.accent || "#0d9488";
  const headerText = pickContrastText(primary, theme.headerText, "#ffffff", "#0f172a");
  const headerSubtext = pickContrastText(primary, theme.headerSubtext, "#e0f2fe", "#334155");
  const tableHead = theme.tableHead || primary;
  const tableHeadText = pickContrastText(tableHead, "#ffffff", "#ffffff", "#0f172a");
  const primarySoft = hexToRgba(primary, 0.08);
  const primaryBorder = hexToRgba(primary, 0.35);
  const goldAccent = "#f59e0b";

  const marks = getMarks(payload, student);
  const cells = consolidatedSubjects(payload, student, exams);
  const t = totals(cells);
  const bands = payload.grading?.grades || [];
  const overallBand = t.pct === null ? null : gradeForPct(bands, t.pct);
  const overallGrade = overallBand?.grade || "-";
  const co = getCoScholastic(payload, student);
  const remarks = getRemarks(payload, student);

  const showBoardLogo = os.boardLogo ?? si.boardLogo;
  const showAttendance = os.showAttendance ?? si.showAttendance;
  const showClassTeacherSign = os.classTeacherSignature ?? si.classTeacherSignature;
  const showSignatureImg = os.signature ?? si.signature;
  const schoolLogo = d.logo || school.logo || "";
  const boardLogoUrl = showBoardLogo ? (d.boardLogo || school.boardLogo || "") : "";

  const schoolName = (d.schoolName || school.name || "SCHOOL NAME").toUpperCase();
  const schoolAddress = d.address || school.address || "";
  const schoolPhone = d.phone || school.phone || "";
  const schoolEmail = d.email || school.email || "";
  const contactLine = [schoolPhone ? `Ph: ${schoolPhone}` : "", schoolEmail ? `Email: ${schoolEmail}` : ""].filter(Boolean).join("  |  ");
  const metaLine = [
    os.affiliationNumber && school.affiliationNo ? `Affiliation No: ${school.affiliationNo}` : "",
    os.registrationDescription && school.registrationDescription ? school.registrationDescription : "",
  ].filter(Boolean).join("  |  ");

  const classDisplay = [
    si.className !== false ? (classLabel || student.className || "") : "",
    si.section !== false && student.section ? student.section : "",
  ].filter(Boolean).join(" - ");

  // Ordered full subject list (configured + any extra from marks)
  const subjectList = [];
  const seenSub = new Set();
  (payload.subjects || []).forEach((s) => {
    const k = normSub(s.name);
    if (k && !seenSub.has(k)) { seenSub.add(k); subjectList.push(s.name); }
  });
  (exams || []).forEach((e) => {
    Object.keys(marks[e.key]?.subjects || {}).forEach((sn) => {
      const k = normSub(sn);
      if (k && !seenSub.has(k)) { seenSub.add(k); subjectList.push(sn); }
    });
  });

  const activeExams = exams || [];
  const multiExam = activeExams.length > 1;
  const weightForExam = (e) => {
    const list = cfg.weightage || [];
    const found = list.find((w) =>
      (w.examName && w.examName === e.examName) ||
      (w.term && w.term === e.term && (!w.examType || w.examType === e.examType)) ||
      (w.label && w.label === e.examName));
    if (found && Number(found.weightage) > 0) return Number(found.weightage);
    const mapWt = payload.examTypeWeights?.[String(e.examType || "").trim().toLowerCase()];
    return Number(mapWt) || 0;
  };
  const anyExamWeight = es.showWeightage && activeExams.some((e) => weightForExam(e) > 0);

  // Build balanced 2-column student info rows
  const infoFields = [];
  if (si.studentName !== false) infoFields.push(["Student's Name", (student.studentName || "-").toUpperCase(), true]);
  if (si.fatherName !== false) infoFields.push(["Father's Name", (student.fatherName || "-").toUpperCase(), false]);
  if (si.motherName !== false) infoFields.push(["Mother's Name", (student.motherName || "-").toUpperCase(), false]);
  if (si.dob !== false) infoFields.push(["Date of Birth", fmtDateSlash(student.dob), false]);
  if (classDisplay) infoFields.push(["Class & Section", classDisplay, true]);
  if (si.rollNumber !== false) infoFields.push(["Roll No.", student.rollNumber || "-", false]);
  if (si.admissionNo !== false) infoFields.push(["Admission No.", student.admissionNo || "-", false]);
  if (si.contactNumber) infoFields.push(["Contact No.", student.mobile || "-", false]);
  if (si.height) infoFields.push(["Height", formatHeight(student.height, si.heightUnit), false]);
  if (si.weight) infoFields.push(["Weight", student.weight ? `${student.weight} kg` : "-", false]);
  if (showAttendance && student.attendance) {
    infoFields.push(["Attendance", `${student.attendance.present}/${student.attendance.total} (${student.attendance.percentage}%)`, false]);
  }
  const mid = Math.ceil(infoFields.length / 2);
  const leftFields = infoFields.slice(0, mid);
  const rightFields = infoFields.slice(mid);

  // Determine pass threshold dynamically from grading bands if available, else 33%
  const passingMins = bands
    .filter((b) => !/^e|^f|fail/i.test(String(b.grade || "")))
    .map((b) => Number(b.minPct))
    .filter((n) => Number.isFinite(n) && n > 0);
  const passThreshold = passingMins.length ? Math.min(...passingMins) : 33;

  const markedCells = cells.filter((c) => c.hasMark);
  const hasMarks = markedCells.length > 0;
  const convOverall = conv.enabled && t.pct !== null ? convertPct(t.pct, conv) : null;
  const effectiveOverallPct = conv.enabled && convOverall !== null ? convOverall : t.pct;
  const effectiveOverallBand = effectiveOverallPct === null ? null : gradeForPct(bands, effectiveOverallPct);
  const displayOverallGrade = effectiveOverallBand?.grade || overallGrade;
  const isPass = effectiveOverallPct !== null && effectiveOverallPct >= passThreshold;
  const showSubjectRemarksCol = Boolean(es.subjectRemarks);
  const gradeRemark = effectiveOverallPct !== null ? remarkFor(effectiveOverallPct, bands) : "";
  const finalRemark = es.subjectRemarks
    ? (remarks.general || cfg.remarks || formatSubjectRemarksSummary(remarks.subjects, subjectList) || gradeRemark)
    : (gradeRemark || remarks.general || cfg.remarks || "");

  // Per-exam totals for multi-exam footer
  const examColTotals = activeExams.map((e) => {
    let obt = 0;
    let max = 0;
    let has = false;
    subjectList.forEach((sn) => {
      const c = subjectCell(marks[e.key]?.subjects, sn);
      if (c) { has = true; obt += Number(c.obtained) || 0; max += Number(c.max) || 0; }
    });
    return { has, obt: r2(obt), max: r2(max), pct: max > 0 ? r2((obt / max) * 100) : null };
  });

  // Weightage total across exams if enabled
  const weightedSummary = (() => {
    if (!anyExamWeight) return null;
    let wObt = 0;
    let wTotal = 0;
    let has = false;
    activeExams.forEach((e, idx) => {
      const wt = weightForExam(e);
      const et = examColTotals[idx];
      if (wt > 0 && et.has && et.max > 0) {
        has = true;
        wObt += (et.obt / et.max) * wt;
        wTotal += wt;
      }
    });
    return { has, obt: r2(wObt), max: r2(wTotal) };
  })();

  // Compact spacing automatically scales tighter when many subjects or co-scholastic areas are present
  const coAreas = payload.coScholasticAreas || [];
  const showCoScholastic = Boolean(coSettings.enabled && coSettings.assessment !== false && coAreas.length);
  const compactCoPairs = showCoScholastic && coAreas.length >= 4;
  const dense = subjectList.length >= 8 || showCoScholastic;

  const sectionTitleStyle = (barColor = primary) => ({
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontSize: 9.5,
    fontWeight: 800,
    color: barColor,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    marginBottom: 4,
    paddingBottom: 2,
    borderBottom: `1.5px solid ${hexToRgba(barColor, 0.35)}`,
  });

  const thCell = {
    border: `1px solid ${hexToRgba(tableHead, 0.4)}`,
    background: tableHead,
    color: tableHeadText,
    padding: dense ? "3.5px 5px" : "4.5px 6px",
    fontSize: 8.6,
    fontWeight: 700,
    letterSpacing: 0.3,
    textAlign: "center",
    textTransform: "uppercase",
    whiteSpace: "nowrap",
  };

  const tdCell = {
    border: "1px solid #cbd5e1",
    padding: dense ? "2.5px 5px" : "3.5px 6px",
    fontSize: dense ? 9.2 : 9.8,
    color: "#0f172a",
    textAlign: "center",
    lineHeight: 1.2,
  };

  const sigItems = [];
  if (showClassTeacherSign !== false) sigItems.push({ label: "Class Teacher's Signature", sub: classDisplay ? `Class ${classDisplay}` : "Class Teacher", img: "", color: "#2563eb" });
  if (os.principalSignature !== false) sigItems.push({ label: "Principal's Signature", sub: "Head of Institution", img: showSignatureImg ? (school.principalSignature || "") : "", color: primary });
  if (os.parentSignature !== false) sigItems.push({ label: "Parent's / Guardian's Signature", sub: "Acknowledged By", img: "", color: "#0d9488" });

  // Pair co-scholastic areas side-by-side in 2 columns when >= 4 areas to keep single-page A4 fit
  const coPairedRows = [];
  if (compactCoPairs) {
    const half = Math.ceil(coAreas.length / 2);
    for (let i = 0; i < half; i += 1) {
      coPairedRows.push([coAreas[i], coAreas[i + half] || null, i + 1, coAreas[i + half] ? i + half + 1 : null]);
    }
  }

  return (
    <div
      className="rc-page"
      style={{
        background: "#ffffff",
        border: `2.5px solid ${primary}`,
        borderRadius: 6,
        padding: 3,
        fontFamily: "'Segoe UI', Arial, Helvetica, sans-serif",
        color: "#0f172a",
        boxSizing: "border-box",
      }}
    >
      {/* Inner Golden-Accent Certificate Frame */}
      <div
        style={{
          border: `1.5px solid ${goldAccent}`,
          borderRadius: 4,
          padding: dense ? "8px 11px 9px" : "10px 13px 11px",
          background: "#ffffff",
          boxSizing: "border-box",
        }}
      >
        {/* 1. Vibrant Gradient School Header Banner */}
        <div
          style={{
            background: `linear-gradient(135deg, ${primary} 0%, #1d4ed8 58%, ${accent} 100%)`,
            color: headerText,
            borderRadius: "5px 5px 0 0",
            padding: dense ? "7px 12px" : "9px 14px",
            display: "grid",
            gridTemplateColumns: "54px 1fr 54px",
            alignItems: "center",
            gap: 8,
          }}
        >
          <div style={{ display: "flex", justifyContent: "flex-start" }}>
            {schoolLogo ? (
              <div style={{ width: 48, height: 48, borderRadius: "50%", background: "#fff", padding: 2.5, display: "flex", alignItems: "center", justifyContent: "center", border: `2px solid ${goldAccent}` }}>
                <img src={schoolLogo} alt="School Logo" style={{ width: "100%", height: "100%", objectFit: "contain", borderRadius: "50%" }} />
              </div>
            ) : null}
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 15.5, fontWeight: 800, color: headerText, letterSpacing: 0.7, lineHeight: 1.15 }}>
              {schoolName}
            </div>
            {schoolAddress ? (
              <div style={{ fontSize: 9, color: headerSubtext, marginTop: 2, lineHeight: 1.25 }}>
                {schoolAddress}
              </div>
            ) : null}
            {contactLine ? (
              <div style={{ fontSize: 8.6, color: headerSubtext, marginTop: 1.5 }}>
                {contactLine}
              </div>
            ) : null}
            {metaLine ? (
              <div style={{ fontSize: 8.2, color: headerSubtext, marginTop: 1 }}>
                {metaLine}
              </div>
            ) : null}
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            {boardLogoUrl ? (
              <div style={{ width: 46, height: 46, borderRadius: 6, background: "#fff", padding: 2.5, display: "flex", alignItems: "center", justifyContent: "center", border: `1.5px solid ${goldAccent}` }}>
                <img src={boardLogoUrl} alt="Board Logo" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              </div>
            ) : null}
          </div>
        </div>

        {/* Colorful Title Ribbon & Session Bar */}
        <div
          style={{
            borderTop: `3px solid ${goldAccent}`,
            background: "linear-gradient(90deg, #eff6ff 0%, #f5f3ff 50%, #f0fdfa 100%)",
            borderBottom: `1px solid ${primaryBorder}`,
            borderRadius: "0 0 5px 5px",
            padding: "4px 10px 5px",
            marginBottom: 7,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2.5,
          }}
        >
          <div
            style={{
              background: `linear-gradient(90deg, ${primary}, #4f46e5, ${accent})`,
              color: "#ffffff",
              padding: "2px 16px",
              borderRadius: 12,
              fontSize: 10.5,
              fontWeight: 800,
              letterSpacing: 1.5,
              textTransform: "uppercase",
            }}
          >
            Academic Report Card
          </div>
          <div style={{ fontSize: 9, fontWeight: 600, color: "#1e293b", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6 }}>
            {payload.session ? <span>Academic Session: <b style={{ color: "#1d4ed8" }}>{payload.session}</b></span> : null}
            {classDisplay ? <span>{payload.session ? "· " : ""}Class: <b style={{ color: "#6d28d9" }}>{classDisplay}</b></span> : null}
            {os.showPromotedClass && payload.promotedClass ? (
              <span style={{ color: "#047857" }}>· Promoted to: <b>{payload.promotedClass}</b></span>
            ) : null}
            {os.showDate ? <span>· Date: <b style={{ color: "#0f766e" }}>{fmtDateSlash(new Date())}</b></span> : null}
          </div>
        </div>

        {/* 2. Colorful Student Profile Card */}
        <div
          style={{
            display: "flex",
            gap: 10,
            alignItems: "center",
            background: "linear-gradient(135deg, #f0f9ff 0%, #eef2ff 55%, #f0fdfa 100%)",
            border: "1px solid #bfdbfe",
            borderLeft: "4px solid #4f46e5",
            borderRadius: 4,
            padding: dense ? "5px 9px" : "7px 10px",
            marginBottom: 7,
          }}
        >
          <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2px 16px" }}>
            {[leftFields, rightFields].map((colFields, colIdx) => (
              <div key={colIdx} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {colFields.map(([lbl, val, isStrong]) => (
                  <div key={lbl} style={{ display: "grid", gridTemplateColumns: "92px 8px 1fr", fontSize: 9.2, lineHeight: 1.28 }}>
                    <span style={{ fontWeight: 700, color: "#1e40af" }}>{lbl}</span>
                    <span style={{ fontWeight: 700, color: "#6366f1" }}>:</span>
                    <span style={{ fontWeight: isStrong ? 800 : 600, color: isStrong ? primary : "#0f172a" }}>{val}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
          {si.profileImage && student.photo ? (
            <div style={{ flexShrink: 0, display: "flex", alignItems: "center" }}>
              <img
                src={student.photo}
                alt={student.studentName || "Student"}
                style={{ width: 50, height: 60, objectFit: "cover", borderRadius: 4, border: "2px solid #6366f1", background: "#fff" }}
              />
            </div>
          ) : null}
        </div>

        {/* 3. Scholastic Performance Table */}
        {es.exams !== false ? (
          <div style={{ marginBottom: 7 }}>
            <div style={sectionTitleStyle(primary)}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#4f46e5", display: "inline-block" }} />
              Scholastic Performance
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={{ ...thCell, width: 24 }}>#</th>
                  <th style={{ ...thCell, textAlign: "left" }}>Subject</th>
                  {multiExam ? (
                    <>
                      {activeExams.map((e) => (
                        <React.Fragment key={e.key}>
                          <th style={thCell}>
                            {e.examName || e.examType || "Exam"}
                            {anyExamWeight && weightForExam(e) > 0 ? ` (${weightForExam(e)}%)` : ""}
                          </th>
                          {es.examGrade ? <th style={{ ...thCell, width: 38 }}>Gr.</th> : null}
                        </React.Fragment>
                      ))}
                      {es.termTotal !== false ? <th style={thCell}>Total</th> : null}
                      {anyExamWeight ? <th style={thCell}>Wt. Total</th> : null}
                    </>
                  ) : (
                    <>
                      {es.maxMarks !== false ? <th style={{ ...thCell, width: 60 }}>Max Marks</th> : null}
                      <th style={{ ...thCell, width: 68 }}>Marks Obt.</th>
                    </>
                  )}
                  <th style={{ ...thCell, width: 54 }}>%</th>
                  {conv.enabled ? <th style={{ ...thCell, width: 62 }}>Conv. %</th> : null}
                  <th style={{ ...thCell, width: 48 }}>Grade</th>
                  {!multiExam ? <th style={{ ...thCell, width: 54 }}>Result</th> : null}
                  {showSubjectRemarksCol ? <th style={{ ...thCell, textAlign: "left" }}>Remarks</th> : null}
                </tr>
              </thead>
              <tbody>
                {subjectList.map((sn, idx) => {
                  const subCell = cells.find((c) => normSub(c.name) === normSub(sn));
                  const has = Boolean(subCell?.hasMark);
                  const subMax = subCell?.max || 100;
                  const subObt = has ? r2(subCell.obtained) : null;
                  const subPct = has && subMax > 0 ? r2((subObt / subMax) * 100) : null;
                  const subConvPct = conv.enabled && subPct !== null ? convertPct(subPct, conv) : null;
                  const effectivePct = conv.enabled && subConvPct !== null ? subConvPct : subPct;
                  const subBand = effectivePct !== null ? gradeForPct(bands, effectivePct) : null;
                  const badge = gradeBadgeColors(effectivePct);
                  const subPass = effectivePct !== null && effectivePct >= passThreshold;
                  const subRemark = subjectCell(remarks.subjects, sn) || "";

                  let wObt = 0;
                  let wMax = 0;
                  let wHas = false;
                  if (anyExamWeight) {
                    activeExams.forEach((e) => {
                      const wt = weightForExam(e);
                      const c = subjectCell(marks[e.key]?.subjects, sn);
                      if (c && c.max > 0 && wt > 0) {
                        wHas = true;
                        wObt += (c.obtained / c.max) * wt;
                        wMax += wt;
                      }
                    });
                  }

                  return (
                    <tr key={sn} style={{ background: idx % 2 ? "#f0f9ff" : "#ffffff" }}>
                      <td style={{ ...tdCell, color: "#4f46e5", fontWeight: 700 }}>{idx + 1}</td>
                      <td style={{ ...tdCell, textAlign: "left", fontWeight: 700, color: "#0f172a" }}>{sn}</td>
                      {multiExam ? (
                        <>
                          {activeExams.map((e) => {
                            const c = subjectCell(marks[e.key]?.subjects, sn);
                            const ep = c && c.max > 0 ? r2((c.obtained / c.max) * 100) : null;
                            const eg = ep !== null ? (c.grade || gradeForPct(bands, ep)?.grade || "-") : "-";
                            return (
                              <React.Fragment key={e.key}>
                                <td style={tdCell}>
                                  {c ? `${r2(c.obtained)}${es.maxMarks !== false ? `/${r2(c.max)}` : ""}` : "-"}
                                </td>
                                {es.examGrade ? <td style={{ ...tdCell, fontWeight: 600 }}>{eg}</td> : null}
                              </React.Fragment>
                            );
                          })}
                          {es.termTotal !== false ? (
                            <td style={{ ...tdCell, fontWeight: 700, background: primarySoft }}>
                              {has ? `${subObt}${es.maxMarks !== false ? `/${r2(subMax)}` : ""}` : "-"}
                            </td>
                          ) : null}
                          {anyExamWeight ? (
                            <td style={{ ...tdCell, fontWeight: 700 }}>
                              {wHas ? `${r2(wObt)}/${r2(wMax)}` : "-"}
                            </td>
                          ) : null}
                        </>
                      ) : (
                        <>
                          {es.maxMarks !== false ? <td style={{ ...tdCell, color: "#475569" }}>{subMax}</td> : null}
                          <td style={{ ...tdCell, fontWeight: 700, color: "#1e3a8a" }}>{has ? subObt : "-"}</td>
                        </>
                      )}
                      <td style={{ ...tdCell, fontWeight: 700, color: "#0f766e" }}>{subPct !== null ? `${subPct}%` : "-"}</td>
                      {conv.enabled ? (
                        <td style={{ ...tdCell, fontWeight: 700, color: "#6d28d9" }}>{subConvPct !== null ? `${subConvPct}%` : "-"}</td>
                      ) : null}
                      <td style={tdCell}>
                        {subBand?.grade ? (
                          <span
                            style={{
                              display: "inline-block",
                              minWidth: 24,
                              padding: "0.5px 5px",
                              borderRadius: 9,
                              fontSize: 8.5,
                              fontWeight: 800,
                              background: badge.bg,
                              color: badge.color,
                              border: `1px solid ${badge.border}`,
                            }}
                          >
                            {subBand.grade}
                          </span>
                        ) : "-"}
                      </td>
                      {!multiExam ? (
                        <td style={tdCell}>
                          {has ? (
                            <span
                              style={{
                                display: "inline-block",
                                padding: "0.5px 6px",
                                borderRadius: 8,
                                fontSize: 8.3,
                                fontWeight: 800,
                                background: subPass ? "#dcfce7" : "#ffe4e6",
                                color: subPass ? "#15803d" : "#be123c",
                              }}
                            >
                              {subPass ? "Pass" : "Fail"}
                            </span>
                          ) : (
                            <span style={{ color: "#94a3b8" }}>-</span>
                          )}
                        </td>
                      ) : null}
                      {showSubjectRemarksCol ? (
                        <td style={{ ...tdCell, textAlign: "left", fontSize: 8.8, color: "#334155" }}>{subRemark || "-"}</td>
                      ) : null}
                    </tr>
                  );
                })}
                {!subjectList.length ? (
                  <tr>
                    <td colSpan={12} style={{ ...tdCell, padding: "10px 8px", color: "#64748b" }}>
                      No subjects configured for this class
                    </td>
                  </tr>
                ) : null}

                {/* Grand Total Row */}
                {es.termTotal !== false && subjectList.length ? (
                  <tr style={{ background: "linear-gradient(90deg, #dbeafe 0%, #e0e7ff 55%, #ccfbf1 100%)" }}>
                    <td colSpan={2} style={{ ...tdCell, textAlign: "left", fontWeight: 800, color: "#1e3a8a" }}>
                      GRAND TOTAL
                    </td>
                    {multiExam ? (
                      <>
                        {activeExams.map((e, idx) => {
                          const et = examColTotals[idx];
                          return (
                            <React.Fragment key={e.key}>
                              <td style={{ ...tdCell, fontWeight: 800, color: "#1e3a8a" }}>
                                {et.has ? `${et.obt}${es.maxMarks !== false ? `/${et.max}` : ""}` : "-"}
                              </td>
                              {es.examGrade ? (
                                <td style={{ ...tdCell, fontWeight: 800, color: "#1e3a8a" }}>
                                  {et.pct !== null ? (gradeForPct(bands, et.pct)?.grade || "-") : "-"}
                                </td>
                              ) : null}
                            </React.Fragment>
                          );
                        })}
                        <td style={{ ...tdCell, fontWeight: 800, color: "#1e3a8a" }}>
                          {hasMarks ? `${r2(t.totalObtained)}${es.maxMarks !== false ? `/${r2(t.totalMax)}` : ""}` : "-"}
                        </td>
                        {anyExamWeight ? (
                          <td style={{ ...tdCell, fontWeight: 800, color: "#1e3a8a" }}>
                            {weightedSummary?.has ? `${weightedSummary.obt}/${weightedSummary.max}` : "-"}
                          </td>
                        ) : null}
                      </>
                    ) : (
                      <>
                        {es.maxMarks !== false ? <td style={{ ...tdCell, fontWeight: 800, color: "#1e3a8a" }}>{hasMarks ? r2(t.totalMax) : "-"}</td> : null}
                        <td style={{ ...tdCell, fontWeight: 800, color: "#1e3a8a" }}>{hasMarks ? r2(t.totalObtained) : "-"}</td>
                      </>
                    )}
                    <td style={{ ...tdCell, fontWeight: 800, color: "#0f766e" }}>{t.pct !== null ? `${t.pct}%` : "-"}</td>
                    {conv.enabled ? (
                      <td style={{ ...tdCell, fontWeight: 800, color: "#6d28d9" }}>{convOverall !== null ? `${convOverall}%` : "-"}</td>
                    ) : null}
                    <td style={{ ...tdCell, fontWeight: 800, color: "#b45309" }}>{displayOverallGrade}</td>
                    {!multiExam ? (
                      <td style={{ ...tdCell, fontWeight: 800, color: hasMarks ? (isPass ? "#15803d" : "#be123c") : "#64748b" }}>
                        {hasMarks ? (isPass ? "PASS" : "FAIL") : "-"}
                      </td>
                    ) : null}
                    {showSubjectRemarksCol ? <td style={{ ...tdCell, fontWeight: 700, textAlign: "left", color: "#1e3a8a" }}>{remarks.general || (!hasSubjectRemarks ? (effectiveOverallBand?.remark || "") : "")}</td> : null}
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        ) : null}

        {/* 4. Color-Coded Overall KPI Strip */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 7, marginBottom: 7 }}>
          <div style={{ border: "1px solid #93c5fd", borderTop: "3px solid #2563eb", borderRadius: 4, padding: "4px 6px", background: "#eff6ff", textAlign: "center" }}>
            <div style={{ fontSize: 7.8, fontWeight: 800, color: "#1e40af", textTransform: "uppercase", letterSpacing: 0.4 }}>Total Marks</div>
            <div style={{ fontSize: 12.5, fontWeight: 800, color: "#1d4ed8", marginTop: 1 }}>
              {hasMarks ? `${r2(t.totalObtained)}${es.maxMarks !== false ? ` / ${r2(t.totalMax)}` : ""}` : "-"}
            </div>
          </div>
          <div style={{ border: "1px solid #c4b5fd", borderTop: "3px solid #7c3aed", borderRadius: 4, padding: "4px 6px", background: "#f5f3ff", textAlign: "center" }}>
            <div style={{ fontSize: 7.8, fontWeight: 800, color: "#5b21b6", textTransform: "uppercase", letterSpacing: 0.4 }}>
              {conv.enabled ? "Converted %" : "Percentage"}
            </div>
            <div style={{ fontSize: 12.5, fontWeight: 800, color: "#6d28d9", marginTop: 1 }}>
              {conv.enabled && convOverall !== null ? `${convOverall}%` : (t.pct !== null ? `${t.pct}%` : "-")}
            </div>
          </div>
          <div style={{ border: "1px solid #fcd34d", borderTop: "3px solid #f59e0b", borderRadius: 4, padding: "4px 6px", background: "#fffbeb", textAlign: "center" }}>
            <div style={{ fontSize: 7.8, fontWeight: 800, color: "#92400e", textTransform: "uppercase", letterSpacing: 0.4 }}>Overall Grade</div>
            <div style={{ fontSize: 12.5, fontWeight: 800, color: "#b45309", marginTop: 1 }}>
              {displayOverallGrade}
              {effectiveOverallBand?.gradePoint ? <span style={{ fontSize: 8.5, fontWeight: 700, color: "#78350f" }}> ({effectiveOverallBand.gradePoint} GP)</span> : null}
            </div>
          </div>
          <div
            style={{
              border: `1px solid ${hasMarks ? (isPass ? "#6ee7b7" : "#fda4af") : "#cbd5e1"}`,
              borderTop: `3px solid ${hasMarks ? (isPass ? "#10b981" : "#f43f5e") : "#94a3b8"}`,
              borderRadius: 4,
              padding: "4px 6px",
              background: hasMarks ? (isPass ? "#ecfdf5" : "#fff1f2") : "#f8fafc",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 7.8, fontWeight: 800, color: hasMarks ? (isPass ? "#065f46" : "#9f1239") : "#475569", textTransform: "uppercase", letterSpacing: 0.4 }}>Result Status</div>
            <div style={{ fontSize: 12.5, fontWeight: 800, color: hasMarks ? (isPass ? "#047857" : "#be123c") : "#64748b", marginTop: 1 }}>
              {hasMarks ? (isPass ? "PASS" : "NEEDS IMPROVEMENT") : "PENDING"}
            </div>
          </div>
        </div>

        {/* 5. Co-Scholastic Areas (compact 2-column grid when 4+ areas to guarantee single-page fit) */}
        {showCoScholastic ? (
          <div style={{ marginBottom: 7 }}>
            <div style={sectionTitleStyle("#0f766e")}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#0d9488", display: "inline-block" }} />
              Co-Scholastic Areas
            </div>
            {compactCoPairs ? (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    {[0, 1].map((side) => (
                      <React.Fragment key={side}>
                        <th style={{ ...thCell, background: "#0f766e", color: "#ffffff", borderColor: "#0d9488", textAlign: "left" }}>Activity / Area</th>
                        {coSettings.gradeDisplay !== false ? (
                          <th style={{ ...thCell, background: "#0f766e", color: "#ffffff", borderColor: "#0d9488", width: 42 }}>Gr.</th>
                        ) : null}
                        <th style={{ ...thCell, background: "#0f766e", color: "#ffffff", borderColor: "#0d9488", textAlign: "left" }}>Remark</th>
                      </React.Fragment>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {coPairedRows.map(([leftArea, rightArea], rowIdx) => {
                    const lc = co[leftArea] || {};
                    const rc = rightArea ? (co[rightArea] || {}) : null;
                    return (
                      <tr key={leftArea} style={{ background: rowIdx % 2 ? "#f0fdfa" : "#ffffff" }}>
                        <td style={{ ...tdCell, textAlign: "left", fontWeight: 600 }}>{leftArea}</td>
                        {coSettings.gradeDisplay !== false ? (
                          <td style={{ ...tdCell, fontWeight: 800, color: "#0f766e" }}>
                            {lc.grade ? `${lc.grade}${lc.gradePoint ? ` (${lc.gradePoint})` : ""}` : "-"}
                          </td>
                        ) : null}
                        <td style={{ ...tdCell, textAlign: "left", color: "#334155", fontSize: 8.6 }}>{lc.remark || "-"}</td>
                        {rightArea ? (
                          <>
                            <td style={{ ...tdCell, textAlign: "left", fontWeight: 600 }}>{rightArea}</td>
                            {coSettings.gradeDisplay !== false ? (
                              <td style={{ ...tdCell, fontWeight: 800, color: "#0f766e" }}>
                                {rc.grade ? `${rc.grade}${rc.gradePoint ? ` (${rc.gradePoint})` : ""}` : "-"}
                              </td>
                            ) : null}
                            <td style={{ ...tdCell, textAlign: "left", color: "#334155", fontSize: 8.6 }}>{rc.remark || "-"}</td>
                          </>
                        ) : (
                          <td colSpan={coSettings.gradeDisplay !== false ? 3 : 2} style={{ ...tdCell, background: "#f8fafc" }} />
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={{ ...thCell, background: "#0f766e", color: "#ffffff", borderColor: "#0d9488", width: 24 }}>#</th>
                    <th style={{ ...thCell, background: "#0f766e", color: "#ffffff", borderColor: "#0d9488", textAlign: "left" }}>Activity / Area</th>
                    {coSettings.gradeDisplay !== false ? (
                      <>
                        <th style={{ ...thCell, background: "#0f766e", color: "#ffffff", borderColor: "#0d9488", width: 54 }}>Grade</th>
                        <th style={{ ...thCell, background: "#0f766e", color: "#ffffff", borderColor: "#0d9488", width: 54 }}>Points</th>
                      </>
                    ) : null}
                    <th style={{ ...thCell, background: "#0f766e", color: "#ffffff", borderColor: "#0d9488", textAlign: "left" }}>Remark</th>
                  </tr>
                </thead>
                <tbody>
                  {coAreas.map((a, idx) => {
                    const c = co[a] || {};
                    return (
                      <tr key={a} style={{ background: idx % 2 ? "#f0fdfa" : "#ffffff" }}>
                        <td style={{ ...tdCell, color: "#0f766e", fontWeight: 700 }}>{idx + 1}</td>
                        <td style={{ ...tdCell, textAlign: "left", fontWeight: 600 }}>{a}</td>
                        {coSettings.gradeDisplay !== false ? (
                          <>
                            <td style={{ ...tdCell, fontWeight: 800, color: "#0f766e" }}>{c.grade || "-"}</td>
                            <td style={tdCell}>{c.gradePoint ?? "-"}</td>
                          </>
                        ) : null}
                        <td style={{ ...tdCell, textAlign: "left", color: "#334155" }}>{c.remark || "-"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            {coSettings.gradingComment ? <div style={{ fontSize: 8.5, color: "#475569", marginTop: 2 }}>{coSettings.gradingComment}</div> : null}
            {coSettings.comment ? <div style={{ fontSize: 8.5, color: "#475569", marginTop: 1 }}>{coSettings.comment}</div> : null}
          </div>
        ) : null}

        {/* 6. Colorful Subject Performance Bars + Color-Coded Grading Scale */}
        {(hasMarks || bands.length > 0) ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: hasMarks && bands.length ? "1.12fr 1fr" : "1fr",
              gap: 9,
              marginBottom: 7,
              alignItems: "stretch",
            }}
          >
            {hasMarks ? (
              <div style={{ border: "1px solid #bfdbfe", borderRadius: 4, padding: "5px 8px", background: "#f8fbff" }}>
                <div style={{ fontSize: 8.8, fontWeight: 800, color: "#1d4ed8", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4, borderBottom: "1px solid #bfdbfe", paddingBottom: 2 }}>
                  Subject-wise Performance
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  {markedCells.map((c, idx) => {
                    const pct = c.max ? r2((c.obtained / c.max) * 100) : 0;
                    const barColor = RC_SUBJECT_COLORS[idx % RC_SUBJECT_COLORS.length];
                    return (
                      <div key={c.name} style={{ display: "grid", gridTemplateColumns: "74px 1fr 34px", alignItems: "center", gap: 6 }}>
                        <div style={{ fontSize: 8.4, fontWeight: 700, color: "#1e293b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={c.name}>
                          {c.name}
                        </div>
                        <div style={{ height: 6.5, background: "#e2e8f0", borderRadius: 4, overflow: "hidden" }}>
                          <div style={{ width: `${Math.min(Math.max(pct, 0), 100)}%`, height: "100%", background: barColor, borderRadius: 4 }} />
                        </div>
                        <div style={{ fontSize: 8.4, fontWeight: 800, color: barColor, textAlign: "right" }}>{pct}%</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {bands.length ? (
              <div style={{ border: "1px solid #c7d2fe", borderRadius: 4, padding: "5px 7px", background: "#fafaff" }}>
                <div style={{ fontSize: 8.8, fontWeight: 800, color: "#4338ca", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4, borderBottom: "1px solid #c7d2fe", paddingBottom: 2 }}>
                  Grading Scale {payload.grading?.name ? `(${payload.grading.name})` : ""}
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      {["Grade", "Marks %", "GP", "Remark"].map((h) => (
                        <th key={h} style={{ ...thCell, background: "#4338ca", color: "#ffffff", borderColor: "#6366f1", padding: "2px 4px", fontSize: 8 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {bands.map((b, idx) => {
                      const hit = effectiveOverallPct !== null && effectiveOverallPct >= b.minPct && effectiveOverallPct <= b.maxPct;
                      const bandColor = RC_GRADE_BAND_COLORS[idx % RC_GRADE_BAND_COLORS.length];
                      return (
                        <tr key={b.grade} style={{ background: hit ? "#fef08a" : (idx % 2 ? "#f5f3ff" : "#ffffff") }}>
                          <td style={{ ...tdCell, padding: "1.5px 4px", fontSize: 8.2, fontWeight: 800 }}>
                            <span style={{ display: "inline-block", minWidth: 20, padding: "0.5px 4px", borderRadius: 3, background: bandColor, color: "#ffffff", fontSize: 7.8 }}>
                              {b.grade || "-"}
                            </span>
                          </td>
                          <td style={{ ...tdCell, padding: "1.5px 4px", fontSize: 8.2, fontWeight: hit ? 800 : 500 }}>{b.minPct}–{b.maxPct}%</td>
                          <td style={{ ...tdCell, padding: "1.5px 4px", fontSize: 8.2, fontWeight: hit ? 800 : 500 }}>{b.gradePoint ?? "-"}</td>
                          <td style={{ ...tdCell, padding: "1.5px 4px", fontSize: 8.2, textAlign: "left", fontWeight: hit ? 800 : 500 }}>{b.remark || b.description || ""}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* 7. Warm Golden Remarks Box */}
        {es.showRemarks !== false ? (
          <div
            style={{
              background: "linear-gradient(90deg, #fffbeb 0%, #fefce8 100%)",
              border: "1px solid #fcd34d",
              borderLeft: `4px solid ${goldAccent}`,
              borderRadius: 4,
              padding: "4px 9px",
              marginBottom: 8,
              display: "flex",
              alignItems: "baseline",
              gap: 8,
            }}
          >
            <span style={{ fontSize: 8.6, fontWeight: 800, color: "#92400e", textTransform: "uppercase", letterSpacing: 0.4, whiteSpace: "nowrap" }}>
              Remarks &amp; Feedback:
            </span>
            <span style={{ fontSize: 9.4, color: "#0f172a", fontWeight: 600 }}>
              {finalRemark || ""}
            </span>
          </div>
        ) : null}

        {/* 8. Official Signatures Footer (compact single-page safe) */}
        {sigItems.length ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${sigItems.length}, 1fr)`,
              columnGap: 24,
              alignItems: "end",
              marginTop: dense ? 14 : 22,
              paddingTop: 2,
            }}
          >
            {sigItems.map((it) => (
              <div key={it.label} style={{ textAlign: "center" }}>
                <div style={{ height: 22, display: "flex", alignItems: "flex-end", justifyContent: "center", marginBottom: 2 }}>
                  {it.img ? <img src={it.img} alt={it.label} style={{ maxHeight: 20, maxWidth: 100, objectFit: "contain" }} /> : null}
                </div>
                <div style={{ borderTop: `1.5px solid ${it.color}`, paddingTop: 3, fontSize: 9.2, fontWeight: 700, color: "#0f172a" }}>
                  {it.label}
                </div>
                <div style={{ fontSize: 7.8, color: "#475569", marginTop: 1 }}>{it.sub}</div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
FormatGeneral.propTypes = { payload: PropTypes.object.isRequired, student: PropTypes.object.isRequired, theme: PropTypes.object.isRequired, classLabel: PropTypes.string, exams: PropTypes.array };

export const FORMAT_COMPONENTS = {
  cbse: FormatCBSE,
  progress: FormatProgress,
  standard: FormatStandard,
  converted: FormatConverted,
  weightage: FormatWeightage,
  kg: FormatStandard, // KG reuses standard layout + activity section via formatId
  general: FormatGeneral,
};

export function ReportCardPage({ payload, student, formatId, classLabel, exams }) {
  const theme = rcTheme(payload.config?.design);
  const Cmp = FORMAT_COMPONENTS[formatId] || FormatGeneral;
  return <Cmp payload={payload} student={student} theme={theme} classLabel={classLabel} exams={exams} formatId={formatId} />;
}
ReportCardPage.propTypes = { payload: PropTypes.object.isRequired, student: PropTypes.object.isRequired, formatId: PropTypes.string.isRequired, classLabel: PropTypes.string, exams: PropTypes.array };
