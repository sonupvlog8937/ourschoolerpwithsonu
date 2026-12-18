import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import {
  Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button,
  Checkbox, FormControlLabel, Grid, LinearProgress, Stack, TextField, Typography,
} from "@mui/material";
import { Add, Delete, ExpandMore, Save, Undo } from "@mui/icons-material";
import { fetchReportCardConfig, saveReportCardConfig } from "../../../state/examSlice";
import { FORMATS } from "./reportCardFormats";

const CHECK_ORANGE = "#ea580c";
const C = { ink: "#0f172a", label: "#334155", muted: "#64748b", line: "#e2e8f0" };
const FONT = 12;

export const RC_DEFAULTS = {
  studentFilters: { attendanceTerm: "", showRank: true, searchStudents: true },
  examSettings: {
    exams: true,
    overall: false,
    overallGrade: false,
    examGrade: false,
    termTotal: true,
    showWeightage: true,
    showRemarks: true,
    subjectRemarks: true,
    termTotalGrade: false,
    maxMarks: true,
  },
  coScholastic: { enabled: false, gradingComment: "", assessment: true, gradeDisplay: true, comment: "" },
  studentInfo: {
    studentName: true,
    fatherName: true,
    motherName: true,
    dob: true,
    admissionNo: true,
    rollNumber: true,
    contactNumber: false,
    profileImage: false,
    className: true,
    section: true,
    height: false,
    heightUnit: "cm",
    weight: false,
    signature: false,
    boardLogo: false,
    showAttendance: false,
    classTeacherSignature: true,
  },
  otherSettings: {
    signature: false,
    boardLogo: false,
    showAttendance: false,
    classTeacherSignature: true,
    showPromotedClass: false,
    showDate: false,
    registrationDescription: false,
    affiliationNumber: true,
    principalSignature: true,
    parentSignature: true,
  },
  conversion: { enabled: false, mode: "linear", slope: 1, intercept: 0, cap: 100, rules: [] },
  weightage: [],
  formats: { cbse: true, progress: true, standard: true, converted: true, weightage: true, kg: true, general: true },
  design: {
    headerColor: "#1a4a7c",
    textColor: "#ffffff",
    tableHeaderColor: "#1a4a7c",
    subtextColor: "#e0e0e0",
    accentColor: "#14b895",
    schoolName: "",
    address: "",
    phone: "",
    email: "",
    logo: "",
    boardLogo: "",
  },
  remarks: "",
};

export const deepMergeConfig = (base, over = {}) => {
  const out = { ...base };
  Object.keys(over || {}).forEach((k) => {
    if (over[k] && typeof over[k] === "object" && !Array.isArray(over[k]) && base[k] && typeof base[k] === "object" && !Array.isArray(base[k])) {
      out[k] = deepMergeConfig(base[k], over[k]);
    } else if (over[k] !== undefined) {
      out[k] = over[k];
    }
  });
  return out;
};

const EXAM_ROW_1 = [
  ["overall", "OverAll"],
  ["overallGrade", "OverAll Grade"],
  ["examGrade", "Exam Grade"],
  ["termTotal", "Term Total"],
  ["showWeightage", "Show Weightage"],
];
const EXAM_ROW_2 = [
  ["showRemarks", "Show Remarks"],
  ["subjectRemarks", "Subject-wise Remarks"],
  ["termTotalGrade", "Term Total Grade"],
  ["maxMarks", "Maximum Marks"],
];

const STUDENT_ROW_1 = [
  ["motherName", "Mother's Name"],
  ["dob", "Date of Birth"],
  ["admissionNo", "Admission No."],
  ["profileImage", "Show Profile Image"],
];

const OTHERS_ROW_1 = [
  ["signature", "Signature"],
  ["boardLogo", "Board Logo"],
  ["showAttendance", "Show Attendance"],
  ["classTeacherSignature", "Class Teacher Sign"],
];

const OTHERS_ROW_2 = [
  ["showPromotedClass", "Show Promoted Class"],
  ["showDate", "Show Date"],
  ["registrationDescription", "Registration Description"],
  ["affiliationNumber", "Affiliation No"],
];

const checkboxSx = {
  p: 0.4,
  mr: 0.5,
  color: "#cbd5e1",
  "& .MuiSvgIcon-root": { fontSize: 18 },
  "&.Mui-checked": { color: CHECK_ORANGE },
};

