import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Link as MuiLink,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { InboxOutlined } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import { clearInventoryNotice, fetchInventory } from "../../../state/inventorySlice";

const PRIMARY_ORANGE = "#dc2626";
const PRIMARY_ORANGE_HOVER = "#b91c1c";

const formatIsoDate = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toISOString().slice(0, 10);
};

// ---- UI theme (compact fonts, small radius, multi-colour accents) ----
const PAGE_SX = {
  fontSize: 12,
  "& .MuiOutlinedInput-root": {
    fontSize: 12,
    borderRadius: "3px",
    backgroundColor: "#fff",
    transition: "box-shadow .18s ease, border-color .18s ease",
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#818cf8" },
    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(79,70,229,.14)" },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#4f46e5", borderWidth: 1 },
  },
  "& .MuiInputBase-input": { fontSize: 12 },
  "& .MuiInputBase-input::placeholder": { fontSize: 12, opacity: 0.6 },
  "& .MuiSelect-select": { fontSize: 12 },
  "& .MuiFormHelperText-root": { fontSize: 11, marginLeft: "2px" },
  "& .MuiButton-root": { borderRadius: "3px", transition: "all .16s ease" },
  "& .MuiButton-contained:not(.Mui-disabled)": { backgroundImage: "linear-gradient(135deg, #dc2626 0%, #7c3aed 100%)", color: "#fff", boxShadow: "0 2px 6px rgba(15,23,42,.14)" },
  "& .MuiButton-contained:not(.Mui-disabled):hover": { backgroundImage: "linear-gradient(135deg, #b91c1c 0%, #6d28d9 100%)", boxShadow: "0 4px 12px rgba(15,23,42,.22)", transform: "translateY(-1px)" },
  "& .MuiButton-outlined:hover": { boxShadow: "0 1px 4px rgba(0,0,0,.08)" },
  "& .MuiIconButton-root": { transition: "all .16s ease" },
  "& .MuiTableContainer-root": { borderRadius: "3px", borderColor: "#dbe0f0", boxShadow: "0 1px 2px rgba(15,23,42,.04)" },
  "& .MuiTableHead-root .MuiTableRow-root": { background: "linear-gradient(90deg, #dc2626 0%, #7c3aed 100%) !important" },
  "& .MuiTableHead-root .MuiTableCell-root": {
    backgroundColor: "transparent !important",
    color: "#ffffff !important",
    fontSize: 11.5,
    fontWeight: 700,
    borderBottom: "none",
    whiteSpace: "nowrap",
  },
  "& .MuiTableHead-root .MuiTableCell-root svg": { color: "#ffffff !important" },
  "& .MuiTableHead-root .MuiCheckbox-root": { color: "#ffffff !important" },
  "& .MuiTableBody-root .MuiTableCell-root": { fontSize: 12, borderBottom: "1px solid #eef0f6" },
  "& .MuiTableBody-root .MuiTableRow-root": { transition: "background-color .15s ease" },
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#fef2f2" },
  "& .MuiTableBody-root .MuiTableRow-hover:hover": { backgroundColor: "#fef2f2", filter: "brightness(0.98)" },
  "& .MuiDivider-root": { borderColor: "#e2e8f0" },
  "& .MuiChip-root": { borderRadius: "3px", fontSize: 11 },
  "& .MuiPaginationItem-root": { borderRadius: "3px", fontSize: 11.5, transition: "all .15s ease" },
  "& .MuiSwitch-root .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#10b981", opacity: 1 },
  "& .MuiAlert-root": { borderRadius: "3px", fontSize: 12 },
  "& .MuiBreadcrumbs-root": { fontSize: 12 },
  "& .MuiBreadcrumbs-li a": { color: "#0284c7" },
  "& .MuiBreadcrumbs-li:last-of-type .MuiTypography-root": { color: "#4f46e5", fontWeight: 600 },
  "& .MuiDialogTitle-root": { fontSize: 14, fontWeight: 600, color: "#1e1b4b" },
  "& .MuiDialogActions-root": { backgroundColor: "#f8fafc", borderTop: "1px solid #e2e8f0" },
};
const PAPER_SX = { ...PAGE_SX, borderRadius: "4px", borderTop: "3px solid #dc2626" };

