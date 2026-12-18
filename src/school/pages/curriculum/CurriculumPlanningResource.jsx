import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Snackbar,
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
  Close as CloseIcon,
  Delete,
  InboxOutlined as InboxIcon,
  Refresh,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import {
  clearCurriculumPlanningNotice,
  createCurriculumPlanning,
  deleteCurriculumPlanning,
  fetchCurriculumPlanning,
} from "../../../state/curriculumPlanningSlice";

/* ---------- Theme ---------- */
const ACCENT = "#ef5a29";
const ACCENT_HOVER = "#d9481a";
const INDIGO = "#4f46e5";
const R = "3px";
const SUMMARY_COLORS = ["#4f46e5", "#0d9488", "#db2777", "#d97706", "#0284c7", "#16a34a"];
const gradientBar = "linear-gradient(90deg, #ef5a29, #db2777, #4f46e5, #0d9488)";

const titles = {
  frameworks: "Frameworks",
  "curriculum-maps": "Curriculum Maps",
  "resource-library": "Resource Library",
  "review-dashboard": "Review Dashboard",
};

const fields = {
  frameworks: ["name", "description", "status"],
  "curriculum-maps": ["grade", "subject", "mapName", "status"],
  "resource-library": ["title", "type", "category", "status"],
  "review-dashboard": ["reviewName", "department", "status"],
};

const pretty = (value) => value.replace(/([A-Z])/g, " $1").replace(/^./, (char) => char.toUpperCase());

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    fontSize: 12.5,
    backgroundColor: "#fff",
    transition: "box-shadow .15s ease",
    "& .MuiOutlinedInput-notchedOutline": { borderColor: "#cbd5e1" },
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94a3b8" },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: ACCENT, borderWidth: 1 },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${ACCENT}22` },
  },
  "& .MuiInputLabel-root": { fontSize: 12.5 },
  "& .MuiInputLabel-root.Mui-focused": { color: ACCENT },
};

const primaryBtnSx = {
  backgroundColor: ACCENT,
  textTransform: "none",
  fontWeight: 600,
  fontSize: 12,
  borderRadius: R,
  px: 1.75,
  py: 0.6,
  boxShadow: "none",
  transition: "all .15s ease",
  "&:hover": { backgroundColor: ACCENT_HOVER, boxShadow: `0 3px 8px ${ACCENT}55` },
};

const outlineBtnSx = {
  textTransform: "none",
  fontSize: 12,
  fontWeight: 500,
  borderColor: "#cbd5e1",
  color: "#475569",
  borderRadius: R,
  px: 1.75,
  "&:hover": { borderColor: "#94a3b8", backgroundColor: "#f8fafc" },
};