function SettingCheck({ checked, label, onChange, muted = false }) {
  return (
    <FormControlLabel
      sx={{ m: 0, mr: 1.5, minWidth: 145 }}
      control={
        <Checkbox
          size="small"
          checked={Boolean(checked)}
          onChange={(e) => onChange(e.target.checked)}
          sx={checkboxSx}
        />
      }
      label={
        <Typography sx={{ fontSize: FONT, color: muted ? "#94a3b8" : "#475569", fontWeight: 500, userSelect: "none" }}>
          {label}
        </Typography>
      }
    />
  );
}
SettingCheck.propTypes = { checked: PropTypes.bool, label: PropTypes.string.isRequired, onChange: PropTypes.func.isRequired, muted: PropTypes.bool };

function SettingRow({ label, children }) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: { xs: "flex-start", sm: "flex-start" },
        gap: { xs: 0.6, sm: 2 },
        py: 0.85,
      }}
    >
      <Typography sx={{ width: { sm: 165 }, flexShrink: 0, fontSize: FONT, fontWeight: 700, color: C.label, pt: 0.4 }}>
        {label}
      </Typography>
      <Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
    </Box>
  );
}
SettingRow.propTypes = { label: PropTypes.string.isRequired, children: PropTypes.node };

function ColorSwatchInput({ label, value, fallback, onChange }) {
  const safeHex = /^#[0-9a-fA-F]{6}$/.test(value || "") ? value : fallback;
  return (
    <Stack direction="row" spacing={0.8} alignItems="center">
      <Typography sx={{ fontSize: 11.5, color: "#475569", fontWeight: 500 }}>{label}</Typography>
      <Box
        component="label"
        sx={{
          width: 24,
          height: 24,
          borderRadius: "4px",
          border: `1px solid ${C.line}`,
          p: "2px",
          bgcolor: "#fff",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
        }}
      >
        <input
          type="color"
          value={safeHex}
          onChange={(e) => onChange(e.target.value)}
          style={{ width: "100%", height: "100%", border: 0, padding: 0, background: "transparent", cursor: "pointer" }}
        />
      </Box>
      <TextField
        size="small"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={fallback}
        sx={{
          width: 82,
          "& .MuiInputBase-root": { height: 28, fontSize: 11.5, borderRadius: "4px", bgcolor: "#fff" },
          "& .MuiInputBase-input": { px: 1, py: 0.3 },
        }}
      />
    </Stack>
  );
}
ColorSwatchInput.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.string, fallback: PropTypes.string.isRequired, onChange: PropTypes.func.isRequired };

function TextRow({ label, value, onChange, multiline }) {
  return (
    <Grid item xs={12} sm={6}>
      <TextField
        fullWidth
        size="small"
        label={label}
        value={value ?? ""}
        multiline={multiline}
        minRows={multiline ? 2 : undefined}
        onChange={(e) => onChange(e.target.value)}
        sx={{ "& .MuiInputBase-root": { fontSize: 11.5 }, "& .MuiInputLabel-root": { fontSize: 11.5 } }}
      />
    </Grid>
  );
}
TextRow.propTypes = { label: PropTypes.string, value: PropTypes.any, onChange: PropTypes.func, multiline: PropTypes.bool };

