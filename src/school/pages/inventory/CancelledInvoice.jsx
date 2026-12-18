import React, { useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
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

const PRIMARY_ORANGE = "#f05a28";
const PRIMARY_ORANGE_HOVER = "#d94b1c";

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
  "& .MuiButton-contained:not(.Mui-disabled):hover": { boxShadow: "0 3px 8px rgba(0,0,0,.18)", transform: "translateY(-1px)" },
  "& .MuiButton-outlined:hover": { boxShadow: "0 1px 4px rgba(0,0,0,.08)" },
  "& .MuiIconButton-root": { transition: "all .16s ease" },
  "& .MuiTableContainer-root": { borderRadius: "3px", borderColor: "#dbe0f0", boxShadow: "0 1px 2px rgba(15,23,42,.04)" },
  "& .MuiTableHead-root .MuiTableRow-root": { background: "linear-gradient(90deg, #eef2ff 0%, #ecfeff 100%)" },
  "& .MuiTableHead-root .MuiTableCell-root": {
    backgroundColor: "transparent",
    color: "#312e81",
    fontSize: 11.5,
    fontWeight: 600,
    borderBottom: "2px solid #c7d2fe",
    whiteSpace: "nowrap",
  },
  "& .MuiTableBody-root .MuiTableCell-root": { fontSize: 12, borderBottom: "1px solid #eef0f6" },
  "& .MuiTableBody-root .MuiTableRow-root": { transition: "background-color .15s ease" },
  "& .MuiTableBody-root .MuiTableRow-hover:hover": { backgroundColor: "#f1f5ff" },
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
const PAPER_SX = { ...PAGE_SX, borderRadius: "4px", borderTop: "3px solid #f05a28" };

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
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: "#eef1f8", minHeight: "100%", ...PAGE_SX }}>
      <Breadcrumbs sx={{ mb: 2, fontSize: 12 }}>
        <MuiLink component={RouterLink} underline="hover" color="inherit" to="/school">
          Home
        </MuiLink>
        <Typography color="text.primary" fontSize={12}>
          Cancelled Invoice
        </Typography>
      </Breadcrumbs>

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
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                border: "1px solid #d9d9d9",
                borderRadius: 0.5,
                px: 1.25,
                bgcolor: "#fff",
                height: 36,
              }}
            >
              <TextField
                type={startDate || startDateFocused ? "date" : "text"}
                placeholder="Start date"
                variant="standard"
                value={startDate}
                onFocus={() => setStartDateFocused(true)}
                onBlur={() => setStartDateFocused(false)}
                onChange={(e) => setStartDate(e.target.value)}
                InputProps={{ disableUnderline: true }}
                inputProps={{ "aria-label": "Start date", style: { fontSize: 12 } }}
                sx={{ flex: 1 }}
              />
              <Typography sx={{ mx: 0.75, color: "#999", fontSize: 11.5 }}>~</Typography>
              <TextField
                type={endDate || endDateFocused ? "date" : "text"}
                placeholder="End date"
                variant="standard"
                value={endDate}
                onFocus={() => setEndDateFocused(true)}
                onBlur={() => setEndDateFocused(false)}
                onChange={(e) => setEndDate(e.target.value)}
                InputProps={{ disableUnderline: true }}
                inputProps={{ "aria-label": "End date", style: { fontSize: 12 } }}
                sx={{ flex: 1 }}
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