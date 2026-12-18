import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  FormControl,
  Grid,
  IconButton,
  ListItemText,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add,
  ArrowBack,
  Calculate,
  Remove,
  Save,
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

const fieldSx = (accent = "#4f46e5") => ({
  "& .MuiInputBase-root": { fontSize: 12, borderRadius: RADIUS, bgcolor: "#fff" },
  "& .MuiInputBase-input": { py: "7px", px: 1.25, fontSize: 12 },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#dbe2ec" },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: tint(accent, 65) },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: accent, borderWidth: "1.5px" },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: `0 0 0 3px ${tint(accent, 14)}` },
});

const selectSx = (accent = "#4f46e5") => ({
  minHeight: 34,
  fontSize: 12,
  borderRadius: RADIUS,
  bgcolor: "#fff",
  color: "#1e293b",
  "& .MuiSelect-select": { py: "6px", px: 1.25 },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#dbe2ec" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: tint(accent, 65) },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: accent, borderWidth: "1.5px" },
  "&.Mui-focused": { boxShadow: `0 0 0 3px ${tint(accent, 14)}` },
});

const menuProps = {
  PaperProps: {
    sx: {
      mt: 0.5,
      borderRadius: RADIUS,
      border: "1px solid #e2e8f0",
      boxShadow: "0 10px 28px rgba(15, 23, 42, 0.14)",
      maxHeight: 280,
    },
  },
};