export default function CancelledInvoice() {
  const dispatch = useDispatch();
  const { records, loading, error, success } = useSelector((state) => state.inventory);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [invoiceNo, setInvoiceNo] = useState("");
  const [startDateFocused, setStartDateFocused] = useState(false);
  const [endDateFocused, setEndDateFocused] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    setHasSearched(true);
    dispatch(
      fetchInventory({
        resource: "cancelled-invoice",
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        invoiceNo: invoiceNo.trim() || undefined,
      })
    );
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, background: "linear-gradient(135deg, #fef2f2 0%, #fdf2f8 55%, #f5f3ff 100%)", minHeight: "100%", ...PAGE_SX }}>

      <Card sx={{ borderTop: "3px solid #4f46e5", borderRadius: 0.5, boxShadow: "0 1px 3px rgba(15,23,42,.08)" }}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Typography sx={{ color: "#4f46e5", fontWeight: 600, fontSize: 14, mb: 2.5 }}>
            CANCELLED INVOICE LIST
          </Typography>

          <Box
            component="form"
            onSubmit={handleSearch}
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1.4fr 1fr 1fr" },
              gap: 2,
              mb: 2.5,
              alignItems: "center",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
              <TextField
                size="small"
                type="date"
                label="Start Date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                inputProps={{
                  "aria-label": "Start Date",
                  onClick: (e) => {
                    try { e.currentTarget.showPicker?.(); } catch {}
                  },
                  style: { fontSize: 12, cursor: "pointer" },
                }}
                sx={{ flex: 1, "& .MuiOutlinedInput-root": { height: 36, fontSize: 12, cursor: "pointer" } }}
              />
              <Typography sx={{ color: "#999", fontSize: 11.5 }}>~</Typography>
              <TextField
                size="small"
                type="date"
                label="End Date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                inputProps={{
                  "aria-label": "End Date",
                  min: startDate || undefined,
                  onClick: (e) => {
                    try { e.currentTarget.showPicker?.(); } catch {}
                  },
                  style: { fontSize: 12, cursor: "pointer" },
                }}
                sx={{ flex: 1, "& .MuiOutlinedInput-root": { height: 36, fontSize: 12, cursor: "pointer" } }}
              />
            </Box>

            <TextField
              size="small"
              placeholder="Enter Invoice No"
              value={invoiceNo}
              onChange={(e) => setInvoiceNo(e.target.value)}
              sx={{ "& .MuiInputBase-root": { height: 36, fontSize: 12 } }}
            />

            <Button
              type="submit"
              variant="contained"
              sx={{
                bgcolor: PRIMARY_ORANGE,
                "&:hover": { bgcolor: PRIMARY_ORANGE_HOVER },
                height: 36,
                textTransform: "none",
                fontWeight: 600,
                fontSize: 12,
                boxShadow: "none",
              }}
            >
              Search
            </Button>
          </Box>

          <TableContainer sx={{ border: "1px solid #ececec", borderRadius: 0.5 }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: "#fafafa" }}>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Student Name</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Class</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Invoice No</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Amount</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Deleted By</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Date</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Description</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                      <CircularProgress size={26} sx={{ color: "#4f46e5" }} />
                    </TableCell>
                  </TableRow>
                ) : !hasSearched || records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6, color: "#9e9e9e" }}>
                      <InboxOutlined sx={{ fontSize: 38, color: "#cfd8dc", mb: 0.5 }} />
                      <Typography fontSize={12}>No Data</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  records.map((row) => {
                    const d = row.data || row;
                    return (
                      <TableRow key={row._id} hover sx={{ "& td": { fontSize: 12, py: 1 } }}>
                        <TableCell>{d.studentName || "-"}</TableCell>
                        <TableCell>{d.className || "-"}</TableCell>
                        <TableCell>{d.invoiceNo || d.billNo || "-"}</TableCell>
                        <TableCell>{d.amount ?? d.totalAmount ?? 0}</TableCell>
                        <TableCell>{d.deletedBy || "-"}</TableCell>
                        <TableCell>{formatIsoDate(d.date || row.createdAt)}</TableCell>
                        <TableCell>{d.description || ""}</TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearInventoryNotice())}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          severity={error ? "error" : "success"}
          onClose={() => dispatch(clearInventoryNotice())}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}