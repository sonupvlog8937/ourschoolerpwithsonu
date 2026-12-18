import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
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
  Clear as ClearIcon,
  DeleteOutline as DeleteIcon,
  FilterAltOff as FilterOffIcon,
  InboxOutlined as InboxIcon,
  LibraryBooksOutlined as LibraryIcon,
  OpenInNew as OpenInNewIcon,
  Search as SearchIcon,
  WarningAmberOutlined as WarningIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearCurriculumPlanningNotice,
  deleteCurriculumPlanning,
  fetchCurriculumPlanning,
} from "../../../state/curriculumPlanningSlice";

/* ---------- Theme ---------- */
const ACCENT = "#ef5a29";
const INDIGO = "#4f46e5";
const R = "3px";
const RESOURCE = "resource-library";
const RESOURCE_TYPES = ["Document", "Video", "Link", "Image"];
const PALETTE = ["#4f46e5", "#0d9488", "#db2777", "#d97706", "#0284c7", "#16a34a", "#7c3aed", "#ef5a29"];
const colorFor = (str) =>
  PALETTE[[...String(str || "")].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % PALETTE.length];

const typeColors = {
  Document: "#2563eb",
  Video: "#9333ea",
  Link: "#059669",
  Image: "#ea580c",
};

const softChip = (color) => ({
  height: 22,
  fontSize: 11.5,
  fontWeight: 600,
  borderRadius: R,
  color,
  backgroundColor: `${color}14`,
  border: `1px solid ${color}33`,
  "& .MuiChip-label": { px: 1 },
});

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

const dialogPaperSx = {
  borderRadius: R,
  boxShadow: "0 12px 32px rgba(15, 23, 42, 0.18)",
  overflow: "hidden",
};

const gradientBar = "linear-gradient(90deg, #ef5a29, #db2777, #4f46e5, #0d9488)";

const FilterPill = ({ label, count, color, active, onClick }) => (
  <Box
    component="button"
    type="button"
    onClick={onClick}
    sx={{
      display: "inline-flex",
      alignItems: "center",
      gap: 0.75,
      px: 1.25,
      py: 0.5,
      fontSize: 12,
      fontWeight: 600,
      fontFamily: "inherit",
      cursor: "pointer",
      borderRadius: R,
      border: `1px solid ${active ? color : "#e2e8f0"}`,
      backgroundColor: active ? color : "#fff",
      color: active ? "#fff" : "#475569",
      transition: "all .15s ease",
      "&:hover": { borderColor: color, backgroundColor: active ? color : `${color}12` },
    }}
  >
    {label}
    <Box
      component="span"
      sx={{
        fontSize: 11,
        px: 0.6,
        borderRadius: "2px",
        backgroundColor: active ? "rgba(255,255,255,.25)" : `${color}1f`,
        color: active ? "#fff" : color,
      }}
    >
      {count}
    </Box>
  </Box>
);

const PersonCell = ({ name }) => {
  if (!name) return "-";
  const color = colorFor(name);
  return (
    <Stack direction="row" spacing={0.9} alignItems="center">
      <Box
        sx={{
          width: 22,
          height: 22,
          borderRadius: R,
          display: "grid",
          placeItems: "center",
          fontSize: 10.5,
          fontWeight: 700,
          color: "#fff",
          backgroundColor: color,
          flexShrink: 0,
        }}
      >
        {String(name).trim().charAt(0).toUpperCase()}
      </Box>
      <span>{name}</span>
    </Stack>
  );
};

