import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  FormControlLabel,
  IconButton,
  MenuItem,
  Popover,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add,
  AutoFixHigh,
  CalendarMonth,
  Close,
  DeleteOutline,
  Save,
  TableChart,
} from "@mui/icons-material";

const PALETTE = [
  "#4f46e5",
  "#0d9488",
  "#ea580c",
  "#db2777",
  "#7c3aed",
  "#0284c7",
  "#16a34a",
  "#d97706",
];
const RADIUS = "6px";
const tint = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

const MONTH_NAMES = [
  "JANUARY",
  "FEBRUARY",
  "MARCH",
  "APRIL",
  "MAY",
  "JUNE",
  "JULY",
  "AUGUST",
  "SEPTEMBER",
  "OCTOBER",
  "NOVEMBER",
  "DECEMBER",
];

const DEFAULT_MONTHS = [
  { name: "APRIL", month: 4, yearOffset: 0 },
  { name: "MAY", month: 5, yearOffset: 0 },
  { name: "JUNE", month: 6, yearOffset: 0 },
  { name: "JULY", month: 7, yearOffset: 0 },
  { name: "AUGUST", month: 8, yearOffset: 0 },
  { name: "SEPTEMBER", month: 9, yearOffset: 0 },
  { name: "OCTOBER", month: 10, yearOffset: 0 },
  { name: "NOVEMBER", month: 11, yearOffset: 0 },
  { name: "DECEMBER", month: 12, yearOffset: 0 },
  { name: "JANUARY", month: 1, yearOffset: 1 },
  { name: "FEBRUARY", month: 2, yearOffset: 1 },
  { name: "MARCH", month: 3, yearOffset: 1 },
];

const parseStartYear = (session) => {
  const m = String(session || "").match(/(\d{4})/);
  return m ? parseInt(m[1], 10) : new Date().getFullYear();
};

const pad2 = (n) => String(n).padStart(2, "0");

const buildSessionMonths = (session, sessionObj = null, dayOfMonth = 10) => {
  if (sessionObj?.startDate && sessionObj?.endDate) {
    const start = new Date(`${sessionObj.startDate}T00:00:00.000Z`);
    const end = new Date(`${sessionObj.endDate}T00:00:00.000Z`);
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end >= start) {
      const result = [];
      const seen = new Set();
      const cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1));
      const limit = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 1));
      let order = 1;
      while (cursor <= limit && result.length < 18) {
        const y = cursor.getUTCFullYear();
        const mIdx = cursor.getUTCMonth();
        const base = MONTH_NAMES[mIdx];
        const name = seen.has(base) ? `${base} ${y}` : base;
        seen.add(name);
        const maxDay = new Date(Date.UTC(y, mIdx + 1, 0)).getUTCDate();
        const day = Math.min(dayOfMonth, maxDay);
        result.push({
          key: name.toUpperCase(),
          name,
          termId: null,
          dueDate: `${y}-${pad2(mIdx + 1)}-${pad2(day)}`,
          order: order++,
        });
        cursor.setUTCMonth(cursor.getUTCMonth() + 1);
      }
      if (result.length) return result;
    }
  }
  const startYear = parseStartYear(session);
  return DEFAULT_MONTHS.map((m, idx) => ({
    key: m.name,
    name: m.name,
    termId: null,
    dueDate: `${startYear + m.yearOffset}-${pad2(m.month)}-${pad2(dayOfMonth)}`,
    order: idx + 1,
  }));
};

