import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Link as MuiLink,
  Snackbar,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Close, InboxOutlined } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  clearAccountNotice,
  createCategory,
  deleteAccount,
  fetchCategories,
  updateCategory,
  updateCategoryStatus,
} from "../../../state/accountSlice";

const PRIMARY_ORANGE = "#f05a28";
const PRIMARY_ORANGE_HOVER = "#d94b1c";

const HEADER = "linear-gradient(90deg, #4f46e5, #7c3aed, #db2777)";

// Colorful compact look: small font, low radius
const accountUi = (outer) =>
  createTheme(outer, {
    shape: { borderRadius: 3 },
    palette: { primary: { main: "#4f46e5", light: "#818cf8", dark: "#3730a3" } },
    typography: { body1: { fontSize: "0.8125rem" }, body2: { fontSize: "0.75rem" } },
    components: {
      MuiCard: { styleOverrides: { root: { "&&": { borderTop: "3px solid #7c3aed", boxShadow: "0 4px 18px rgba(79,70,229,0.08)" } } } },
      MuiButton: {
        styleOverrides: {
          root: { "&&": { fontSize: 12, borderRadius: 3, textTransform: "none", transition: "all .18s" } },
          containedPrimary: {
            "&&": { backgroundImage: "linear-gradient(90deg, #f05a28, #db2777)" },
            "&&:hover": { filter: "brightness(1.08)" },
            "&&.Mui-disabled": { opacity: 0.6, color: "#fff" },
          },
        },
      },
      MuiOutlinedInput: { styleOverrides: { root: { "&&": { fontSize: 12.5, borderRadius: 3 } } } },
      MuiMenuItem: { styleOverrides: { root: { fontSize: 12.5 } } },
      MuiTableHead: { styleOverrides: { root: { "&& tr": { backgroundImage: HEADER, backgroundColor: "#4f46e5" } } } },
      MuiTableCell: {
        styleOverrides: {
          root: { "&&": { fontSize: 12, paddingTop: 6, paddingBottom: 6 } },
          head: { "&&": { color: "#fff", backgroundColor: "transparent" }, "&& *": { color: "#fff" } },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            "tbody &:nth-of-type(even)": { backgroundColor: "#f5f3ff" },
            "tbody &.MuiTableRow-hover:hover": { backgroundColor: "#fdf2f8" },
          },
        },
      },
      MuiChip: { styleOverrides: { root: { "&&": { borderRadius: 3, fontSize: 11 } } } },
      MuiDialog: { styleOverrides: { paper: { "&&": { borderRadius: 6 } } } },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            "&&": { backgroundImage: HEADER, color: "#fff", fontSize: 14, padding: "10px 16px" },
            "&& .MuiTypography-root, && .MuiIconButton-root": { color: "#fff" },
          },
        },
      },
    },
  });