export default function ResourceLibrary() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    loading = false,
    error = null,
    success = null,
  } = useSelector((state) => state.curriculumPlanning || {});

  const records = recordsByResource[RESOURCE] || [];
  const [typeFilter, setTypeFilter] = useState("");
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchCurriculumPlanning(RESOURCE));
  }, [dispatch]);

  const typeCounts = useMemo(() => {
    const result = { all: records.length };
    RESOURCE_TYPES.forEach((type) => {
      result[type] = records.filter((record) => (record.data?.type || "Document") === type).length;
    });
    return result;
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((record) => {
      if (typeFilter && (record.data?.type || "Document") !== typeFilter) return false;
      if (q) {
        const data = record.data || {};
        const hay = `${data.title || ""} ${data.description || ""} ${data.uploadedByName || ""} ${data.linkedTo || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [records, typeFilter, search]);

  const hasFilters = Boolean(typeFilter || search.trim());
  const clearFilters = () => {
    setTypeFilter("");
    setSearch("");
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    await dispatch(deleteCurriculumPlanning({ resource: RESOURCE, id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, backgroundColor: "#f1f5f9", minHeight: "calc(100vh - 64px)" }}>
      <Card
        elevation={0}
        sx={{
          borderRadius: R,
          border: "1px solid #e2e8f0",
          boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05)",
          backgroundColor: "#ffffff",
          overflow: "hidden",
        }}
      >
        <Box sx={{ height: 3, background: gradientBar }} />
        <CardContent sx={{ p: { xs: 1.75, md: 2.5 }, "&:last-child": { pb: { xs: 1.75, md: 2.5 } } }}>
          {/* Header */}
          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 2 }}>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: R,
                display: "grid",
                placeItems: "center",
                color: "#fff",
                background: `linear-gradient(135deg, #0d9488, ${INDIGO})`,
              }}
            >
              <LibraryIcon sx={{ fontSize: 18 }} />
            </Box>
            <Box>
              <Typography sx={{ color: "#1e293b", fontWeight: 700, fontSize: 14.5, lineHeight: 1.2 }}>
                Resource Library
              </Typography>
              <Typography sx={{ color: "#64748b", fontSize: 11.5 }}>
                Documents, videos, links and images linked to your curriculum
              </Typography>
            </Box>
          </Stack>

          {/* Search + type pills */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={1.5}
            alignItems={{ xs: "stretch", md: "center" }}
            justifyContent="space-between"
            sx={{ mb: 1.75 }}
          >
            <TextField
              size="small"
              placeholder="Search title, description, uploader..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ ...fieldSx, minWidth: { md: 300 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 17, color: "#94a3b8" }} />
                  </InputAdornment>
                ),
                endAdornment: search ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearch("")} edge="end">
                      <ClearIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
            />

            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <FilterPill label="All" count={typeCounts.all} color={INDIGO} active={typeFilter === ""} onClick={() => setTypeFilter("")} />
              {RESOURCE_TYPES.map((type) => (
                <FilterPill
                  key={type}
                  label={type}
                  count={typeCounts[type]}
                  color={typeColors[type]}
                  active={typeFilter === type}
                  onClick={() => setTypeFilter(type)}
                />
              ))}
              {hasFilters && (
                <Button
                  size="small"
                  onClick={clearFilters}
                  startIcon={<FilterOffIcon sx={{ fontSize: 15 }} />}
                  sx={{ textTransform: "none", fontSize: 12, color: "#64748b", borderRadius: R }}
                >
                  Clear
                </Button>
              )}
            </Stack>
          </Stack>

          {/* Table */}
          <TableContainer
            sx={{
              border: "1px solid #e2e8f0",
              borderRadius: R,
              overflowX: "auto",
              maxHeight: "calc(100vh - 290px)",
            }}
          >
            <Table size="small" stickyHeader sx={{ minWidth: 760 }}>
              <TableHead>
                <TableRow
                  sx={{
                    "& th": {
                      fontWeight: 700,
                      fontSize: 11.5,
                      letterSpacing: 0.3,
                      textTransform: "uppercase",
                      color: "#0f766e",
                      backgroundColor: "#f0fdfa",
                      py: 1,
                      borderBottom: "2px solid #0d9488",
                      whiteSpace: "nowrap",
                    },
                  }}
                >
                  <TableCell sx={{ width: 64 }}>S.No</TableCell>
                  <TableCell sx={{ width: "18%" }}>Title</TableCell>
                  <TableCell sx={{ width: "12%" }}>Type</TableCell>
                  <TableCell sx={{ width: "26%" }}>Description</TableCell>
                  <TableCell sx={{ width: "16%" }}>Uploaded By</TableCell>
                  <TableCell sx={{ width: "16%" }}>Linked To</TableCell>
                  <TableCell sx={{ width: 100 }}>Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 7 }}>
                      <CircularProgress size={26} sx={{ color: ACCENT }} />
                    </TableCell>
                  </TableRow>
                ) : filteredRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 7, borderBottom: "none" }}>
                      <Stack alignItems="center" spacing={1}>
                        <Box
                          sx={{
                            width: 52,
                            height: 52,
                            borderRadius: R,
                            display: "grid",
                            placeItems: "center",
                            backgroundColor: "#0d948814",
                          }}
                        >
                          <InboxIcon sx={{ fontSize: 30, color: "#0d9488" }} />
                        </Box>
                        <Typography sx={{ color: "#64748b", fontSize: 12.5 }}>
                          {hasFilters ? "No matching resources" : "No Data"}
                        </Typography>
                        {hasFilters && (
                          <Button size="small" onClick={clearFilters} sx={{ textTransform: "none", fontSize: 12 }}>
                            Clear filters
                          </Button>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRecords.map((record, index) => {
                    const data = record.data || {};
                    const type = data.type || "Document";
                    const color = typeColors[type] || typeColors.Document;

                    return (
                      <TableRow
                        key={record._id || index}
                        hover
                        sx={{
                          transition: "background-color .15s ease",
                          "&:nth-of-type(even)": { backgroundColor: "#fafffe" },
                          "&:hover": { backgroundColor: "#f0fdfa !important" },
                          "& td": {
                            fontSize: 12.5,
                            color: "#1e293b",
                            py: 1,
                            borderBottom: "1px solid #f1f5f9",
                          },
                        }}
                      >
                        <TableCell sx={{ color: "#94a3b8 !important" }}>{index + 1}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{data.title || "-"}</TableCell>
                        <TableCell>
                          <Chip label={type} size="small" sx={softChip(color)} />
                        </TableCell>
                        <TableCell sx={{ color: "#475569 !important" }}>{data.description || "-"}</TableCell>
                        <TableCell>
                          <PersonCell name={data.uploadedByName} />
                        </TableCell>
                        <TableCell sx={{ color: "#475569 !important" }}>{data.linkedTo || "-"}</TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.25}>
                            {data.url && (
                              <Tooltip title="Open Resource">
                                <IconButton
                                  size="small"
                                  component="a"
                                  href={data.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  sx={{ color: "#0d9488", borderRadius: R, "&:hover": { backgroundColor: "#0d948814" } }}
                                >
                                  <OpenInNewIcon sx={{ fontSize: 17 }} />
                                </IconButton>
                              </Tooltip>
                            )}
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                onClick={() => setDeleteTarget(record)}
                                sx={{ color: "#dc2626", borderRadius: R, "&:hover": { backgroundColor: "#dc262614" } }}
                              >
                                <DeleteIcon sx={{ fontSize: 17 }} />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {!loading && records.length > 0 && (
            <Typography sx={{ mt: 1, fontSize: 11.5, color: "#94a3b8" }}>
              Showing {filteredRecords.length} of {records.length} resources
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: dialogPaperSx }}
      >
        <DialogTitle sx={{ fontSize: 14.5, fontWeight: 700, display: "flex", alignItems: "center", gap: 1.25 }}>
          <Box
            sx={{
              width: 30,
              height: 30,
              borderRadius: R,
              display: "grid",
              placeItems: "center",
              backgroundColor: "#dc262614",
              color: "#dc2626",
            }}
          >
            <WarningIcon sx={{ fontSize: 18 }} />
          </Box>
          Delete Resource
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 12.5, color: "#475569" }}>
            Are you sure you want to delete{" "}
            <strong>{deleteTarget?.data?.title || "this resource"}</strong>? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button variant="outlined" onClick={() => setDeleteTarget(null)} sx={outlineBtnSx}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            sx={{ textTransform: "none", boxShadow: "none", fontSize: 12, fontWeight: 600, borderRadius: R }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notifications */}
      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearCurriculumPlanningNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => dispatch(clearCurriculumPlanningNotice())}
          variant="filled"
          sx={{ borderRadius: R, fontSize: 12.5 }}
        >
          {error}
        </Alert>
      </Snackbar>

      <Snackbar
        open={Boolean(success)}
        autoHideDuration={3000}
        onClose={() => dispatch(clearCurriculumPlanningNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="success"
          onClose={() => dispatch(clearCurriculumPlanningNotice())}
          variant="filled"
          sx={{ borderRadius: R, fontSize: 12.5 }}
        >
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}