export default function FeeGroupFormView({
  mode, // "single" | "multi" | "edit"
  session,
  editingGroup,
  classes,
  feeTerms,
  feeTypes,
  saving,
  onBack,
  onSubmitSingle,
  onSubmitMulti,
}) {
  const isMulti = mode === "multi";
  const isEdit = mode === "edit";

  const [name, setName] = useState("");
  const [classId, setClassId] = useState("");
  const [classIds, setClassIds] = useState([]);
  const [feeTerm, setFeeTerm] = useState("");
  const [selectedTerms, setSelectedTerms] = useState([]);
  const [rows, setRows] = useState([{ feeType: "", amount: "" }]);
  const [formError, setFormError] = useState("");
  const [calcHighlight, setCalcHighlight] = useState(false);

  useEffect(() => {
    setFormError("");
    if (isEdit && editingGroup) {
      setName(editingGroup.name || "");
      setClassId(String(editingGroup.classId || ""));
      setFeeTerm(editingGroup.feeTerm || "");
      setRows(
        editingGroup.items?.length
          ? editingGroup.items.map((i) => ({ feeType: i.feeType, amount: String(i.amount ?? "") }))
          : [{ feeType: "", amount: "" }]
      );
    } else {
      setName("");
      setClassId("");
      setClassIds([]);
      setFeeTerm("");
      setSelectedTerms([]);
      setRows([{ feeType: "", amount: "" }]);
    }
  }, [mode, isEdit, editingGroup]);

  const totalAmount = useMemo(
    () =>
      Number(
        rows
          .reduce((sum, r) => sum + (Number(r.amount) || 0), 0)
          .toFixed(2)
      ),
    [rows]
  );

  const usedFeeTypes = useMemo(
    () => new Set(rows.map((r) => String(r.feeType || "").trim().toUpperCase()).filter(Boolean)),
    [rows]
  );

  const allClassValues = useMemo(() => classes.map((c) => c.value), [classes]);
  const allTermValues = useMemo(() => feeTerms.map((t) => t.value), [feeTerms]);

  const handleMultiClassChange = (val) => {
    const arr = Array.isArray(val) ? val : [];
    if (arr.includes("__ALL__")) {
      setClassIds(classIds.length === allClassValues.length ? [] : allClassValues);
      return;
    }
    setClassIds(arr);
  };

  const handleMultiTermsChange = (val) => {
    const arr = Array.isArray(val) ? val : [];
    if (arr.includes("__ALL__")) {
      setSelectedTerms(selectedTerms.length === allTermValues.length ? [] : allTermValues);
      return;
    }
    setSelectedTerms(arr);
  };

  const addRow = () => setRows((prev) => [...prev, { feeType: "", amount: "" }]);
  const removeRow = (idx) => {
    if (rows.length <= 1) {
      setRows([{ feeType: "", amount: "" }]);
      return;
    }
    setRows((prev) => prev.filter((_, i) => i !== idx));
  };
  const updateRow = (idx, key, val) => {
    if (key === "amount" && val !== "" && !/^\d*\.?\d*$/.test(val)) return;
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, [key]: val } : r)));
  };

  const handleCalculate = () => {
    setFormError("");
    setCalcHighlight(true);
    setTimeout(() => setCalcHighlight(false), 600);
  };

  const handleSave = async () => {
    setFormError("");
    if (!session) {
      setFormError("Please select an academic session first.");
      return;
    }

    const cleanItems = rows
      .filter((r) => String(r.feeType || "").trim() || Number(r.amount) > 0)
      .map((r) => {
        const matchedType = feeTypes.find((ft) => ft.value === r.feeType);
        return {
          feeTypeId: matchedType?.id || null,
          feeType: String(r.feeType || "").trim(),
          amount: Number(r.amount) || 0,
        };
      });

    if (!cleanItems.length || cleanItems.some((i) => !i.feeType)) {
      setFormError("Please select at least one Fee Type and enter its fee amount.");
      return;
    }

    if (isMulti) {
      if (!selectedTerms.length) {
        setFormError("Please select at least one Fee Term.");
        return;
      }
      if (!classIds.length) {
        setFormError("Please select at least one Class.");
        return;
      }
      const ok = await onSubmitMulti({
        session,
        name: String(name || "").trim(),
        classIds,
        feeTerms: selectedTerms,
        items: cleanItems,
      });
      if (ok) onBack();
      return;
    }

    if (!feeTerm) {
      setFormError("Please select a Fee Term.");
      return;
    }
    if (!classId) {
      setFormError("Please select a Class.");
      return;
    }

    const ok = await onSubmitSingle({
      id: isEdit ? editingGroup?._id : null,
      session,
      name: String(name || "").trim(),
      classId,
      feeTerm,
      items: cleanItems,
    });
    if (ok) onBack();
  };

  const comboCount = isMulti ? classIds.length * selectedTerms.length : 1;

  return (
    <Card
      elevation={0}
      sx={{
        maxWidth: 1460,
        mx: "auto",
        borderRadius: RADIUS,
        overflow: "hidden",
        bgcolor: "#fff",
        border: "1px solid #e2e8f0",
        boxShadow: "0 10px 30px rgba(79, 70, 229, 0.06)",
      }}
    >
      <Box
        sx={{
          height: 3.5,
          backgroundImage: isMulti
            ? "linear-gradient(90deg, #4f46e5, #7c3aed, #db2777, #ea580c)"
            : "linear-gradient(90deg, #ea580c, #0d9488, #4f46e5)",
        }}
      />
      <CardContent sx={{ p: { xs: 1.75, md: 2.5 }, "&:last-child": { pb: 2.5 } }}>
        {/* Header Bar */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          alignItems={{ xs: "flex-start", sm: "center" }}
          justifyContent="space-between"
          spacing={1}
          sx={{ mb: 2 }}
        >
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography
              sx={{
                fontSize: 14,
                fontWeight: 800,
                letterSpacing: 0.4,
                background: isMulti
                  ? "linear-gradient(90deg, #4f46e5, #db2777)"
                  : "linear-gradient(90deg, #ea580c, #0d9488)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                textTransform: "uppercase",
              }}
            >
              {isEdit ? "EDIT FEE GROUP" : isMulti ? "ADD MULTI FEE GROUP" : "ADD FEE GROUP"}
            </Typography>
            <Chip
              size="small"
              label={`Session: ${session}`}
              sx={{ height: 20, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#eef2ff", color: "#4f46e5" }}
            />
            {isMulti && comboCount > 0 ? (
              <Chip
                size="small"
                label={`${comboCount} group${comboCount === 1 ? "" : "s"} (${classIds.length} Class × ${selectedTerms.length} Term)`}
                sx={{ height: 20, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#fdf2f8", color: "#db2777" }}
              />
            ) : null}
          </Stack>

          <Button
            size="small"
            startIcon={<ArrowBack sx={{ fontSize: 14 }} />}
            onClick={onBack}
            disabled={saving}
            sx={{
              height: 30,
              px: 1.35,
              textTransform: "none",
              fontSize: 11.5,
              fontWeight: 700,
              borderRadius: RADIUS,
              color: "#475569",
              bgcolor: "#f1f5f9",
              border: "1px solid #dbe2ec",
              "&:hover": { bgcolor: "#e2e8f0" },
            }}
          >
            Back to Fee Group List
          </Button>
        </Stack>

        {formError ? (
          <Alert severity="error" sx={{ mb: 1.75, py: 0.25, fontSize: 11.5, borderRadius: RADIUS }}>
            {formError}
          </Alert>
        ) : null}

        {/* MULTI FEE GROUP: Full-width Multi Fee Term Picker at Top (Matches Images 2, 3, 5, 6, 7) */}
        {isMulti ? (
          <Box sx={{ mb: 1.75 }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.45 }}>
              <Box component="span" sx={{ color: "#ef4444", mr: 0.35 }}>*</Box>
              Fee Term(s) :
            </Typography>
            <FormControl fullWidth size="small">
              <Select
                multiple
                displayEmpty
                value={selectedTerms}
                onChange={(e) => handleMultiTermsChange(e.target.value)}
                MenuProps={menuProps}
                sx={selectSx("#4f46e5")}
                renderValue={(selected) => {
                  if (!selected.length) {
                    return <Box component="span" sx={{ color: "#94a3b8" }}>Please select Fee Term!</Box>;
                  }
                  if (selected.length === allTermValues.length) {
                    return (
                      <Chip
                        size="small"
                        label={`All ${selected.length} Terms Selected`}
                        sx={{ height: 20, fontSize: 10.5, fontWeight: 700, bgcolor: "#eef2ff", color: "#4f46e5" }}
                      />
                    );
                  }
                  return (
                    <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                      {selected.map((val, idx) => {
                        const c = PALETTE[idx % PALETTE.length];
                        return (
                          <Chip
                            key={val}
                            size="small"
                            label={val}
                            sx={{ height: 19, fontSize: 10, fontWeight: 700, bgcolor: tint(c, 12), color: c }}
                          />
                        );
                      })}
                    </Stack>
                  );
                }}
              >
                <MenuItem value="__ALL__" sx={{ fontSize: 12, fontWeight: 700, borderBottom: "1px solid #eef2f6" }}>
                  <Checkbox
                    size="small"
                    checked={allTermValues.length > 0 && selectedTerms.length === allTermValues.length}
                    indeterminate={selectedTerms.length > 0 && selectedTerms.length < allTermValues.length}
                    sx={{ p: 0.4, mr: 0.75, "&.Mui-checked": { color: "#4f46e5" } }}
                  />
                  <ListItemText primary="Select All" primaryTypographyProps={{ fontSize: 12, fontWeight: 700 }} />
                </MenuItem>
                {feeTerms.map((t) => (
                  <MenuItem key={t.value} value={t.value} sx={{ fontSize: 12, py: 0.4 }}>
                    <Checkbox
                      size="small"
                      checked={selectedTerms.includes(t.value)}
                      sx={{ p: 0.4, mr: 0.75, "&.Mui-checked": { color: "#4f46e5" } }}
                    />
                    <ListItemText primary={t.label} primaryTypographyProps={{ fontSize: 12 }} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        ) : null}

        {/* Form Fields Grid */}
        <Grid container spacing={1.5} sx={{ mb: 2 }}>
          {/* Name */}
          <Grid item xs={12} sm={6}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.45 }}>
              Name :
            </Typography>
            <TextField
              fullWidth
              size="small"
              placeholder="e.g. FOR PLAY GROUP (auto-generated if blank)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              sx={fieldSx("#4f46e5")}
            />
          </Grid>

          {/* Single Mode: Fee Term | Multi Mode: Multi Class */}
          {!isMulti ? (
            <Grid item xs={12} sm={6}>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.45 }}>
                <Box component="span" sx={{ color: "#ef4444", mr: 0.35 }}>*</Box>
                Fee Term :
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={feeTerm}
                  onChange={(e) => setFeeTerm(e.target.value)}
                  MenuProps={menuProps}
                  sx={selectSx("#0d9488")}
                  renderValue={(val) =>
                    val ? val : <Box component="span" sx={{ color: "#94a3b8" }}>Please select Fee Term!</Box>
                  }
                >
                  {feeTerms.map((t) => (
                    <MenuItem key={t.value} value={t.value} sx={{ fontSize: 12 }}>
                      {t.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          ) : (
            <Grid item xs={12} sm={6}>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.45 }}>
                <Box component="span" sx={{ color: "#ef4444", mr: 0.35 }}>*</Box>
                Class :
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  multiple
                  displayEmpty
                  value={classIds}
                  onChange={(e) => handleMultiClassChange(e.target.value)}
                  MenuProps={menuProps}
                  sx={selectSx("#0d9488")}
                  renderValue={(selected) => {
                    if (!selected.length) {
                      return <Box component="span" sx={{ color: "#94a3b8" }}>Please select Class!</Box>;
                    }
                    if (selected.length === allClassValues.length) {
                      return (
                        <Chip
                          size="small"
                          label={`All ${selected.length} Classes Selected`}
                          sx={{ height: 20, fontSize: 10.5, fontWeight: 700, bgcolor: "#f0fdfa", color: "#0f766e" }}
                        />
                      );
                    }
                    return (
                      <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                        {selected.map((cid, idx) => {
                          const label = classes.find((c) => c.value === cid)?.label || cid;
                          const c = PALETTE[idx % PALETTE.length];
                          return (
                            <Chip
                              key={cid}
                              size="small"
                              label={label}
                              sx={{ height: 19, fontSize: 10, fontWeight: 700, bgcolor: tint(c, 12), color: c }}
                            />
                          );
                        })}
                      </Stack>
                    );
                  }}
                >
                  <MenuItem value="__ALL__" sx={{ fontSize: 12, fontWeight: 700, borderBottom: "1px solid #eef2f6" }}>
                    <Checkbox
                      size="small"
                      checked={allClassValues.length > 0 && classIds.length === allClassValues.length}
                      indeterminate={classIds.length > 0 && classIds.length < allClassValues.length}
                      sx={{ p: 0.4, mr: 0.75, "&.Mui-checked": { color: "#0d9488" } }}
                    />
                    <ListItemText primary="Select All" primaryTypographyProps={{ fontSize: 12, fontWeight: 700 }} />
                  </MenuItem>
                  {classes.map((cls) => (
                    <MenuItem key={cls.value} value={cls.value} sx={{ fontSize: 12, py: 0.4 }}>
                      <Checkbox
                        size="small"
                        checked={classIds.includes(cls.value)}
                        sx={{ p: 0.4, mr: 0.75, "&.Mui-checked": { color: "#0d9488" } }}
                      />
                      <ListItemText primary={cls.label} primaryTypographyProps={{ fontSize: 12 }} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          )}

          {/* Single Mode: Class */}
          {!isMulti ? (
            <Grid item xs={12} sm={6}>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.45 }}>
                <Box component="span" sx={{ color: "#ef4444", mr: 0.35 }}>*</Box>
                Class :
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={classId}
                  onChange={(e) => {
                    const nextCid = e.target.value;
                    setClassId(nextCid);
                    if (!name.trim()) {
                      const lbl = classes.find((c) => c.value === nextCid)?.label;
                      if (lbl) setName(`FOR ${lbl.toUpperCase()} GROUP`);
                    }
                  }}
                  MenuProps={menuProps}
                  sx={selectSx("#7c3aed")}
                  renderValue={(val) => {
                    if (!val) return <Box component="span" sx={{ color: "#94a3b8" }}>Please select Class!</Box>;
                    return classes.find((c) => c.value === val)?.label || val;
                  }}
                >
                  {classes.map((cls) => (
                    <MenuItem key={cls.value} value={cls.value} sx={{ fontSize: 12 }}>
                      {cls.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          ) : null}

          {/* Total Amount */}
          <Grid item xs={12} sm={6}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#334155", mb: 0.45 }}>
              <Box component="span" sx={{ color: "#ef4444", mr: 0.35 }}>*</Box>
              Total Amount :
            </Typography>
            <TextField
              fullWidth
              size="small"
              value={totalAmount}
              InputProps={{ readOnly: true }}
              sx={{
                ...fieldSx("#ea580c"),
                "& .MuiInputBase-root": {
                  fontSize: 12.5,
                  fontWeight: 800,
                  borderRadius: RADIUS,
                  bgcolor: calcHighlight ? "#dcfce7" : "#f8fafc",
                  color: "#0284c7",
                  transition: "background-color .25s ease",
                },
              }}
            />
          </Grid>
        </Grid>

        {/* Fee Type Breakdown Table (Exact structure from Images 2–7!) */}
        <TableContainer sx={{ border: "1px solid #dbe2ec", borderRadius: RADIUS, bgcolor: "#fff" }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundImage: "linear-gradient(90deg, #eef2ff, #f0fdfa 55%, #fff7ed)" }}>
                <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#312e81", py: 0.9, width: "44%" }}>
                  Fee Type
                </TableCell>
                <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#0f766e", py: 0.9, width: "42%" }}>
                  Fee (₹)
                </TableCell>
                <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#c2410c", py: 0.9, width: "14%" }}>
                  Action
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row, idx) => {
                const accent = PALETTE[idx % PALETTE.length];
                return (
                  <TableRow key={`fg-row-${idx}`}>
                    <TableCell sx={{ py: 0.85, boxShadow: `inset 3px 0 0 ${accent}` }}>
                      <FormControl fullWidth size="small">
                        <Select
                          displayEmpty
                          value={row.feeType}
                          onChange={(e) => updateRow(idx, "feeType", e.target.value)}
                          MenuProps={menuProps}
                          sx={selectSx(accent)}
                          renderValue={(val) =>
                            val ? val : <Box component="span" sx={{ color: "#94a3b8" }}>---</Box>
                          }
                        >
                          <MenuItem value="" sx={{ fontSize: 12, color: "#94a3b8" }}>---</MenuItem>
                          {feeTypes.map((ft) => {
                            const taken =
                              usedFeeTypes.has(ft.value.toUpperCase()) &&
                              ft.value.toUpperCase() !== String(row.feeType || "").toUpperCase();
                            return (
                              <MenuItem key={ft.id || ft.value} value={ft.value} disabled={taken} sx={{ fontSize: 12 }}>
                                {ft.label}
                              </MenuItem>
                            );
                          })}
                        </Select>
                      </FormControl>
                    </TableCell>
                    <TableCell sx={{ py: 0.85 }}>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Enter fee amount"
                        value={row.amount}
                        onChange={(e) => updateRow(idx, "amount", e.target.value)}
                        inputProps={{ inputMode: "decimal" }}
                        sx={fieldSx(accent)}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 0.85 }}>
                      {idx === 0 ? (
                        <Tooltip title="Add row" arrow>
                          <IconButton
                            size="small"
                            onClick={addRow}
                            sx={{
                              width: 30,
                              height: 30,
                              borderRadius: "5px",
                              color: "#fff",
                              bgcolor: "#ea580c",
                              "&:hover": { bgcolor: "#c2410c" },
                            }}
                          >
                            <Add sx={{ fontSize: 17 }} />
                          </IconButton>
                        </Tooltip>
                      ) : (
                        <Tooltip title="Remove row" arrow>
                          <IconButton
                            size="small"
                            onClick={() => removeRow(idx)}
                            sx={{
                              width: 30,
                              height: 30,
                              borderRadius: "5px",
                              color: "#fff",
                              bgcolor: "#ef4444",
                              "&:hover": { bgcolor: "#dc2626" },
                            }}
                          >
                            <Remove sx={{ fontSize: 17 }} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Full-Width Add Row Bar (Matches Images 2, 4, 5, 7!) */}
        <Button
          fullWidth
          size="small"
          onClick={addRow}
          sx={{
            mt: 1.25,
            height: 30,
            borderRadius: RADIUS,
            color: "#fff",
            backgroundImage: "linear-gradient(90deg, #f97316, #ea580c, #db2777)",
            "&:hover": { filter: "brightness(1.05)" },
          }}
        >
          <Add sx={{ fontSize: 18 }} />
        </Button>

        {/* Bottom Calculate & Save Row */}
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1.25} sx={{ mt: 1.75 }}>
          <Button
            size="small"
            variant="contained"
            disableElevation
            onClick={handleCalculate}
            startIcon={<Calculate sx={{ fontSize: 15 }} />}
            sx={{
              height: 33,
              px: 1.85,
              textTransform: "none",
              fontSize: 12,
              fontWeight: 700,
              borderRadius: RADIUS,
              color: "#fff",
              backgroundImage: "linear-gradient(135deg, #f97316, #ea580c)",
              "&:hover": { filter: "brightness(1.05)" },
            }}
          >
            Calculate
          </Button>

          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              size="small"
              onClick={onBack}
              disabled={saving}
              sx={{
                height: 33,
                px: 1.6,
                textTransform: "none",
                fontSize: 12,
                fontWeight: 600,
                borderRadius: RADIUS,
                color: "#475569",
                bgcolor: "#f1f5f9",
              }}
            >
              Cancel
            </Button>
            <Button
              size="small"
              variant="contained"
              disableElevation
              disabled={saving}
              onClick={handleSave}
              startIcon={saving ? <CircularProgress size={13} color="inherit" /> : <Save sx={{ fontSize: 15 }} />}
              sx={{
                height: 33,
                px: 2.25,
                textTransform: "none",
                fontSize: 12,
                fontWeight: 700,
                borderRadius: RADIUS,
                color: "#fff",
                backgroundImage: "linear-gradient(135deg, #4f46e5, #db2777)",
                "&:hover": { boxShadow: "0 6px 14px rgba(79,70,229,0.28)" },
              }}
            >
              {saving
                ? "Saving..."
                : isEdit
                  ? "Update Fee Group"
                  : isMulti
                    ? `Save Multi Fee Groups${comboCount > 0 ? ` (${comboCount})` : ""}`
                    : "Save Fee Group"}
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

FeeGroupFormView.propTypes = {
  mode: PropTypes.oneOf(["single", "multi", "edit"]).isRequired,
  session: PropTypes.string,
  editingGroup: PropTypes.object,
  classes: PropTypes.array.isRequired,
  feeTerms: PropTypes.array.isRequired,
  feeTypes: PropTypes.array.isRequired,
  saving: PropTypes.bool,
  onBack: PropTypes.func.isRequired,
  onSubmitSingle: PropTypes.func.isRequired,
  onSubmitMulti: PropTypes.func.isRequired,
};