function RowEditor({ rows, onChange, columns, addLabel }) {
  const update = (i, key, val) => onChange(rows.map((r, idx) => (idx === i ? { ...r, [key]: val } : r)));
  return (
    <Box>
      {rows.map((row, i) => (
        <Stack key={i} direction="row" spacing={0.8} sx={{ mb: 0.8, p: 0.8, border: `1px solid ${C.line}`, borderRadius: "4px", bgcolor: "#fafbff", alignItems: "center", flexWrap: "wrap" }}>
          {columns.map((col) => (
            <TextField
              key={col.key}
              size="small"
              label={col.label}
              type={col.type === "number" ? "number" : "text"}
              value={row[col.key] ?? ""}
              sx={{ minWidth: col.type === "number" ? 90 : 140, "& .MuiInputBase-root": { fontSize: 11 }, "& .MuiInputLabel-root": { fontSize: 11 } }}
              onChange={(e) => update(i, col.key, col.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
            />
          ))}
          <Button size="small" color="error" onClick={() => onChange(rows.filter((_, idx) => idx !== i))}><Delete sx={{ fontSize: 15 }} /></Button>
        </Stack>
      ))}
      <Button
        size="small"
        startIcon={<Add sx={{ fontSize: 14 }} />}
        onClick={() => onChange([...rows, Object.fromEntries(columns.map((c) => [c.key, c.type === "number" ? 0 : ""]))])}
        sx={{ textTransform: "none", fontSize: 11, color: "#0f766e", border: "1px dashed #99f6e4" }}
      >
        {addLabel}
      </Button>
    </Box>
  );
}
RowEditor.propTypes = { rows: PropTypes.array, onChange: PropTypes.func, columns: PropTypes.array, addLabel: PropTypes.string };

// Shared report-card settings form — matches the modern horizontal settings bar and syncs live.
export default function ReportCardSettingsForm({
  scope = {},
  value = null,
  onChange,
  onSaved,
  embedded = false,
  skipInitialFetch = false,
}) {
  const dispatch = useDispatch();
  const saving = useSelector((s) => s.exam.saving);

  const [internalCfg, setInternalCfg] = useState(RC_DEFAULTS);
  const [loading, setLoading] = useState(false);
  const [localMsg, setLocalMsg] = useState("");

  const cfg = value ? deepMergeConfig(RC_DEFAULTS, value) : internalCfg;
  const scopeKey = `${scope.className || ""}|${scope.section || ""}|${scope.session || ""}`;

  useEffect(() => {
    if (skipInitialFetch) return undefined;
    let alive = true;
    setLoading(true);
    dispatch(fetchReportCardConfig(scope)).unwrap()
      .then((data) => {
        if (!alive) return;
        const merged = deepMergeConfig(RC_DEFAULTS, data || {});
        setInternalCfg(merged);
        onChange?.(merged);
      })
      .catch(() => {
        if (!alive) return;
        setInternalCfg(RC_DEFAULTS);
      })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopeKey, dispatch, skipInitialFetch]);

  const updateCfg = (updater) => {
    const next = typeof updater === "function" ? updater(cfg) : updater;
    setInternalCfg(next);
    onChange?.(next);
  };

  const setGroup = (group) => (key, val) => {
    updateCfg((prev) => ({ ...prev, [group]: { ...prev[group], [key]: val } }));
  };

  const setOtherAndMirror = (key, val) => {
    updateCfg((prev) => ({
      ...prev,
      otherSettings: { ...prev.otherSettings, [key]: val },
      studentInfo: { ...prev.studentInfo, [key]: val },
    }));
  };

  const setD = (key, val) => {
    updateCfg((prev) => ({
      ...prev,
      design: {
        ...prev.design,
        [key]: val,
        ...(key === "headerColor" ? { tableHeaderColor: val } : {}),
      },
    }));
  };

  const save = async () => {
    setLocalMsg("");
    try {
      const res = await dispatch(saveReportCardConfig({ ...scope, ...cfg })).unwrap();
      const merged = deepMergeConfig(RC_DEFAULTS, res?.data || cfg);
      setInternalCfg(merged);
      onChange?.(merged);
      setLocalMsg("Settings saved");
      onSaved?.(merged);
    } catch { /* error handled by examSlice notice */ }
  };

  const reset = () => {
    setInternalCfg(RC_DEFAULTS);
    onChange?.(RC_DEFAULTS);
  };

  const d = cfg.design || {};
  const heightUnit = cfg.studentInfo?.heightUnit || "cm";
  const otherVal = (k) => cfg.otherSettings?.[k] ?? cfg.studentInfo?.[k];

  return (
    <Box sx={{ bgcolor: "#fff", borderRadius: "6px", border: `1px solid ${C.line}`, p: { xs: 1.5, md: 2 } }}>
      {loading ? <LinearProgress sx={{ mb: 1.2, height: 3, borderRadius: "3px" }} /> : null}
      {localMsg ? <Alert severity="success" sx={{ mb: 1.2, fontSize: 11.5, py: 0.2 }}>{localMsg}</Alert> : null}

      {/* Exams */}
      <SettingRow label="Exams">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: "repeat(5, minmax(0, 1fr))" }, gap: 0.4, mb: 0.4 }}>
          {EXAM_ROW_1.map(([k, lbl]) => (
            <SettingCheck key={k} label={lbl} checked={cfg.examSettings?.[k]} onChange={(v) => setGroup("examSettings")(k, v)} />
          ))}
        </Box>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: "repeat(5, minmax(0, 1fr))" }, gap: 0.4 }}>
          {EXAM_ROW_2.map(([k, lbl]) => (
            <SettingCheck key={k} label={lbl} checked={cfg.examSettings?.[k]} onChange={(v) => setGroup("examSettings")(k, v)} />
          ))}
        </Box>
      </SettingRow>

      {/* Co-Scholastic Areas */}
      <SettingRow label="Co-Scholastic Areas">
        <SettingCheck
          label="Co-Scholastic Areas"
          checked={cfg.coScholastic?.enabled}
          muted={!cfg.coScholastic?.enabled}
          onChange={(v) => setGroup("coScholastic")("enabled", v)}
        />
      </SettingRow>

      {/* Student Info */}
      <SettingRow label="Student Info">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))" }, gap: 0.4, mb: 0.6 }}>
          {STUDENT_ROW_1.map(([k, lbl]) => (
            <SettingCheck key={k} label={lbl} checked={cfg.studentInfo?.[k]} onChange={(v) => setGroup("studentInfo")(k, v)} />
          ))}
        </Box>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(4, minmax(0, 1fr))" }, gap: 0.4, alignItems: "center" }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <SettingCheck label="Height" checked={cfg.studentInfo?.height} onChange={(v) => setGroup("studentInfo")("height", v)} />
            <Box
              sx={{
                display: "inline-flex",
                borderRadius: "4px",
                overflow: "hidden",
                border: `1px solid ${C.line}`,
                bgcolor: "#f1f5f9",
              }}
            >
              {[["cm", "cm"], ["ft/in", "ft / in"]].map(([unitVal, unitLabel]) => {
                const active = heightUnit === unitVal;
                return (
                  <Box
                    key={unitVal}
                    onClick={() => setGroup("studentInfo")("heightUnit", unitVal)}
                    sx={{
                      px: 1.1,
                      py: 0.35,
                      fontSize: 11,
                      fontWeight: active ? 700 : 500,
                      cursor: "pointer",
                      bgcolor: active ? "#cbd5e1" : "#f8fafc",
                      color: active ? "#1e293b" : "#64748b",
                      borderRight: unitVal === "cm" ? `1px solid ${C.line}` : "none",
                      userSelect: "none",
                    }}
                  >
                    {unitLabel}
                  </Box>
                );
              })}
            </Box>
          </Stack>
          <SettingCheck label="Weight" checked={cfg.studentInfo?.weight} onChange={(v) => setGroup("studentInfo")("weight", v)} />
        </Box>
      </SettingRow>

      {/* Others */}
      <SettingRow label="Others">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))" }, gap: 0.4 }}>
          {OTHERS_ROW_1.map(([k, lbl]) => (
            <SettingCheck key={k} label={lbl} checked={otherVal(k)} onChange={(v) => setOtherAndMirror(k, v)} />
          ))}
        </Box>
      </SettingRow>

      {/* Others 2 */}
      <SettingRow label="Others 2">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))" }, gap: 0.4 }}>
          {OTHERS_ROW_2.map(([k, lbl]) => (
            <SettingCheck key={k} label={lbl} checked={cfg.otherSettings?.[k]} onChange={(v) => setGroup("otherSettings")(k, v)} />
          ))}
        </Box>
      </SettingRow>

      {/* Co-scholastic Grading Comment */}
      <Box sx={{ mt: 1, mb: 1.5, maxWidth: 420 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Enter Co-scholastic Grading Comment"
          value={cfg.coScholastic?.gradingComment ?? ""}
          onChange={(e) => setGroup("coScholastic")("gradingComment", e.target.value)}
          sx={{
            "& .MuiInputBase-root": { fontSize: 12, borderRadius: "6px", bgcolor: "#fff" },
            "& fieldset": { borderColor: C.line },
          }}
        />
      </Box>

      {/* MODERN DESIGN COLOURS */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: { xs: 1.5, md: 2.5 },
          border: `1px solid ${C.line}`,
          borderRadius: "6px",
          px: 1.8,
          py: 1.1,
          bgcolor: "#fcfcfd",
        }}
      >
        <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: "#64748b", letterSpacing: 0.5, textTransform: "uppercase" }}>
          MODERN DESIGN COLOURS
        </Typography>

        <ColorSwatchInput label="Header" value={d.headerColor} fallback="#1a4a7c" onChange={(v) => setD("headerColor", v)} />
        <ColorSwatchInput label="Text" value={d.textColor} fallback="#ffffff" onChange={(v) => setD("textColor", v)} />
        <ColorSwatchInput label="Subtext" value={d.subtextColor} fallback="#e0e0e0" onChange={(v) => setD("subtextColor", v)} />

        <Box
          sx={{
            ml: { md: "auto" },
            bgcolor: d.headerColor || "#1a4a7c",
            borderRadius: "5px",
            px: 2,
            py: 0.9,
            display: "inline-flex",
            alignItems: "center",
            gap: 1.2,
            boxShadow: "0 1px 4px rgba(15,23,42,.12)",
          }}
        >
          <Typography sx={{ fontSize: 12, fontWeight: 700, color: d.textColor || "#ffffff" }}>
            {d.schoolName || "School Name"}
          </Typography>
          <Typography sx={{ fontSize: 11, color: d.subtextColor || "#e0e0e0" }}>
            Address, Phone, Email
          </Typography>
        </Box>
      </Box>

      {/* Action bar + Advanced options */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} sx={{ mt: 1.5 }}>
        <Typography sx={{ fontSize: 11, color: C.muted }}>
          Scope: {scope.className || "All Classes"}{scope.section ? ` · ${scope.section}` : ""}{scope.session ? ` · ${scope.session}` : ""}
        </Typography>
        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            variant="outlined"
            onClick={reset}
            startIcon={<Undo sx={{ fontSize: 14 }} />}
            sx={{ textTransform: "none", fontSize: 11.5, color: "#e11d48", borderColor: "#fecdd3" }}
          >
            Reset
          </Button>
          <Button
            size="small"
            variant="contained"
            disableElevation
            disabled={saving || loading}
            onClick={save}
            startIcon={<Save sx={{ fontSize: 14 }} />}
            sx={{
              textTransform: "none",
              fontSize: 11.5,
              fontWeight: 600,
              background: "linear-gradient(135deg, #0d9488, #0f766e)",
              "&:hover": { filter: "brightness(1.06)" },
            }}
          >
            {saving ? "Saving…" : "Save Settings"}
          </Button>
        </Stack>
      </Stack>

      <Accordion
        elevation={0}
        disableGutters
        sx={{ mt: 1.5, border: `1px solid ${C.line}`, borderRadius: "6px !important", "&:before": { display: "none" } }}
      >
        <AccordionSummary expandIcon={<ExpandMore />} sx={{ minHeight: 38, "& .MuiAccordionSummary-content": { my: 0.6 } }}>
          <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: C.label }}>
            Advanced Settings (Formats, Weightage, Marks Conversion & School Overrides)
          </Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ pt: 0.5, pb: 1.5 }}>
          <Grid container spacing={1.5}>
            <Grid item xs={12}>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: C.muted, mb: 0.5 }}>Enabled Report Formats</Typography>
              <Stack direction="row" flexWrap="wrap" gap={0.5}>
                {FORMATS.map((f) => (
                  <SettingCheck
                    key={f.id}
                    label={f.label}
                    checked={cfg.formats?.[f.id] !== false}
                    onChange={(v) => setGroup("formats")(f.id, v)}
                  />
                ))}
              </Stack>
            </Grid>

            <Grid item xs={12}>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: C.muted, mb: 0.5 }}>Additional Signature & Student Fields</Typography>
              <Stack direction="row" flexWrap="wrap" gap={0.5}>
                <SettingCheck label="Principal Signature" checked={cfg.otherSettings?.principalSignature !== false} onChange={(v) => setGroup("otherSettings")("principalSignature", v)} />
                <SettingCheck label="Parent Signature" checked={cfg.otherSettings?.parentSignature !== false} onChange={(v) => setGroup("otherSettings")("parentSignature", v)} />
                <SettingCheck label="Student Name" checked={cfg.studentInfo?.studentName !== false} onChange={(v) => setGroup("studentInfo")("studentName", v)} />
                <SettingCheck label="Father's Name" checked={cfg.studentInfo?.fatherName !== false} onChange={(v) => setGroup("studentInfo")("fatherName", v)} />
                <SettingCheck label="Roll Number" checked={cfg.studentInfo?.rollNumber !== false} onChange={(v) => setGroup("studentInfo")("rollNumber", v)} />
                <SettingCheck label="Contact Number" checked={cfg.studentInfo?.contactNumber} onChange={(v) => setGroup("studentInfo")("contactNumber", v)} />
              </Stack>
            </Grid>

            <Grid item xs={12}>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: C.muted, mb: 0.5 }}>Weightage Configuration</Typography>
              <RowEditor
                rows={cfg.weightage || []}
                onChange={(rows) => updateCfg((p) => ({ ...p, weightage: rows }))}
                columns={[
                  { key: "label", label: "Label (e.g. Term 1)" },
                  { key: "examName", label: "Exam Name" },
                  { key: "term", label: "Term" },
                  { key: "examType", label: "Exam Type" },
                  { key: "weightage", label: "Weightage %", type: "number" },
                ]}
                addLabel="Add Weightage"
              />
            </Grid>

            <Grid item xs={12}>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: C.muted, mb: 0.5 }}>Marks Conversion</Typography>
              <SettingCheck label="Enable Converted Marks" checked={cfg.conversion?.enabled} onChange={(v) => setGroup("conversion")("enabled", v)} />
              {cfg.conversion?.enabled ? (
                <Grid container spacing={1} sx={{ mt: 0.5 }}>
                  <Grid item xs={6} sm={3}>
                    <TextField
                      select
                      fullWidth
                      size="small"
                      label="Mode"
                      SelectProps={{ native: true }}
                      value={cfg.conversion.mode || "linear"}
                      onChange={(e) => setGroup("conversion")("mode", e.target.value)}
                      sx={{ "& .MuiInputBase-root": { fontSize: 11.5 }, "& .MuiInputLabel-root": { fontSize: 11.5 } }}
                    >
                      <option value="linear">Linear (slope/intercept)</option>
                      <option value="ranges">Range mapping</option>
                    </TextField>
                  </Grid>
                  {cfg.conversion.mode === "linear" ? (
                    <>
                      <Grid item xs={6} sm={3}><TextField fullWidth size="small" type="number" label="Slope" value={cfg.conversion.slope ?? 1} onChange={(e) => setGroup("conversion")("slope", e.target.value === "" ? "" : Number(e.target.value))} sx={{ "& .MuiInputBase-root": { fontSize: 11.5 } }} /></Grid>
                      <Grid item xs={6} sm={3}><TextField fullWidth size="small" type="number" label="Intercept" value={cfg.conversion.intercept ?? 0} onChange={(e) => setGroup("conversion")("intercept", e.target.value === "" ? "" : Number(e.target.value))} sx={{ "& .MuiInputBase-root": { fontSize: 11.5 } }} /></Grid>
                      <Grid item xs={6} sm={3}><TextField fullWidth size="small" type="number" label="Cap %" value={cfg.conversion.cap ?? 100} onChange={(e) => setGroup("conversion")("cap", e.target.value === "" ? "" : Number(e.target.value))} sx={{ "& .MuiInputBase-root": { fontSize: 11.5 } }} /></Grid>
                    </>
                  ) : (
                    <Grid item xs={12}>
                      <RowEditor
                        rows={cfg.conversion.rules || []}
                        onChange={(rows) => setGroup("conversion")("rules", rows)}
                        columns={[
                          { key: "fromMin", label: "From Min %", type: "number" },
                          { key: "fromMax", label: "From Max %", type: "number" },
                          { key: "toMin", label: "To Min %", type: "number" },
                          { key: "toMax", label: "To Max %", type: "number" },
                        ]}
                        addLabel="Add Rule"
                      />
                    </Grid>
                  )}
                </Grid>
              ) : null}
            </Grid>

            <Grid item xs={12}>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: C.muted, mb: 0.5 }}>School Info & Remarks Overrides</Typography>
              <Grid container spacing={1}>
                <TextRow label="School Name (override)" value={d.schoolName} onChange={(v) => setD("schoolName", v)} />
                <TextRow label="School Address (override)" value={d.address} onChange={(v) => setD("address", v)} />
                <TextRow label="School Phone (override)" value={d.phone} onChange={(v) => setD("phone", v)} />
                <TextRow label="School Email (override)" value={d.email} onChange={(v) => setD("email", v)} />
                <TextRow label="School Logo URL" value={d.logo} onChange={(v) => setD("logo", v)} />
                <TextRow label="Board Logo URL" value={d.boardLogo} onChange={(v) => setD("boardLogo", v)} />
                <TextRow label="General Remarks (fallback)" value={cfg.remarks} onChange={(v) => updateCfg((p) => ({ ...p, remarks: v }))} multiline />
                <Grid item xs={12} sm={6}>
                  <ColorSwatchInput label="CBSE Section Bar Colour" value={d.accentColor} fallback="#14b895" onChange={(v) => setD("accentColor", v)} />
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>
      {embedded ? null : null}
    </Box>
  );
}

ReportCardSettingsForm.propTypes = {
  scope: PropTypes.object,
  value: PropTypes.object,
  onChange: PropTypes.func,
  onSaved: PropTypes.func,
  embedded: PropTypes.bool,
  skipInitialFetch: PropTypes.bool,
};