export default function CurriculumPlanningResource({ fixedResource }) {
  const params = useParams();
  const resource = fixedResource || params.resource || "frameworks";
  const dispatch = useDispatch();
  const { records = [], summary = {}, loading = false, saving = false, error = null, success = null } = useSelector((state) => state.curriculumPlanning || {});
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({});

  const list = useMemo(() => fields[resource] || fields.frameworks, [resource]);

  useEffect(() => {
    dispatch(fetchCurriculumPlanning(resource));
  }, [dispatch, resource]);

  const save = () => {
    dispatch(createCurriculumPlanning({ resource, data: form }));
    setForm({});
    setOpen(false);
  };

  const closeDialog = () => {
    setOpen(false);
    setForm({});
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, background: "#f1f5f9", minHeight: "calc(100vh - 64px)" }}>
      <Card
        elevation={0}
        sx={{
          maxWidth: 1260,
          mx: "auto",
          borderRadius: R,
          border: "1px solid #e2e8f0",
          boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05)",
          overflow: "hidden",
        }}
      >
        <Box sx={{ height: 3, background: gradientBar }} />
        <CardContent sx={{ p: { xs: 1.75, md: 2.5 }, "&:last-child": { pb: { xs: 1.75, md: 2.5 } } }}>
          <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} gap={1.5}>
            <Typography sx={{ color: "#1e293b", fontWeight: 700, fontSize: 14.5 }}>
              {titles[resource] || "Curriculum Planning"}
            </Typography>
            <Stack direction="row" gap={1}>
              <Button
                startIcon={<Refresh sx={{ fontSize: 16 }} />}
                onClick={() => dispatch(fetchCurriculumPlanning(resource))}
                sx={{ ...outlineBtnSx, border: "1px solid #cbd5e1" }}
              >
                Refresh
              </Button>
              <Button variant="contained" startIcon={<Add sx={{ fontSize: 16 }} />} onClick={() => setOpen(true)} sx={primaryBtnSx}>
                Add
              </Button>
            </Stack>
          </Stack>

          {Object.keys(summary || {}).length > 0 && (
            <Stack direction={{ xs: "column", sm: "row" }} gap={1.5} sx={{ mt: 2 }}>
              {Object.entries(summary || {}).map(([key, value], i) => {
                const color = SUMMARY_COLORS[i % SUMMARY_COLORS.length];
                return (
                  <Box
                    key={key}
                    sx={{
                      flex: 1,
                      p: 1.5,
                      borderRadius: R,
                      backgroundColor: `${color}0d`,
                      border: `1px solid ${color}26`,
                      borderLeft: `3px solid ${color}`,
                      transition: "transform .15s ease",
                      "&:hover": { transform: "translateY(-2px)" },
                    }}
                  >
                    <Typography sx={{ fontSize: 11.5, color: "#64748b", fontWeight: 500 }}>{pretty(key)}</Typography>
                    <Typography sx={{ fontSize: 20, fontWeight: 700, color, lineHeight: 1.2 }}>{value}</Typography>
                  </Box>
                );
              })}
            </Stack>
          )}

          <TableContainer
            sx={{
              mt: 2,
              border: "1px solid #e2e8f0",
              borderRadius: R,
              overflowX: "auto",
              maxHeight: "calc(100vh - 300px)",
              minHeight: 200,
            }}
          >
            {loading ? (
              <Box sx={{ display: "grid", placeItems: "center", minHeight: 220 }}>
                <CircularProgress size={26} sx={{ color: ACCENT }} />
              </Box>
            ) : (
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow
                    sx={{
                      "& th": {
                        fontWeight: 700,
                        fontSize: 11.5,
                        letterSpacing: 0.3,
                        textTransform: "uppercase",
                        color: "#4338ca",
                        backgroundColor: "#eef2ff",
                        py: 1,
                        borderBottom: `2px solid ${INDIGO}`,
                        whiteSpace: "nowrap",
                      },
                    }}
                  >
                    <TableCell sx={{ width: 64 }}>S.No</TableCell>
                    {list.map((field) => (
                      <TableCell key={field}>{pretty(field)}</TableCell>
                    ))}
                    <TableCell sx={{ width: 80 }}>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {records.length ? (
                    records.map((record, index) => (
                      <TableRow
                        key={record._id || `${resource}-${index}`}
                        hover
                        sx={{
                          transition: "background-color .15s ease",
                          "&:nth-of-type(even)": { backgroundColor: "#fafbff" },
                          "&:hover": { backgroundColor: "#fff7ed !important" },
                          "& td": { fontSize: 12.5, color: "#1e293b", py: 1, borderBottom: "1px solid #f1f5f9" },
                        }}
                      >
                        <TableCell sx={{ color: "#94a3b8 !important" }}>{index + 1}</TableCell>
                        {list.map((field) => (
                          <TableCell key={`${field}-${record._id || index}`}>
                            {String(record.data?.[field] ?? record[field] ?? "-")}
                          </TableCell>
                        ))}
                        <TableCell>
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              onClick={() => dispatch(deleteCurriculumPlanning({ resource, id: record._id }))}
                              sx={{ color: "#dc2626", borderRadius: R, "&:hover": { backgroundColor: "#dc262614" } }}
                            >
                              <Delete sx={{ fontSize: 17 }} />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={list.length + 2} align="center" sx={{ py: 7, borderBottom: "none" }}>
                        <Stack alignItems="center" spacing={1}>
                          <Box
                            sx={{
                              width: 52,
                              height: 52,
                              borderRadius: R,
                              display: "grid",
                              placeItems: "center",
                              backgroundColor: `${INDIGO}14`,
                            }}
                          >
                            <InboxIcon sx={{ fontSize: 30, color: INDIGO }} />
                          </Box>
                          <Typography sx={{ color: "#64748b", fontSize: 12.5 }}>
                            No {titles[resource] || "Curriculum Planning"} records found.
                          </Typography>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </TableContainer>
        </CardContent>
      </Card>

      <Dialog
        open={open}
        onClose={closeDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: R, boxShadow: "0 12px 32px rgba(15, 23, 42, 0.18)", overflow: "hidden" } }}
      >
        <Box sx={{ height: 3, background: gradientBar }} />
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            py: 1.5,
            px: 2.5,
            fontSize: 14.5,
            fontWeight: 700,
            color: "#1e293b",
            backgroundColor: "#f8fafc",
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          Add {titles[resource] || "Curriculum Planning"}
          <IconButton size="small" onClick={closeDialog} sx={{ color: "#64748b", borderRadius: R }}>
            <CloseIcon sx={{ fontSize: 17 }} />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ px: 2.5, pb: 1.5 }}>
          <Stack spacing={2} sx={{ mt: 2.5 }}>
            {list.map((field, i) => (
              <TextField
                key={field}
                label={pretty(field)}
                value={form[field] || ""}
                onChange={(event) => setForm((prev) => ({ ...prev, [field]: event.target.value }))}
                fullWidth
                size="small"
                autoFocus={i === 0}
                sx={fieldSx}
              />
            ))}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, py: 1.5, gap: 1, borderTop: "1px solid #e2e8f0", backgroundColor: "#f8fafc" }}>
          <Button variant="outlined" onClick={closeDialog} sx={{ ...outlineBtnSx, backgroundColor: "#fff" }}>
            Cancel
          </Button>
          <Button variant="contained" onClick={save} disabled={saving} sx={primaryBtnSx}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(error)} autoHideDuration={4000} onClose={() => dispatch(clearCurriculumPlanningNotice())}>
        <Alert severity="error" variant="filled" onClose={() => dispatch(clearCurriculumPlanningNotice())} sx={{ borderRadius: R, fontSize: 12.5 }}>
          {error}
        </Alert>
      </Snackbar>
      <Snackbar open={Boolean(success)} autoHideDuration={3000} onClose={() => dispatch(clearCurriculumPlanningNotice())}>
        <Alert severity="success" variant="filled" onClose={() => dispatch(clearCurriculumPlanningNotice())} sx={{ borderRadius: R, fontSize: 12.5 }}>
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}

CurriculumPlanningResource.propTypes = {
  fixedResource: PropTypes.string,
};