export default function CategoryManager({ resource, label }) {
  const dispatch = useDispatch();
  const { records, loading, saving, error, success } = useSelector((state) => state.account);

  const [categoryName, setCategoryName] = useState("");
  const [nameError, setNameError] = useState("");
  const [editingRecord, setEditingRecord] = useState(null);
  const [viewStatus, setViewStatus] = useState("Active"); // "Active" | "Inactive"
  const [deleteTarget, setDeleteTarget] = useState(null);

  const upperLabel = label.toUpperCase();

  useEffect(() => {
    setEditingRecord(null);
    setCategoryName("");
    setNameError("");
    dispatch(fetchCategories({ resource, status: viewStatus }));
  }, [dispatch, resource, viewStatus]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = categoryName.trim();
    if (!trimmed) {
      setNameError(`${label} Name is required`);
      return;
    }
    setNameError("");

    if (editingRecord) {
      const res = await dispatch(
        updateCategory({
          resource,
          id: editingRecord._id,
          name: trimmed,
          status: editingRecord.status || "Active",
        })
      );
      if (updateCategory.fulfilled.match(res)) {
        setEditingRecord(null);
        setCategoryName("");
      }
    } else {
      const res = await dispatch(createCategory({ resource, name: trimmed }));
      if (createCategory.fulfilled.match(res)) {
        setCategoryName("");
        if (viewStatus !== "Active") {
          setViewStatus("Active");
        }
      }
    }
  };

  const handleEdit = (record) => {
    const name = record.data?.name || record.data?.head || record.data?.categoryName || "";
    setEditingRecord(record);
    setCategoryName(name);
    setNameError("");
  };

  const handleCancelEdit = () => {
    setEditingRecord(null);
    setCategoryName("");
    setNameError("");
  };

  const handleToggleStatus = async (record) => {
    const nextStatus = (record.status || "Active") === "Active" ? "Inactive" : "Active";
    await dispatch(updateCategoryStatus({ resource, id: record._id, status: nextStatus }));
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    await dispatch(deleteAccount({ resource, id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  return (
    <ThemeProvider theme={accountUi}>
      <Box sx={{ p: { xs: 2, md: 3 }, background: "linear-gradient(135deg, #eef2ff, #fdf2f8 55%, #ecfeff)", minHeight: "calc(100vh - 64px)" }}>
        {/* Breadcrumb */}
        <Breadcrumbs separator="/" aria-label="breadcrumb" sx={{ mb: 2, fontSize: 12, color: "text.secondary" }}>
          <MuiLink component={RouterLink} underline="hover" color="inherit" to="/school/dashboard">
            Home
          </MuiLink>
          <Typography color="text.secondary" fontSize={12}>
            Accounts
          </Typography>
          <Typography color="text.primary" fontWeight={600} fontSize={12}>
            {label}
          </Typography>
        </Breadcrumbs>

        {/* Two-Column Layout */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "310px 1fr" },
            gap: 2.5,
            alignItems: "start",
          }}
        >
          {/* Left Card: ADD <CATEGORY> */}
          <Card elevation={0} sx={{ border: "1px solid #e0e7ff", borderRadius: 1, backgroundColor: "#fff" }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography sx={{ fontWeight: 700, fontSize: 13.5, color: "#4f46e5", mb: 2.5, letterSpacing: 0.2 }}>
                {editingRecord ? `EDIT ${upperLabel}` : `ADD ${upperLabel}`}
              </Typography>

              <form onSubmit={handleSubmit}>
                <Box sx={{ mb: 3 }}>
                  <Typography fontSize={12} fontWeight={500} color="#3730a3" mb={0.75}>
                    <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                    {label} Name
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder={`${label} Name`}
                    value={categoryName}
                    onChange={(e) => {
                      setCategoryName(e.target.value);
                      if (nameError) setNameError("");
                    }}
                    error={Boolean(nameError)}
                    helperText={nameError}
                    sx={{ "& .MuiOutlinedInput-root": { fontSize: 12.5, borderRadius: 1 } }}
                  />
                </Box>

                <Divider sx={{ mb: 2 }} />

                <Stack direction="row" justifyContent="flex-end" spacing={1}>
                  {editingRecord ? (
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={handleCancelEdit}
                      disabled={saving}
                      sx={{ textTransform: "none", color: "#3730a3", borderColor: "#c7d2fe" }}
                    >
                      Cancel
                    </Button>
                  ) : null}
                  <Button
                    type="submit"
                    variant="contained"
                    size="small"
                    disabled={saving}
                    sx={{
                      px: 2.5,
                      height: 34,
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: 12,
                      borderRadius: 1,
                      backgroundColor: PRIMARY_ORANGE,
                      boxShadow: "none",
                      "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
                    }}
                  >
                    {saving ? "Saving..." : editingRecord ? "Update" : "Submit"}
                  </Button>
                </Stack>
              </form>
            </CardContent>
          </Card>

          {/* Right Card: <CATEGORY> LIST */}
          <Card elevation={0} sx={{ border: "1px solid #e0e7ff", borderRadius: 1, backgroundColor: "#fff" }}>
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2.5 }}>
                <Typography sx={{ fontWeight: 700, fontSize: 13.5, color: "#4f46e5", letterSpacing: 0.2 }}>
                  {upperLabel}
                </Typography>

                <Button
                  variant="contained"
                  size="small"
                  onClick={() => setViewStatus((prev) => (prev === "Active" ? "Inactive" : "Active"))}
                  sx={{
                    px: 2.25,
                    height: 34,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: 12,
                    borderRadius: 1,
                    backgroundColor: PRIMARY_ORANGE,
                    boxShadow: "none",
                    "&:hover": { backgroundColor: PRIMARY_ORANGE_HOVER, boxShadow: "none" },
                  }}
                >
                  {viewStatus === "Active" ? "Inactive" : "Active"}
                </Button>
              </Stack>

              <TableContainer sx={{ border: "1px solid #e0e7ff", borderRadius: 1 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#eef2ff" }}>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.4, borderRight: "1px solid #e0e7ff", width: 85 }}>
                        S.no
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.4, borderRight: "1px solid #e0e7ff" }}>
                        Head
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.4, borderRight: "1px solid #e0e7ff", width: 120 }}>
                        Status
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#3730a3", py: 1.4, width: 190 }}>
                        Action
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={4} align="center" sx={{ py: 7 }}>
                          <CircularProgress size={26} sx={{ color: PRIMARY_ORANGE }} />
                        </TableCell>
                      </TableRow>
                    ) : records.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} align="center" sx={{ py: 7 }}>
                          <Stack alignItems="center" spacing={1} sx={{ color: "#9ca3af" }}>
                            <InboxOutlined sx={{ fontSize: 42, color: "#c7d2fe" }} />
                            <Typography fontSize={12} color="#9ca3af">
                              No Data
                            </Typography>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ) : (
                      records.map((rec, idx) => {
                        const headName = rec.data?.name || rec.data?.head || rec.data?.categoryName || "-";
                        const isActive = (rec.status || "Active") === "Active";
                        return (
                          <TableRow key={rec._id} hover>
                            <TableCell sx={{ fontSize: 12, color: "#4b5563" }}>{idx + 1}</TableCell>
                            <TableCell sx={{ fontSize: 12, fontWeight: 500, color: "#111827" }}>
                              {headName}
                            </TableCell>
                            <TableCell>
                              <Switch
                                size="small"
                                checked={isActive}
                                onChange={() => handleToggleStatus(rec)}
                                sx={{
                                  "& .MuiSwitch-switchBase.Mui-checked": { color: "#fff" },
                                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                                    backgroundColor: PRIMARY_ORANGE,
                                    opacity: 1,
                                  },
                                }}
                              />
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" spacing={1} alignItems="center">
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() => handleEdit(rec)}
                                  sx={{
                                    minWidth: 0,
                                    px: 1.25,
                                    py: 0.25,
                                    fontSize: 12,
                                    textTransform: "none",
                                    color: "#2563eb",
                                    borderColor: "#93c5fd",
                                    "&:hover": { borderColor: "#2563eb", backgroundColor: "#eff6ff" },
                                  }}
                                >
                                  Edit
                                </Button>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  startIcon={<Close sx={{ fontSize: "13px !important" }} />}
                                  onClick={() => setDeleteTarget(rec)}
                                  sx={{
                                    minWidth: 0,
                                    px: 1.25,
                                    py: 0.25,
                                    fontSize: 12,
                                    textTransform: "none",
                                    color: "#ef4444",
                                    borderColor: "#fca5a5",
                                    "&:hover": { borderColor: "#ef4444", backgroundColor: "#fef2f2" },
                                  }}
                                >
                                  Remove
                                </Button>
                              </Stack>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Box>

        {/* Delete Confirmation Dialog */}
        <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
          <DialogTitle fontSize={15} fontWeight={600}>
            Remove {label}?
          </DialogTitle>
          <DialogContent>
            <Typography fontSize={12.5} color="text.secondary">
              Are you sure you want to remove{" "}
              <strong>{deleteTarget?.data?.name || deleteTarget?.data?.head || "this category"}</strong>?
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 2.5, pb: 2 }}>
            <Button onClick={() => setDeleteTarget(null)} sx={{ textTransform: "none" }}>
              Cancel
            </Button>
            <Button variant="contained" color="error" onClick={handleDeleteConfirm} sx={{ textTransform: "none" }}>
              Remove
            </Button>
          </DialogActions>
        </Dialog>

        {/* Notifications */}
        <Snackbar
          open={Boolean(error || success)}
          autoHideDuration={4000}
          onClose={() => dispatch(clearAccountNotice())}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert
            severity={error ? "error" : "success"}
            onClose={() => dispatch(clearAccountNotice())}
            variant="filled"
          >
            {error || success}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}

CategoryManager.propTypes = {
  resource: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
};