const normalizeKey = (val) => String(val || "").trim().toUpperCase();
const fmtNum = (val) => (Number(val) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

export default function FeeScheduleEditorDialog({
  open,
  onClose,
  schedule,
  session,
  sessionObj,
  classId,
  className,
  feeTypeOptions,
  saving,
  onSave,
}) {
  const [tab, setTab] = useState(0);
  const [terms, setTerms] = useState([]);
  const [rows, setRows] = useState([]);
  const [syncTermDueDates, setSyncTermDueDates] = useState(true);
  const [formError, setFormError] = useState("");
  const [newTermName, setNewTermName] = useState("");
  const [newTermDueDate, setNewTermDueDate] = useState("");

  // Quick-fill popover state
  const [quickFillAnchor, setQuickFillAnchor] = useState(null);
  const [quickFillRowIdx, setQuickFillRowIdx] = useState(null);
  const [quickAmount, setQuickAmount] = useState("");
  const [quickPattern, setQuickPattern] = useState("Monthly");

  useEffect(() => {
    if (!open) return;
    setTab(0);
    setFormError("");
    setSyncTermDueDates(true);
    const initialTerms =
      schedule?.terms?.length > 0
        ? schedule.terms.map((t, idx) => ({
            key: normalizeKey(t.key || t.name),
            name: String(t.name || t.key || "").toUpperCase(),
            termId: t.termId || null,
            dueDate: t.dueDate || "",
            order: t.order || idx + 1,
          }))
        : buildSessionMonths(session, sessionObj);

    setTerms(initialTerms);

    if (schedule?.rows?.length > 0) {
      setRows(
        schedule.rows.map((r, idx) => {
          const cells = {};
          initialTerms.forEach((t) => {
            const v = r.cells?.[t.key];
            cells[t.key] = v ? String(v) : "";
          });
          return {
            _uid: `row-${idx}-${r.scheduleId || idx}`,
            scheduleId: r.scheduleId || null,
            feeType: r.feeType || "",
            feeGroup: r.feeGroup || "",
            frequency: r.frequency || "Monthly",
            cells,
          };
        })
      );
    } else {
      const emptyCells = {};
      initialTerms.forEach((t) => {
        emptyCells[t.key] = "";
      });
      setRows([
        {
          _uid: "row-init-0",
          scheduleId: null,
          feeType: "",
          feeGroup: "",
          frequency: "Monthly",
          cells: emptyCells,
        },
      ]);
    }
  }, [open, schedule, session, sessionObj]);

  const feeTypeChoices = useMemo(() => {
    const base = (feeTypeOptions || []).map((opt) =>
      String(opt.name || opt.value || opt.label || "").trim().toUpperCase()
    );
    return [...new Set(base.filter(Boolean))];
  }, [feeTypeOptions]);

  const usedFeeTypes = useMemo(
    () => new Set(rows.map((r) => normalizeKey(r.feeType)).filter(Boolean)),
    [rows]
  );

  const { rowTotals, termTotals, grandTotal } = useMemo(() => {
    const tTotals = {};
    terms.forEach((t) => {
      tTotals[t.key] = 0;
    });
    let gTotal = 0;
    const rTotals = rows.map((row) => {
      let sum = 0;
      terms.forEach((t) => {
        const val = Number(row.cells?.[t.key]) || 0;
        sum += val;
        tTotals[t.key] += val;
      });
      gTotal += sum;
      return sum;
    });
    return { rowTotals: rTotals, termTotals: tTotals, grandTotal: gTotal };
  }, [rows, terms]);

  const addRow = () => {
    const emptyCells = {};
    terms.forEach((t) => {
      emptyCells[t.key] = "";
    });
    setRows((prev) => [
      ...prev,
      {
        _uid: `row-${Date.now()}-${prev.length}`,
        scheduleId: null,
        feeType: "",
        feeGroup: "",
        frequency: "Monthly",
        cells: emptyCells,
      },
    ]);
  };

  const removeRow = (idx) => {
    setRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateRowField = (idx, field, val) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: val } : r)));
  };

  const updateCell = (rowIdx, termKey, rawVal) => {
    if (rawVal !== "" && !/^\d*\.?\d*$/.test(rawVal)) return;
    setRows((prev) =>
      prev.map((r, i) =>
        i === rowIdx ? { ...r, cells: { ...r.cells, [termKey]: rawVal } } : r
      )
    );
  };

  const openQuickFill = (event, rowIdx) => {
    setQuickFillAnchor(event.currentTarget);
    setQuickFillRowIdx(rowIdx);
    setQuickAmount("");
    setQuickPattern("Monthly");
  };

  const applyQuickFill = () => {
    if (quickFillRowIdx === null) return;
    const numeric = quickAmount === "" ? 0 : Number(quickAmount);
    if (!Number.isFinite(numeric) || numeric < 0) return;

    setRows((prev) =>
      prev.map((row, idx) => {
        if (idx !== quickFillRowIdx) return row;
        const nextCells = {};
        terms.forEach((t, tIdx) => {
          if (quickPattern === "Clear") {
            nextCells[t.key] = "";
          } else if (quickPattern === "Monthly") {
            nextCells[t.key] = numeric ? String(numeric) : "";
          } else if (quickPattern === "Quarterly") {
            const step = Math.max(1, Math.floor(terms.length / 4));
            nextCells[t.key] = tIdx % step === 0 && tIdx < step * 4 && numeric ? String(numeric) : "";
          } else if (quickPattern === "Half-Yearly") {
            const mid = Math.floor(terms.length / 2);
            nextCells[t.key] = (tIdx === 0 || tIdx === mid) && numeric ? String(numeric) : "";
          } else if (quickPattern === "One-Time") {
            nextCells[t.key] = tIdx === 0 && numeric ? String(numeric) : "";
          }
        });
        return {
          ...row,
          frequency: quickPattern === "Clear" ? row.frequency : quickPattern,
          cells: nextCells,
        };
      })
    );
    setQuickFillAnchor(null);
  };

  const handleTermDueDateChange = (idx, dueDate) => {
    setTerms((prev) => prev.map((t, i) => (i === idx ? { ...t, dueDate } : t)));
  };

  const handleTermRename = (idx, nextName) => {
    const upper = String(nextName || "").toUpperCase();
    const oldKey = terms[idx]?.key;
    const nextKey = normalizeKey(upper);
    setTerms((prev) => prev.map((t, i) => (i === idx ? { ...t, name: upper, key: nextKey || oldKey } : t)));
    if (oldKey && nextKey && oldKey !== nextKey) {
      setRows((prev) =>
        prev.map((r) => {
          const nextCells = { ...r.cells };
          nextCells[nextKey] = nextCells[oldKey] ?? "";
          delete nextCells[oldKey];
          return { ...r, cells: nextCells };
        })
      );
    }
  };

  const handleAddTerm = () => {
    const name = normalizeKey(newTermName);
    if (!name) return;
    if (terms.some((t) => t.key === name)) {
      setFormError(`Term "${name}" already exists`);
      return;
    }
    setFormError("");
    const nextTerm = {
      key: name,
      name,
      termId: null,
      dueDate: newTermDueDate,
      order: terms.length + 1,
    };
    setTerms((prev) => [...prev, nextTerm]);
    setRows((prev) => prev.map((r) => ({ ...r, cells: { ...r.cells, [name]: "" } })));
    setNewTermName("");
    setNewTermDueDate("");
  };

  const handleRemoveTerm = (idx) => {
    if (terms.length <= 1) {
      setFormError("At least one fee term is required");
      return;
    }
    const removedKey = terms[idx].key;
    setTerms((prev) => prev.filter((_, i) => i !== idx).map((t, i) => ({ ...t, order: i + 1 })));
    setRows((prev) =>
      prev.map((r) => {
        const nextCells = { ...r.cells };
        delete nextCells[removedKey];
        return { ...r, cells: nextCells };
      })
    );
  };

  const handleLoadSessionMonths = (dayOfMonth = 10) => {
    const std = buildSessionMonths(session, sessionObj, dayOfMonth);
    setTerms(std);
    setRows((prev) =>
      prev.map((r) => {
        const nextCells = {};
        std.forEach((t) => {
          nextCells[t.key] = r.cells?.[t.key] ?? "";
        });
        return { ...r, cells: nextCells };
      })
    );
  };

  const handleSetAllDueDay = (day) => {
    setTerms((prev) =>
      prev.map((t) => {
        if (!t.dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(t.dueDate)) return t;
        const [y, m] = t.dueDate.split("-").map(Number);
        const maxDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
        const clamped = Math.min(day, maxDay);
        return { ...t, dueDate: `${y}-${pad2(m)}-${pad2(clamped)}` };
      })
    );
  };

  const handleSubmit = async () => {
    setFormError("");
    if (!terms.length) {
      setFormError("Please configure at least one fee term.");
      return;
    }

    const nonEmptyRows = rows.filter(
      (r) =>
        normalizeKey(r.feeType) ||
        terms.some((t) => Number(r.cells?.[t.key]) > 0)
    );

    const seen = new Set();
    const payloadRows = [];
    for (const row of nonEmptyRows) {
      const feeType = normalizeKey(row.feeType);
      if (!feeType) {
        setFormError("Every row with amounts must have a Fee Type selected.");
        return;
      }
      if (seen.has(feeType)) {
        setFormError(`Duplicate Fee Type "${feeType}". Please remove or merge duplicates.`);
        return;
      }
      seen.add(feeType);

      const numericCells = {};
      for (const t of terms) {
        const num = row.cells?.[t.key] === "" || row.cells?.[t.key] === undefined ? 0 : Number(row.cells[t.key]);
        if (!Number.isFinite(num) || num < 0) {
          setFormError(`Invalid amount in ${feeType} (${t.name}).`);
          return;
        }
        numericCells[t.key] = num;
      }

      payloadRows.push({
        scheduleId: row.scheduleId || undefined,
        feeType,
        feeGroup: row.feeGroup || "",
        frequency: row.frequency || "Monthly",
        cells: numericCells,
      });
    }

    const payload = {
      session,
      classId,
      terms: terms.map((t, idx) => ({
        name: t.name,
        termId: t.termId || null,
        dueDate: t.dueDate || "",
        order: idx + 1,
      })),
      rows: payloadRows,
      syncTermDueDates,
    };

    const ok = await onSave(payload);
    if (ok) onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      fullWidth
      maxWidth="xl"
      PaperProps={{
        sx: {
          borderRadius: RADIUS,
          overflow: "hidden",
          boxShadow: "0 24px 60px rgba(15, 23, 42, 0.28)",
        },
      }}
    >
      {/* Multi-color Gradient Header */}
      <Box
        sx={{
          px: 2.25,
          py: 1.3,
          color: "#fff",
          backgroundImage: "linear-gradient(110deg, #4f46e5, #7c3aed 48%, #db2777)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
        }}
      >
        <Box>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography sx={{ fontSize: 13.5, fontWeight: 800, letterSpacing: 0.3 }}>
              CONFIGURE FEE SCHEDULE
            </Typography>
            <Chip
              size="small"
              label={`${className || "Class"} · ${session || ""}`}
              sx={{
                height: 20,
                fontSize: 10.5,
                fontWeight: 700,
                bgcolor: "rgba(255,255,255,0.2)",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.35)",
              }}
            />
          </Stack>
          <Typography sx={{ fontSize: 11, color: "rgba(255,255,255,0.85)", mt: 0.2 }}>
            Add fee heads and fill term amounts, or click the magic wand icon for 1-click Monthly / Quarterly / One-Time fill.
          </Typography>
        </Box>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Box sx={{ textAlign: "right", display: { xs: "none", sm: "block" } }}>
            <Typography sx={{ fontSize: 9.5, fontWeight: 700, color: "rgba(255,255,255,0.8)", textTransform: "uppercase" }}>
              Annual Total
            </Typography>
            <Typography sx={{ fontSize: 15, fontWeight: 800, color: "#fff", lineHeight: 1.1 }}>
              ₹{fmtNum(grandTotal)}
            </Typography>
          </Box>
          <IconButton size="small" onClick={onClose} disabled={saving} sx={{ color: "#fff" }}>
            <Close fontSize="small" />
          </IconButton>
        </Stack>
      </Box>

      {/* Tabs */}
      <Box sx={{ px: 2.25, bgcolor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{
            minHeight: 36,
            "& .MuiTab-root": {
              minHeight: 36,
              py: 0.5,
              textTransform: "none",
              fontSize: 11.5,
              fontWeight: 700,
              color: "#64748b",
            },
            "& .Mui-selected": { color: "#4f46e5 !important" },
            "& .MuiTabs-indicator": {
              height: 2.5,
              backgroundImage: "linear-gradient(90deg, #4f46e5, #db2777)",
            },
          }}
        >
          <Tab icon={<TableChart sx={{ fontSize: 15 }} />} iconPosition="start" label={`Fee Matrix (${rows.length})`} />
          <Tab
            icon={<CalendarMonth sx={{ fontSize: 15 }} />}
            iconPosition="start"
            label={`Terms & Due Dates (${terms.length})`}
          />
        </Tabs>
      </Box>

      <DialogContent sx={{ p: 2, bgcolor: "#fff" }}>
        {formError ? (
          <Alert severity="error" sx={{ mb: 1.5, py: 0.25, fontSize: 11.5, borderRadius: RADIUS }}>
            {formError}
          </Alert>
        ) : null}

        {tab === 0 ? (
          <Box>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ sm: "center" }}
              spacing={1}
              sx={{ mb: 1.25 }}
            >
              <Typography sx={{ fontSize: 11, color: "#64748b" }}>
                Enter amounts directly or click <strong style={{ color: "#7c3aed" }}>Quick Fill</strong> next to any Fee Type.
              </Typography>
              <Button
                size="small"
                startIcon={<Add sx={{ fontSize: 15 }} />}
                onClick={addRow}
                sx={{
                  height: 30,
                  px: 1.4,
                  textTransform: "none",
                  fontSize: 11.5,
                  fontWeight: 700,
                  borderRadius: RADIUS,
                  color: "#4f46e5",
                  border: "1px solid #c7d2fe",
                  bgcolor: "#eef2ff",
                  "&:hover": { bgcolor: "#e0e7ff", borderColor: "#4f46e5" },
                }}
              >
                Add Fee Head
              </Button>
            </Stack>

            <TableContainer
              sx={{
                border: "1px solid #dbe2ec",
                borderRadius: RADIUS,
                maxHeight: 410,
                overflow: "auto",
              }}
            >
              <Table size="small" stickyHeader sx={{ minWidth: Math.max(740, 260 + terms.length * 88) }}>
                <TableHead>
                  <TableRow>
                    <TableCell
                      sx={{
                        position: "sticky",
                        left: 0,
                        zIndex: 4,
                        minWidth: 220,
                        bgcolor: "#eef2ff",
                        fontWeight: 800,
                        fontSize: 11,
                        color: "#312e81",
                        py: 0.9,
                        borderRight: "1px solid #e0e7ff",
                        textTransform: "uppercase",
                      }}
                    >
                      Fee Type
                    </TableCell>
                    {terms.map((term, tIdx) => (
                      <TableCell
                        key={term.key}
                        align="right"
                        sx={{
                          minWidth: 84,
                          bgcolor: "#f8fafc",
                          fontWeight: 800,
                          fontSize: 10.5,
                          color: tIdx % 2 === 0 ? "#334155" : "#0f766e",
                          whiteSpace: "nowrap",
                          py: 0.75,
                          px: 0.85,
                        }}
                      >
                        <Box>{term.name}</Box>
                        {term.dueDate ? (
                          <Typography sx={{ fontSize: 9, color: "#94a3b8", fontWeight: 500 }}>
                            {term.dueDate}
                          </Typography>
                        ) : null}
                      </TableCell>
                    ))}
                    <TableCell
                      align="right"
                      sx={{
                        position: "sticky",
                        right: 38,
                        zIndex: 4,
                        minWidth: 86,
                        bgcolor: "#fff7ed",
                        fontWeight: 800,
                        fontSize: 11,
                        color: "#9a3412",
                        py: 0.9,
                        borderLeft: "1px solid #fed7aa",
                        textTransform: "uppercase",
                      }}
                    >
                      Total
                    </TableCell>
                    <TableCell
                      align="center"
                      sx={{
                        position: "sticky",
                        right: 0,
                        zIndex: 4,
                        width: 38,
                        bgcolor: "#f8fafc",
                        px: 0.4,
                      }}
                    />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={terms.length + 3} align="center" sx={{ py: 4, color: "#64748b", fontSize: 11.5 }}>
                        No fee heads yet. Click &ldquo;Add Fee Head&rdquo; to add your first row.
                      </TableCell>
                    </TableRow>
                  ) : (
                    rows.map((row, rowIdx) => {
                      const accent = PALETTE[rowIdx % PALETTE.length];
                      return (
                        <TableRow key={row._uid} hover>
                          <TableCell
                            sx={{
                              position: "sticky",
                              left: 0,
                              zIndex: 2,
                              bgcolor: "#fff",
                              borderRight: "1px solid #e2e8f0",
                              boxShadow: `inset 3px 0 0 ${accent}`,
                              py: 0.65,
                              px: 1,
                            }}
                          >
                            <Stack direction="row" alignItems="center" spacing={0.5}>
                              <Autocomplete
                                freeSolo
                                size="small"
                                fullWidth
                                options={feeTypeChoices.filter(
                                  (opt) => opt === normalizeKey(row.feeType) || !usedFeeTypes.has(opt)
                                )}
                                value={row.feeType}
                                onChange={(_, val) => updateRowField(rowIdx, "feeType", String(val || "").toUpperCase())}
                                onInputChange={(_, val, reason) => {
                                  if (reason === "input") updateRowField(rowIdx, "feeType", String(val || "").toUpperCase());
                                }}
                                ListboxProps={{ sx: { "& .MuiAutocomplete-option": { fontSize: 11.5, minHeight: 28 } } }}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    placeholder="Select or type fee head"
                                    sx={{
                                      "& .MuiInputBase-root": { fontSize: 11.5, borderRadius: "4px", bgcolor: "#fff" },
                                      "& .MuiInputBase-input": { py: "4px !important" },
                                    }}
                                  />
                                )}
                              />
                              <Tooltip title="Quick Fill amounts across terms" arrow>
                                <IconButton
                                  size="small"
                                  onClick={(e) => openQuickFill(e, rowIdx)}
                                  sx={{
                                    color: accent,
                                    bgcolor: tint(accent, 11),
                                    borderRadius: "4px",
                                    p: 0.5,
                                    "&:hover": { bgcolor: tint(accent, 22) },
                                  }}
                                >
                                  <AutoFixHigh sx={{ fontSize: 15 }} />
                                </IconButton>
                              </Tooltip>
                            </Stack>
                          </TableCell>

                          {terms.map((term) => (
                            <TableCell key={term.key} align="right" sx={{ px: 0.6, py: 0.65 }}>
                              <TextField
                                size="small"
                                placeholder="0"
                                value={row.cells?.[term.key] ?? ""}
                                onChange={(e) => updateCell(rowIdx, term.key, e.target.value)}
                                inputProps={{
                                  inputMode: "decimal",
                                  style: {
                                    textAlign: "right",
                                    fontSize: 11.5,
                                    padding: "4px 6px",
                                    fontVariantNumeric: "tabular-nums",
                                  },
                                }}
                                sx={{
                                  width: 74,
                                  "& .MuiOutlinedInput-root": {
                                    borderRadius: "4px",
                                    bgcolor: Number(row.cells?.[term.key]) > 0 ? tint(accent, 4) : "#fafbfd",
                                  },
                                }}
                              />
                            </TableCell>
                          ))}

                          <TableCell
                            align="right"
                            sx={{
                              position: "sticky",
                              right: 38,
                              zIndex: 2,
                              bgcolor: "#fff",
                              borderLeft: "1px solid #e2e8f0",
                              fontWeight: 800,
                              fontSize: 11.5,
                              color: accent,
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            {fmtNum(rowTotals[rowIdx] || 0)}
                          </TableCell>

                          <TableCell
                            align="center"
                            sx={{ position: "sticky", right: 0, zIndex: 2, bgcolor: "#fff", px: 0.4 }}
                          >
                            <Tooltip title="Remove fee head" arrow>
                              <IconButton
                                size="small"
                                onClick={() => removeRow(rowIdx)}
                                sx={{ color: "#dc2626", p: 0.4, "&:hover": { bgcolor: "#fee2e2" } }}
                              >
                                <DeleteOutline sx={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}

                  {/* Live Footer Term Total Row */}
                  <TableRow sx={{ bgcolor: "#f8fafc" }}>
                    <TableCell
                      sx={{
                        position: "sticky",
                        left: 0,
                        zIndex: 2,
                        bgcolor: "#f1f5f9",
                        borderRight: "1px solid #dbe2ec",
                        borderTop: "2px solid #cbd5e1",
                        fontWeight: 800,
                        fontSize: 11.5,
                        color: "#0f172a",
                        py: 0.9,
                      }}
                    >
                      Term Total
                    </TableCell>
                    {terms.map((term) => (
                      <TableCell
                        key={term.key}
                        align="right"
                        sx={{
                          borderTop: "2px solid #cbd5e1",
                          fontWeight: 800,
                          fontSize: 11.5,
                          color: "#1e293b",
                          fontVariantNumeric: "tabular-nums",
                          px: 0.85,
                          py: 0.9,
                        }}
                      >
                        {fmtNum(termTotals[term.key] || 0)}
                      </TableCell>
                    ))}
                    <TableCell
                      align="right"
                      sx={{
                        position: "sticky",
                        right: 38,
                        zIndex: 2,
                        bgcolor: "#e0f2fe",
                        borderLeft: "1px solid #bae6fd",
                        borderTop: "2px solid #7dd3fc",
                        fontWeight: 800,
                        fontSize: 12,
                        color: "#0284c7",
                        fontVariantNumeric: "tabular-nums",
                        py: 0.9,
                      }}
                    >
                      {fmtNum(grandTotal)}
                    </TableCell>
                    <TableCell
                      sx={{
                        position: "sticky",
                        right: 0,
                        zIndex: 2,
                        bgcolor: "#f8fafc",
                        borderTop: "2px solid #cbd5e1",
                      }}
                    />
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        ) : (
          <Box>
            <Stack
              direction={{ xs: "column", md: "row" }}
              justifyContent="space-between"
              alignItems={{ md: "center" }}
              spacing={1}
              sx={{ mb: 1.5 }}
            >
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={syncTermDueDates}
                    onChange={(e) => setSyncTermDueDates(e.target.checked)}
                    sx={{ "&.Mui-checked": { color: "#4f46e5" } }}
                  />
                }
                label={
                  <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#334155" }}>
                    Sync term names &amp; due dates with session Fee Terms ({session})
                  </Typography>
                }
              />
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap alignItems="center">
                <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: "#64748b" }}>Set all due day:</Typography>
                {[5, 10, 15].map((day) => (
                  <Chip
                    key={day}
                    size="small"
                    clickable
                    label={`${day}th`}
                    onClick={() => handleSetAllDueDay(day)}
                    sx={{
                      height: 22,
                      fontSize: 10.5,
                      fontWeight: 700,
                      bgcolor: "#f0fdfa",
                      color: "#0f766e",
                      border: "1px solid #99f6e4",
                      "&:hover": { bgcolor: "#ccfbf1" },
                    }}
                  />
                ))}
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => handleLoadSessionMonths(10)}
                  sx={{
                    height: 26,
                    textTransform: "none",
                    fontSize: 11,
                    fontWeight: 700,
                    borderRadius: "4px",
                    color: "#4f46e5",
                    borderColor: "#c7d2fe",
                    bgcolor: "#eef2ff",
                  }}
                >
                  Load Session Months
                </Button>
              </Stack>
            </Stack>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)", lg: "repeat(4, 1fr)" },
                gap: 1,
                mb: 1.5,
              }}
            >
              {terms.map((term, idx) => {
                const accent = PALETTE[idx % PALETTE.length];
                return (
                  <Box
                    key={`${term.key}-${idx}`}
                    sx={{
                      p: 1,
                      border: `1px solid ${tint(accent, 25)}`,
                      borderLeft: `3px solid ${accent}`,
                      borderRadius: RADIUS,
                      bgcolor: tint(accent, 3),
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.65 }}>
                      <Typography sx={{ fontSize: 10, fontWeight: 800, color: accent }}>
                        TERM #{idx + 1}
                      </Typography>
                      <IconButton size="small" onClick={() => handleRemoveTerm(idx)} sx={{ p: 0.2, color: "#dc2626" }}>
                        <DeleteOutline sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Stack>
                    <Stack spacing={0.85}>
                      <TextField
                        size="small"
                        label="Term Name"
                        value={term.name}
                        onChange={(e) => handleTermRename(idx, e.target.value)}
                        sx={{ "& .MuiInputBase-root": { fontSize: 11.5, bgcolor: "#fff" }, "& .MuiInputLabel-root": { fontSize: 11 } }}
                      />
                      <TextField
                        size="small"
                        type="date"
                        label="Due Date"
                        value={term.dueDate || ""}
                        onChange={(e) => handleTermDueDateChange(idx, e.target.value)}
                        InputLabelProps={{ shrink: true }}
                        sx={{ "& .MuiInputBase-root": { fontSize: 11.5, bgcolor: "#fff" }, "& .MuiInputLabel-root": { fontSize: 11 } }}
                      />
                    </Stack>
                  </Box>
                );
              })}
            </Box>

            <Divider sx={{ my: 1.25 }} />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ sm: "center" }}>
              <TextField
                size="small"
                label="New Term Name"
                placeholder="e.g. EXAM FEE TERM"
                value={newTermName}
                onChange={(e) => setNewTermName(e.target.value)}
                sx={{ minWidth: 195, "& .MuiInputBase-root": { fontSize: 11.5 }, "& .MuiInputLabel-root": { fontSize: 11 } }}
              />
              <TextField
                size="small"
                type="date"
                label="Due Date"
                value={newTermDueDate}
                onChange={(e) => setNewTermDueDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ minWidth: 160, "& .MuiInputBase-root": { fontSize: 11.5 }, "& .MuiInputLabel-root": { fontSize: 11 } }}
              />
              <Button
                size="small"
                startIcon={<Add sx={{ fontSize: 15 }} />}
                onClick={handleAddTerm}
                sx={{
                  height: 32,
                  textTransform: "none",
                  fontSize: 11.5,
                  fontWeight: 700,
                  borderRadius: RADIUS,
                  color: "#0d9488",
                  border: "1px solid #99f6e4",
                  bgcolor: "#f0fdfa",
                }}
              >
                Add Term
              </Button>
            </Stack>
          </Box>
        )}
      </DialogContent>

      <DialogActions
        sx={{
          px: 2.25,
          py: 1.25,
          bgcolor: "#f8fafc",
          borderTop: "1px solid #e2e8f0",
          justifyContent: "space-between",
        }}
      >
        <Typography sx={{ fontSize: 11, color: "#64748b" }}>
          Saves directly to server for <strong>{className}</strong> ({session}).
        </Typography>
        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            onClick={onClose}
            disabled={saving}
            sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 600, color: "#475569" }}
          >
            Cancel
          </Button>
          <Button
            size="small"
            variant="contained"
            disabled={saving}
            onClick={handleSubmit}
            startIcon={saving ? <CircularProgress size={13} color="inherit" /> : <Save sx={{ fontSize: 15 }} />}
            sx={{
              height: 32,
              textTransform: "none",
              fontSize: 11.5,
              fontWeight: 700,
              px: 2,
              borderRadius: RADIUS,
              backgroundImage: "linear-gradient(135deg, #4f46e5, #db2777)",
              boxShadow: "none",
              "&:hover": { boxShadow: "0 6px 14px rgba(79,70,229,0.3)" },
            }}
          >
            {saving ? "Saving..." : "Save Schedule"}
          </Button>
        </Stack>
      </DialogActions>

      {/* Quick Fill Popover */}
      <Popover
        open={Boolean(quickFillAnchor)}
        anchorEl={quickFillAnchor}
        onClose={() => setQuickFillAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        PaperProps={{ sx: { p: 1.5, width: 240, borderRadius: RADIUS, boxShadow: "0 12px 30px rgba(15,23,42,.18)" } }}
      >
        <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: "#4f46e5", mb: 1 }}>
          Quick Fill Row
        </Typography>
        <Stack spacing={1}>
          <TextField
            select
            size="small"
            label="Pattern"
            value={quickPattern}
            onChange={(e) => setQuickPattern(e.target.value)}
            sx={{ "& .MuiInputBase-root": { fontSize: 11.5 }, "& .MuiInputLabel-root": { fontSize: 11 } }}
          >
            <MenuItem value="Monthly" sx={{ fontSize: 11.5 }}>Monthly (Every Term)</MenuItem>
            <MenuItem value="Quarterly" sx={{ fontSize: 11.5 }}>Quarterly (4 Terms)</MenuItem>
            <MenuItem value="Half-Yearly" sx={{ fontSize: 11.5 }}>Half-Yearly (2 Terms)</MenuItem>
            <MenuItem value="One-Time" sx={{ fontSize: 11.5 }}>One-Time (First Term Only)</MenuItem>
            <MenuItem value="Clear" sx={{ fontSize: 11.5, color: "#dc2626" }}>Clear All Amounts</MenuItem>
          </TextField>
          {quickPattern !== "Clear" ? (
            <TextField
              size="small"
              label="Amount (₹)"
              type="number"
              autoFocus
              inputProps={{ min: 0 }}
              value={quickAmount}
              onChange={(e) => setQuickAmount(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") applyQuickFill();
              }}
              sx={{ "& .MuiInputBase-root": { fontSize: 11.5 }, "& .MuiInputLabel-root": { fontSize: 11 } }}
            />
          ) : null}
          <Button
            size="small"
            variant="contained"
            onClick={applyQuickFill}
            sx={{
              height: 30,
              textTransform: "none",
              fontSize: 11.5,
              fontWeight: 700,
              borderRadius: "4px",
              backgroundImage: "linear-gradient(135deg, #4f46e5, #7c3aed)",
              boxShadow: "none",
            }}
          >
            Apply to Row
          </Button>
        </Stack>
      </Popover>
    </Dialog>
  );
}

FeeScheduleEditorDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  schedule: PropTypes.object,
  session: PropTypes.string,
  sessionObj: PropTypes.object,
  classId: PropTypes.string,
  className: PropTypes.string,
  feeTypeOptions: PropTypes.array,
  saving: PropTypes.bool,
  onSave: PropTypes.func.isRequired,
};
