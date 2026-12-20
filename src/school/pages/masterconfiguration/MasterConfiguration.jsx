import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  InputAdornment,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  MenuItem,
  Typography,
} from "@mui/material";
import { keyframes } from "@mui/material/styles";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import SearchIcon from "@mui/icons-material/Search";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import {
  createMasterConfig,
  deleteMasterConfig,
  fetchAllMasterSettings,
  fetchMasterConfig,
  setMasterConfigDefault,
  updateMasterConfig,
  testMailConfiguration,
} from "../../../state/masterConfigurationSlice";
import { simple } from "./configHelpers";
import { getTheme } from "./configThemes";

/* ---------- Animations ---------- */
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const rowIn = keyframes`
  from { opacity: 0; transform: translateX(-10px); }
  to   { opacity: 1; transform: translateX(0); }
`;
const popIn = keyframes`
  from { opacity: 0; transform: scale(.88); }
  to   { opacity: 1; transform: scale(1); }
`;
const gradientShift = keyframes`
  0%   { background-position: 0% 50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;
const shine = keyframes`
  0%   { transform: translateX(-120%); }
  60%, 100% { transform: translateX(220%); }
`;

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const smooth = `all .25s ${EASE}`;
const NO_MOTION = { "@media (prefers-reduced-motion: reduce)": { animation: "none", transition: "none" } };
const enter = (ms = 0) => ({ animation: `${fadeUp} .5s ${EASE} ${ms}ms backwards`, ...NO_MOTION });

const status = { green: "#16a34a", greenBg: "#e8f8ee", rose: "#e11d48", roseBg: "#fdebee" };
const ink = "#1e293b";
const muted = "#64748b";

const cellValue = (record, item) => record.data?.[item.key] ?? record[item.key] ?? (item.key === "name" ? record.name : "-");

const displayValue = (value) => {
  if (value === true) return "Yes";
  if (value === false) return "No";
  if (value === null || value === undefined || value === "") return "-";
  return String(value);
};

export default function MasterConfiguration({ fixedModule, config: configProp }) {
  const { module } = useParams();
  const activeModule = fixedModule || module || "session";
  const config = configProp || simple(activeModule.toUpperCase());
  const theme = useMemo(() => getTheme(activeModule), [activeModule]);
  const { c1, c2, c3 } = theme;
  const accents = [c1, c2, c3];

  const dispatch = useDispatch();
  const moduleState = useSelector((root) => (activeModule === "session" ? { records: root.masterConfiguration.sessions || [], loading: root.masterConfiguration.loading } : root.masterConfiguration.modules[activeModule]));
  const dynamicOptions = useSelector((root) => root.masterConfiguration.allSettings?.dynamicOptions || {});
  const [form, setForm] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [mailTest, setMailTest] = useState({ loading: false, message: "", error: false });

  useEffect(() => {
    dispatch(fetchMasterConfig(activeModule));
    dispatch(fetchAllMasterSettings());
    setForm({});
    setEditingId(null);
    setSearch("");
    setStatusFilter("all");
  }, [dispatch, activeModule]);

  const allRecords = moduleState?.records || [];
  const filteredRecords = useMemo(() => allRecords.filter((record) => {
    if (statusFilter !== "all") {
      const isActive = record.active !== false;
      if (statusFilter === "active" && !isActive) return false;
      if (statusFilter === "inactive" && isActive) return false;
    }
    if (search) {
      const haystack = [record.name, ...config.columns.map((item) => cellValue(record, item))].join(" ").toLowerCase();
      if (!haystack.includes(search.toLowerCase())) return false;
    }
    return true;
  }), [allRecords, search, statusFilter, config]);

  const setValue = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const testMail = async () => {
    if (activeModule !== "mail-settings") return;
    setMailTest({ loading: true, message: "", error: false });
    try {
      const result = await dispatch(testMailConfiguration({
        id: editingId || undefined,
        recipient: form.testEmail || form.fromEmail || form.username,
      })).unwrap();
      setMailTest({ loading: false, message: result.message || "Test email sent", error: false });
    } catch (error) {
      setMailTest({ loading: false, message: typeof error === "string" ? error : "Mail test failed", error: true });
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const first = config.fields.find((item) => !item.boolean);
    const recordName = form.name || form.platform || form.shortCode || (first && form[first.key]) || "Configuration";
    const fileKeys = config.fields.filter((item) => item.type === "file").map((item) => item.key);
    const hasFiles = fileKeys.some((key) => form[key] instanceof File);
    let data;
    if (hasFiles) {
      data = new FormData();
      data.append("name", String(recordName));
      data.append("active", String(form.active !== false));
      data.append("data", JSON.stringify({
        ...form,
        ...Object.fromEntries(fileKeys.map((key) => [key, typeof form[key] === "string" ? form[key] : undefined]).filter(([, value]) => value !== undefined)),
      }));
      fileKeys.forEach((key) => {
        if (form[key] instanceof File) data.append(key, form[key], form[key].name);
      });
    } else {
      data = { name: String(recordName), data: form, active: form.active !== false };
    }
    if (editingId) await dispatch(updateMasterConfig({ module: activeModule, id: editingId, data }));
    else await dispatch(createMasterConfig({ module: activeModule, data }));
    setForm({});
    setEditingId(null);
    dispatch(fetchMasterConfig(activeModule));
    dispatch(fetchAllMasterSettings());
  };

  const edit = (record) => {
    setEditingId(record._id);
    setForm({ ...(record.data || {}), name: record.name || record.data?.name });
  };

  const toggleActive = async (record) => {
    await dispatch(updateMasterConfig({ module: activeModule, id: record._id, data: { ...record.data, name: record.name, active: record.active === false } }));
    dispatch(fetchAllMasterSettings());
  };

  const makeDefault = async (record) => {
    await dispatch(setMasterConfigDefault({ module: activeModule, id: record._id, key: config.defaultKey || "isDefault" }));
    dispatch(fetchMasterConfig(activeModule));
    dispatch(fetchAllMasterSettings());
  };

  const cardSx = (delay) => ({
    borderRadius: "6px",
    border: `1px solid ${c1}22`,
    boxShadow: `0 2px 14px ${c1}14`,
    overflow: "hidden",
    transition: smooth,
    "&:hover": { boxShadow: `0 8px 26px ${c1}26`, transform: "translateY(-2px)" },
    ...enter(delay),
  });

  const headCellSx = {
    bgcolor: `${c1}12`,
    fontSize: 10.5,
    fontWeight: 700,
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: c1,
    borderBottom: `2px solid ${c1}33`,
    py: 1,
  };

  const actionBtnSx = (color) => ({
    fontSize: 10.5,
    fontWeight: 600,
    textTransform: "none",
    borderRadius: "4px",
    minWidth: 0,
    px: 1,
    color,
    transition: smooth,
    "&:hover": { bgcolor: `${color}18`, transform: "translateY(-1px)" },
    ...NO_MOTION,
  });

  return (
    <Box sx={{ minHeight: "100vh", p: { xs: 1.5, md: 2.5 }, background: theme.pageBg, animation: `${fadeUp} .4s ${EASE}`, ...NO_MOTION }}>
      <Grid container spacing={2}>
        {/* ---------------- form panel ---------------- */}
        <Grid item xs={12} md={3}>
          <Card sx={cardSx(0)}>
            <Box
              sx={{
                position: "relative",
                overflow: "hidden",
                background: theme.gradient,
                backgroundSize: "200% 200%",
                animation: `${gradientShift} 8s ease infinite`,
                px: 2,
                py: 1.4,
                "&::after": {
                  content: '""',
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  width: "35%",
                  background: "linear-gradient(100deg, transparent, rgba(255,255,255,.28), transparent)",
                  animation: `${shine} 4.5s ease-in-out infinite`,
                },
                ...NO_MOTION,
              }}
            >
              <Typography sx={{ position: "relative", zIndex: 1, color: "#fff", fontWeight: 700, fontSize: 12, letterSpacing: 0.5, textShadow: "0 1px 2px rgba(0,0,0,.18)" }}>
                {editingId ? `Edit ${config.title.toLowerCase()}` : config.title}
              </Typography>
            </Box>

            <CardContent sx={{ p: 2 }}>
              <Box component="form" onSubmit={submit}>
                {config.fields.map((item, i) => {
                  const accent = accents[i % 3];
                  const resolvedOptions = item.dynamicSource
                    ? Array.from(new Set([...(dynamicOptions[item.dynamicSource] || []), ...(item.options || [])]))
                    : item.options || [];
                  const useSelect = item.type === "select" && (resolvedOptions.length > 0 || !item.dynamicSource);
                  return item.type === "file" ? (
                    <Box key={item.key} sx={{ mb: 1.5, ...enter(60 + i * 40) }}>
                      <Typography sx={{ mb: 0.6, fontSize: 11.5, color: ink, fontWeight: 600 }}>
                        {item.required && <Box component="span" sx={{ color: status.rose }}>* </Box>}
                        {item.label}
                      </Typography>
                      <Button component="label" variant="outlined" fullWidth sx={{ justifyContent: "flex-start", textTransform: "none", fontSize: 11.5, color: accent, borderColor: `${accent}55`, borderRadius: "5px" }}>
                        Choose File
                        <input
                          hidden
                          type="file"
                          accept={item.accept || "image/*"}
                          onChange={(event) => setValue(item.key, event.target.files?.[0] || "")}
                        />
                      </Button>
                      {typeof form[item.key] === "string" && form[item.key] && (
                        <Box component="img" src={form[item.key]} alt={item.label} sx={{ mt: 1, maxHeight: 90, maxWidth: "100%", objectFit: "contain", borderRadius: "5px" }} />
                      )}
                    </Box>
                  ) : item.boolean ? (
                    <Box
                      key={item.key}
                      sx={{
                        mb: 1.2,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        px: 1,
                        py: 0.5,
                        borderRadius: "5px",
                        borderLeft: `3px solid ${accent}`,
                        bgcolor: `${accent}0d`,
                        transition: smooth,
                        "&:hover": { bgcolor: `${accent}1c` },
                        ...enter(60 + i * 40),
                      }}
                    >
                      <Typography sx={{ fontSize: 11.5, color: ink }}>
                        {item.required && (
                          <Box component="span" sx={{ color: status.rose }}>
                            *{" "}
                          </Box>
                        )}
                        {item.label}
                      </Typography>
                      <Switch
                        size="small"
                        checked={Boolean(form[item.key])}
                        onChange={(event) => setValue(item.key, event.target.checked)}
                        sx={{
                          "& .MuiSwitch-switchBase.Mui-checked": { color: accent },
                          "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { bgcolor: accent },
                        }}
                      />
                    </Box>
                  ) : useSelect ? (
                    <TextField
                      key={item.key}
                      fullWidth
                      required={item.required}
                      select
                      size="small"
                      label={item.label}
                      value={form[item.key] || ""}
                      onChange={(event) => setValue(item.key, event.target.value)}
                      sx={{
                        mb: 1.5,
                        ...enter(60 + i * 40),
                        "& .MuiInputBase-input": { fontSize: 12 },
                        "& .MuiInputLabel-root": { fontSize: 12, "&.Mui-focused": { color: accent } },
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "5px",
                          bgcolor: "#fff",
                          transition: smooth,
                          "& fieldset": { borderColor: `${accent}40` },
                          "&:hover fieldset": { borderColor: accent },
                          "&.Mui-focused": { boxShadow: `0 0 0 3px ${accent}1f` },
                          "&.Mui-focused fieldset": { borderColor: accent, borderWidth: 1.5 },
                        },
                      }}
                    >
                      <MenuItem value="" sx={{ fontSize: 12, color: muted }}>Select {item.label}</MenuItem>
                      {resolvedOptions.map((opt) => {
                        const optValue = typeof opt === "object" ? opt.value : opt;
                        const optLabel = typeof opt === "object" ? opt.label : opt;
                        return (
                          <MenuItem key={optValue} value={optValue} sx={{ fontSize: 12 }}>
                            {optLabel}
                          </MenuItem>
                        );
                      })}
                    </TextField>
                  ) : (
                    <TextField
                      key={item.key}
                      fullWidth
                      required={item.required}
                      size="small"
                      label={item.label}
                      type={item.type || "text"}
                      multiline={item.multiline}
                      rows={item.multiline ? 3 : undefined}
                      value={form[item.key] || ""}
                      onChange={(event) => setValue(item.key, event.target.value)}
                      InputLabelProps={item.type === "date" || item.type === "time" || item.type === "datetime-local" ? { shrink: true } : undefined}
                      sx={{
                        mb: 1.5,
                        ...enter(60 + i * 40),
                        "& .MuiInputBase-input": { fontSize: 12 },
                        "& .MuiInputLabel-root": { fontSize: 12, "&.Mui-focused": { color: accent } },
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "5px",
                          bgcolor: "#fff",
                          transition: smooth,
                          "& fieldset": { borderColor: `${accent}40` },
                          "&:hover fieldset": { borderColor: accent },
                          "&.Mui-focused": { boxShadow: `0 0 0 3px ${accent}1f` },
                          "&.Mui-focused fieldset": { borderColor: accent, borderWidth: 1.5 },
                        },
                      }}
                    />
                  );
                })}

                <Divider sx={{ my: 1.8, borderColor: `${c1}22` }} />

                {activeModule === "mail-settings" && mailTest.message && (
                  <Typography sx={{ mb: 1, fontSize: 10.5, fontWeight: 600, color: mailTest.error ? status.rose : status.green }}>
                    {mailTest.message}
                  </Typography>
                )}

                <Box sx={{ display: "flex", gap: 1 }}>
                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    sx={{
                      background: theme.gradientSoft,
                      fontSize: 11.5,
                      fontWeight: 600,
                      textTransform: "none",
                      borderRadius: "5px",
                      py: 0.8,
                      boxShadow: `0 4px 12px ${c1}55`,
                      transition: smooth,
                      "&:hover": { boxShadow: `0 8px 18px ${c2}66`, transform: "translateY(-2px)", filter: "brightness(1.06)" },
                      "&:active": { transform: "translateY(0) scale(.98)" },
                      ...NO_MOTION,
                    }}
                  >
                    {editingId ? "Update" : "Submit"}
                  </Button>
                  {activeModule === "mail-settings" && (
                    <Button
                      type="button"
                      onClick={testMail}
                      disabled={mailTest.loading}
                      sx={{
                        fontSize: 11.5,
                        textTransform: "none",
                        borderRadius: "5px",
                        color: c2,
                        border: `1px solid ${c2}55`,
                        transition: smooth,
                      }}
                    >
                      {mailTest.loading ? "Testing..." : "Test Mail"}
                    </Button>
                  )}
                  {editingId && (
                    <Button
                      onClick={() => {
                        setForm({});
                        setEditingId(null);
                      }}
                      sx={{
                        fontSize: 11.5,
                        textTransform: "none",
                        borderRadius: "5px",
                        color: muted,
                        transition: smooth,
                        "&:hover": { bgcolor: `${c3}18`, color: c3 },
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* ---------------- list panel ---------------- */}
        <Grid item xs={12} md={9}>
          <Card sx={cardSx(90)}>
            <Box sx={{ height: 3, background: theme.gradient, backgroundSize: "200% 200%", animation: `${gradientShift} 8s ease infinite`, ...NO_MOTION }} />
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.8, flexWrap: "wrap", gap: 1.5 }}>
                <Box>
                  <Typography
                    sx={{
                      fontWeight: 800,
                      fontSize: 12.5,
                      letterSpacing: 0.4,
                      background: theme.gradient,
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    {config.title} list
                  </Typography>
                  <Typography sx={{ fontSize: 10.5, color: muted }}>
                    {filteredRecords.length} of {allRecords.length} records
                  </Typography>
                </Box>
                <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
                  <TextField
                    size="small"
                    placeholder="Search..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 15, color: c2 }} /></InputAdornment> }}
                    sx={{
                      width: 190,
                      transition: smooth,
                      "&:focus-within": { width: 230 },
                      "& .MuiInputBase-input": { fontSize: 11.5 },
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "5px",
                        bgcolor: "#fff",
                        "& fieldset": { borderColor: `${c2}40` },
                        "&:hover fieldset": { borderColor: c2 },
                        "&.Mui-focused fieldset": { borderColor: c2 },
                      },
                    }}
                  />
                  {[
                    { key: "all", label: "All", color: c1 },
                    { key: "active", label: "Active", color: status.green },
                    { key: "inactive", label: "Inactive", color: status.rose },
                  ].map(({ key, label, color }) => {
                    const on = statusFilter === key;
                    return (
                      <Chip
                        key={key}
                        size="small"
                        label={label}
                        onClick={() => setStatusFilter(key)}
                        sx={{
                          fontSize: 10.5,
                          fontWeight: 600,
                          height: 24,
                          borderRadius: "4px",
                          color: on ? "#fff" : color,
                          bgcolor: on ? color : `${color}12`,
                          border: `1px solid ${on ? color : `${color}40`}`,
                          boxShadow: on ? `0 3px 10px ${color}55` : "none",
                          transition: smooth,
                          "&:hover": { bgcolor: on ? color : `${color}24`, transform: "translateY(-1px)" },
                        }}
                      />
                    );
                  })}
                </Stack>
              </Box>

              {moduleState?.loading ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                  <CircularProgress size={22} sx={{ color: c2 }} />
                </Box>
              ) : (
                <Box sx={{ overflowX: "auto" }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={headCellSx}>S.No</TableCell>
                        {config.columns.map((item) => (
                          <TableCell key={item.key} sx={headCellSx}>
                            {item.label}
                          </TableCell>
                        ))}
                        <TableCell sx={headCellSx}>Status</TableCell>
                        <TableCell sx={headCellSx}>Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredRecords.length ? (
                        filteredRecords.map((record, index) => {
                          const accent = accents[index % 3];
                          const isActive = record.active !== false;
                          return (
                            <TableRow
                              key={record._id}
                              sx={{
                                animation: `${rowIn} .45s ${EASE} ${Math.min(index, 10) * 45}ms backwards`,
                                transition: smooth,
                                "& td": { borderBottom: `1px solid ${c1}14` },
                                "& td:first-of-type": { borderLeft: `3px solid ${accent}` },
                                "&:hover": { bgcolor: `${accent}0f`, boxShadow: `inset 0 0 0 9999px ${accent}06` },
                                ...NO_MOTION,
                              }}
                            >
                              <TableCell sx={{ width: 56 }}>
                                <Box
                                  sx={{
                                    width: 22,
                                    height: 22,
                                    borderRadius: "5px",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: 10.5,
                                    fontWeight: 700,
                                    color: accent,
                                    bgcolor: `${accent}18`,
                                  }}
                                >
                                  {index + 1}
                                </Box>
                              </TableCell>
                              {config.columns.map((item, ci) => (
                                <TableCell key={item.key} sx={{ fontSize: 11, color: ci === 0 ? ink : muted, fontWeight: ci === 0 ? 600 : 400 }}>
                                  {displayValue(cellValue(record, item))}
                                </TableCell>
                              ))}
                              <TableCell>
                                <Chip
                                  label={isActive ? "Active" : "Inactive"}
                                  size="small"
                                  onClick={() => toggleActive(record)}
                                  sx={{
                                    fontSize: 10,
                                    fontWeight: 600,
                                    height: 21,
                                    borderRadius: "4px",
                                    cursor: "pointer",
                                    color: isActive ? status.green : status.rose,
                                    bgcolor: isActive ? status.greenBg : status.roseBg,
                                    border: `1px solid ${isActive ? status.green : status.rose}33`,
                                    transition: smooth,
                                    "&:hover": { transform: "scale(1.06)", boxShadow: `0 2px 8px ${isActive ? status.green : status.rose}40` },
                                  }}
                                />
                              </TableCell>
                              <TableCell>
                                {config.defaultKey && (
                                  record.data?.[config.defaultKey] ? (
                                    <Chip
                                      label="Default"
                                      size="small"
                                      sx={{
                                        fontSize: 9.5,
                                        fontWeight: 700,
                                        height: 20,
                                        borderRadius: "4px",
                                        mr: 0.5,
                                        color: "#b45309",
                                        bgcolor: "#fef3c7",
                                        border: "1px solid #f59e0b55",
                                      }}
                                    />
                                  ) : (
                                    <Button
                                      size="small"
                                      onClick={() => makeDefault(record)}
                                      sx={{ ...actionBtnSx("#b45309"), mr: 0.5 }}
                                    >
                                      Set Default
                                    </Button>
                                  )
                                )}
                                <Button size="small" onClick={() => edit(record)} startIcon={<EditOutlinedIcon sx={{ fontSize: 14 }} />} sx={actionBtnSx(c2)}>
                                  Edit
                                </Button>
                                <Button
                                  size="small"
                                  onClick={() => dispatch(deleteMasterConfig({ module: activeModule, id: record._id }))}
                                  startIcon={<DeleteOutlineIcon sx={{ fontSize: 14 }} />}
                                  sx={actionBtnSx(status.rose)}
                                >
                                  Remove
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      ) : (
                        <TableRow>
                          <TableCell colSpan={config.columns.length + 3} align="center" sx={{ py: 7, border: 0 }}>
                            <Box sx={{ animation: `${popIn} .45s ${EASE}`, ...NO_MOTION }}>
                              <InboxOutlinedIcon sx={{ fontSize: 34, color: `${c2}88`, mb: 0.5 }} />
                              <Typography sx={{ color: muted, fontSize: 11.5 }}>
                                {allRecords.length ? "No records match your filters." : "No data yet — add one using the form on the left."}
                              </Typography>
                            </Box>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

MasterConfiguration.propTypes = {
  fixedModule: PropTypes.string,
  config: PropTypes.shape({
    title: PropTypes.string,
    fields: PropTypes.array,
    columns: PropTypes.array,
  }),
};
