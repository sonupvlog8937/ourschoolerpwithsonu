import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert, Box, Button, Checkbox, Chip, CircularProgress, Dialog, DialogActions,
  DialogContent, DialogTitle, Divider, Grid, IconButton, MenuItem, Stack, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import {
  CalendarMonth, Close, Download, Inventory2, Payment, Print, ReceiptLong,
  Tune, WarningAmber,
} from "@mui/icons-material";
import * as XLSX from "xlsx";

const PAYMENT_MODES = ["Cash", "UPI", "Bank Transfer", "Cheque", "Card", "DD"];

const inr = (v) => `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const fmtDate = (d) => {
  if (!d) return "-";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "-";
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  return `${dd}-${mm}-${dt.getFullYear()}`;
};

const toIsoDate = (d) => {
  const dt = d ? new Date(d) : new Date();
  if (Number.isNaN(dt.getTime())) return new Date().toISOString().slice(0, 10);
  return dt.toISOString().slice(0, 10);
};

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "6px",
    fontSize: "11.5px",
    bgcolor: "#fff",
    "& input": { py: "7px", fontSize: "11.5px" },
    "& .MuiSelect-select": { py: "7px", fontSize: "11.5px" },
  },
  "& .MuiInputLabel-root": { fontSize: "11.5px" },
};

function openPrintWindow(title, bodyHtml) {
  const w = window.open("", "_blank", "width=880,height=700");
  if (!w) return;
  w.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    * { box-sizing: border-box; font-family: 'Segoe UI', Arial, sans-serif; }
    body { margin: 18px; color: #0f172a; font-size: 12px; }
    .box { border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 16px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #4f46e5; padding-bottom: 10px; margin-bottom: 12px; }
    .school { font-size: 18px; font-weight: 800; color: #1e1b4b; }
    .sub { font-size: 11px; color: #475569; margin-top: 2px; }
    .badge { display: inline-block; background: #eef2ff; color: #4338ca; border: 1px solid #c7d2fe; border-radius: 4px; padding: 3px 8px; font-weight: 700; font-size: 11px; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px 14px; background: #f8fafc; padding: 10px; border-radius: 6px; margin-bottom: 12px; border: 1px solid #e2e8f0; }
    .kv b { color: #334155; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; font-size: 11px; }
    th { background: #eef2ff; color: #1e1b4b; font-weight: 700; }
    .right { text-align: right; }
    .tot-row td { background: #f1f5f9; font-weight: 800; }
    .footer { display: flex; justify-content: space-between; margin-top: 26px; padding-top: 10px; border-top: 1px dashed #cbd5e1; font-size: 11px; color: #475569; }
    @media print { body { margin: 0; } .no-print { display: none; } }
  </style>
</head>
<body>${bodyHtml}</body>
</html>`);
  w.document.close();
  setTimeout(() => {
    w.focus();
    w.print();
  }, 250);
}

/* ─── 1. Proceed To Payment Dialog ────────────────────────────────────────── */
export function CollectPaymentDialog({ open, onClose, student, session, feeDetails, saving, onSubmit }) {
  const unpaidRows = useMemo(
    () => (feeDetails || []).filter((r) => (Number(r.feeBalance) || 0) > 0),
    [feeDetails]
  );

  const [selectedIds, setSelectedIds] = useState([]);
  const [allocInputs, setAllocInputs] = useState({});
  const [lumpSumMode, setLumpSumMode] = useState(false);
  const [amountPaid, setAmountPaid] = useState("");
  const [feeDiscount, setFeeDiscount] = useState("0");
  const [fineAmount, setFineAmount] = useState("0");
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [datePaid, setDatePaid] = useState(toIsoDate());
  const [transactionId, setTransactionId] = useState("");
  const [remarks, setRemarks] = useState("");

  useEffect(() => {
    if (open) {
      const initialIds = unpaidRows.length ? [unpaidRows[0]._id] : [];
      const map = {};
      unpaidRows.forEach((r) => {
        map[r._id] = String(r.feeBalance || 0);
      });
      setSelectedIds(initialIds);
      setAllocInputs(map);
      setLumpSumMode(false);
      setAmountPaid(initialIds.length ? String(unpaidRows[0].feeBalance || 0) : "0");
      setFeeDiscount("0");
      setFineAmount("0");
      setPaymentMode("Cash");
      setDatePaid(toIsoDate());
      setTransactionId("");
      setRemarks("");
    }
  }, [open, unpaidRows]);

  const totalPendingAll = useMemo(
    () => unpaidRows.reduce((s, r) => s + (Number(r.feeBalance) || 0), 0),
    [unpaidRows]
  );

  const selectedDueTotal = useMemo(() => {
    if (lumpSumMode) return totalPendingAll;
    return selectedIds.reduce((s, id) => s + (Number(allocInputs[id]) || 0), 0);
  }, [lumpSumMode, totalPendingAll, selectedIds, allocInputs]);

  const toggleRow = (row) => {
    setLumpSumMode(false);
    setSelectedIds((prev) => {
      const next = prev.includes(row._id) ? prev.filter((x) => x !== row._id) : [...prev, row._id];
      const sum = next.reduce((s, id) => s + (Number(allocInputs[id]) || 0), 0);
      setAmountPaid(String(Math.max(0, sum - (Number(feeDiscount) || 0) + (Number(fineAmount) || 0))));
      return next;
    });
  };

  const toggleAllRows = () => {
    setLumpSumMode(false);
    if (selectedIds.length === unpaidRows.length) {
      setSelectedIds([]);
      setAmountPaid("0");
    } else {
      const all = unpaidRows.map((r) => r._id);
      setSelectedIds(all);
      const sum = all.reduce((s, id) => s + (Number(allocInputs[id]) || 0), 0);
      setAmountPaid(String(Math.max(0, sum - (Number(feeDiscount) || 0) + (Number(fineAmount) || 0))));
    }
  };

  const handleRowAmountChange = (rowId, val) => {
    setLumpSumMode(false);
    const nextMap = { ...allocInputs, [rowId]: val };
    setAllocInputs(nextMap);
    const ids = selectedIds.includes(rowId) ? selectedIds : [...selectedIds, rowId];
    setSelectedIds(ids);
    const sum = ids.reduce((s, id) => s + (Number(nextMap[id]) || 0), 0);
    setAmountPaid(String(Math.max(0, sum - (Number(feeDiscount) || 0) + (Number(fineAmount) || 0))));
  };

  const handleManualAmountChange = (val) => {
    setAmountPaid(val);
    setLumpSumMode(true);
  };

  // Keep "Amount Paid" in sync when discount/fine changes (unless user
  // manually entered a lump-sum amount).
  useEffect(() => {
    if (lumpSumMode) return;
    const sum = selectedIds.reduce((s, id) => s + (Number(allocInputs[id]) || 0), 0);
    setAmountPaid(String(Math.max(0, sum - (Number(feeDiscount) || 0) + (Number(fineAmount) || 0))));
  }, [feeDiscount, fineAmount, lumpSumMode, selectedIds, allocInputs]);

  const handleSave = () => {
    const numPaid = Math.max(0, Number(amountPaid) || 0);
    const numDisc = Math.max(0, Number(feeDiscount) || 0);
    const numFine = Math.max(0, Number(fineAmount) || 0);

    let allocations = [];
    if (!lumpSumMode && selectedIds.length > 0) {
      let remDisc = numDisc;
      let remFine = numFine;
      allocations = selectedIds.map((id, idx) => {
        const rawPay = Math.max(0, Number(allocInputs[id]) || 0);
        const f = idx === 0 ? remFine : 0;
        remFine -= f;
        const d = Math.min(rawPay + f, remDisc);
        remDisc -= d;
        const p = Math.max(0, Number((rawPay + f - d).toFixed(2)));
        return { feeCollectionId: id, paidAmount: p, discountAmount: d, fineAmount: f };
      });

      // If discount exceeds the selected rows, apply the leftover as
      // discount-only allocations on the remaining unpaid rows so the
      // student's total due actually reduces.
      if (remDisc > 0) {
        for (const row of unpaidRows) {
          if (remDisc <= 0) break;
          if (selectedIds.includes(row._id)) continue;
          const capacity = Math.max(0, Number(row.feeBalance) || 0);
          const d = Math.min(capacity, remDisc);
          if (d <= 0) continue;
          remDisc = Number((remDisc - d).toFixed(2));
          allocations.push({
            feeCollectionId: row._id,
            paidAmount: 0,
            discountAmount: Number(d.toFixed(2)),
            fineAmount: 0,
          });
        }
      }
    }

    onSubmit({
      session,
      amountPaid: numPaid,
      feeDiscount: numDisc,
      fineAmount: numFine,
      paymentMode,
      datePaid,
      transactionId,
      remarks,
      allocations,
    });
  };

  const balanceAfter = Math.max(
    0,
    totalPendingAll + (Number(fineAmount) || 0) - (Number(amountPaid) || 0) - (Number(feeDiscount) || 0)
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: "8px", overflow: "hidden" } }}>
      <Box sx={{ height: 4, background: "linear-gradient(90deg, #10b981, #06b6d4, #6366f1, #ec4899)" }} />
      <DialogTitle sx={{ py: 1.2, px: 2, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Payment sx={{ fontSize: 18, color: "#059669" }} />
          <Box>
            <Typography sx={{ fontSize: "13px", fontWeight: 800, color: "#0f172a" }}>
              PROCEED TO FEE PAYMENT
            </Typography>
            <Typography sx={{ fontSize: "10.5px", color: "#64748b" }}>
              {student?.name} ({student?.username}) · {student?.className} {student?.section} · Session {session}
            </Typography>
          </Box>
        </Stack>
        <IconButton size="small" onClick={onClose}><Close sx={{ fontSize: 16 }} /></IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 2 }}>
        {unpaidRows.length === 0 ? (
          <Alert severity="success" sx={{ fontSize: "11.5px" }}>
            All assigned fees for this student are already PAID!
          </Alert>
        ) : (
          <Stack spacing={1.6}>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              <Chip size="small" label={`Total Pending: ${inr(totalPendingAll)}`} sx={{ fontSize: "10.5px", fontWeight: 700, bgcolor: "#fff1f2", color: "#be123c", border: "1px solid #fecdd3" }} />
              <Chip size="small" label={`Selected: ${inr(selectedDueTotal)}`} sx={{ fontSize: "10.5px", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca", border: "1px solid #c7d2fe" }} />
              <Chip size="small" label={`Paying Now: ${inr(amountPaid)}`} sx={{ fontSize: "10.5px", fontWeight: 700, bgcolor: "#ecfdf5", color: "#047857", border: "1px solid #a7f3d0" }} />
              <Chip size="small" label={`Balance Left After: ${inr(balanceAfter)}`} sx={{ fontSize: "10.5px", fontWeight: 700, bgcolor: "#fffbeb", color: "#b45309", border: "1px solid #fde68a" }} />
            </Box>

            <TableContainer sx={{ maxHeight: 205, border: "1px solid #e2e8f0", borderRadius: "6px" }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow sx={{ "& th": { fontSize: "10.5px", fontWeight: 700, bgcolor: "#f1f5f9", color: "#334155", py: 0.7 } }}>
                    <TableCell padding="checkbox">
                      <Checkbox
                        size="small"
                        checked={unpaidRows.length > 0 && selectedIds.length === unpaidRows.length && !lumpSumMode}
                        indeterminate={selectedIds.length > 0 && selectedIds.length < unpaidRows.length && !lumpSumMode}
                        onChange={toggleAllRows}
                      />
                    </TableCell>
                    <TableCell>Fee Group</TableCell>
                    <TableCell>Term</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Total Fee</TableCell>
                    <TableCell align="right">Balance Due</TableCell>
                    <TableCell align="right" sx={{ width: 120 }}>Pay Amount (₹)</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {unpaidRows.map((row) => {
                    const checked = !lumpSumMode && selectedIds.includes(row._id);
                    return (
                      <TableRow key={row._id} hover sx={{ bgcolor: checked ? "#f0fdf4" : "inherit", "& td": { fontSize: "11px", py: 0.55 } }}>
                        <TableCell padding="checkbox">
                          <Checkbox size="small" checked={checked} onChange={() => toggleRow(row)} />
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{row.groupName}</TableCell>
                        <TableCell>
                          <Chip size="small" label={row.term} sx={{ height: 19, fontSize: "10px", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca" }} />
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={row.payStatus}
                            sx={{
                              height: 19,
                              fontSize: "9.5px",
                              fontWeight: 700,
                              bgcolor: row.payStatus === "PARTIALLY-PAID" ? "#fef3c7" : "#ffe4e6",
                              color: row.payStatus === "PARTIALLY-PAID" ? "#b45309" : "#be123c",
                            }}
                          />
                        </TableCell>
                        <TableCell align="right">{inr(row.totalFee)}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, color: "#dc2626" }}>{inr(row.feeBalance)}</TableCell>
                        <TableCell align="right">
                          <TextField
                            size="small"
                            type="number"
                            value={allocInputs[row._id] ?? ""}
                            onChange={(e) => handleRowAmountChange(row._id, e.target.value)}
                            inputProps={{ min: 0, max: row.feeBalance }}
                            sx={{ width: 95, ...fieldSx }}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>

            {lumpSumMode && (
              <Alert severity="info" sx={{ py: 0.3, fontSize: "10.5px" }}>
                Lump-sum mode active: ₹{Number(amountPaid || 0).toLocaleString("en-IN")} will be automatically distributed FIFO across pending terms (oldest due first).
              </Alert>
            )}

            <Grid container spacing={1.3}>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label="Amount Paid (₹) *"
                  value={amountPaid}
                  onChange={(e) => handleManualAmountChange(e.target.value)}
                  inputProps={{ min: 0 }}
                  sx={fieldSx}
                />
              </Grid>
              <Grid item xs={6} sm={4}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label="Fee Discount (₹)"
                  value={feeDiscount}
                  onChange={(e) => setFeeDiscount(e.target.value)}
                  inputProps={{ min: 0 }}
                  sx={fieldSx}
                />
              </Grid>
              <Grid item xs={6} sm={4}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label="Late Fee / Fine (₹)"
                  value={fineAmount}
                  onChange={(e) => setFineAmount(e.target.value)}
                  inputProps={{ min: 0 }}
                  sx={fieldSx}
                />
              </Grid>
              <Grid item xs={6} sm={4}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Payment Mode"
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                  sx={fieldSx}
                >
                  {PAYMENT_MODES.map((m) => (
                    <MenuItem key={m} value={m} sx={{ fontSize: "11.5px" }}>{m}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={6} sm={4}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="Date Paid"
                  value={datePaid}
                  onChange={(e) => setDatePaid(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  sx={fieldSx}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  size="small"
                  label="Transaction / Cheque No."
                  placeholder="Optional reference"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  sx={fieldSx}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  size="small"
                  label="Remarks / Note"
                  placeholder="Optional payment note"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  sx={fieldSx}
                />
              </Grid>
            </Grid>
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 2, py: 1.2, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
        <Button size="small" onClick={onClose} sx={{ fontSize: "11px", textTransform: "none" }}>Cancel</Button>
        <Button
          size="small"
          variant="contained"
          disabled={saving || unpaidRows.length === 0 || ((Number(amountPaid) || 0) <= 0 && (Number(feeDiscount) || 0) <= 0)}
          onClick={handleSave}
          startIcon={saving ? <CircularProgress size={13} color="inherit" /> : <Payment sx={{ fontSize: 15 }} />}
          sx={{
            fontSize: "11px",
            fontWeight: 700,
            textTransform: "none",
            borderRadius: "6px",
            background: "linear-gradient(135deg, #059669, #10b981)",
          }}
        >
          Collect {inr(amountPaid)} & Generate Receipt
        </Button>
      </DialogActions>
    </Dialog>
  );
}

CollectPaymentDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  student: PropTypes.object,
  session: PropTypes.string,
  feeDetails: PropTypes.array,
  saving: PropTypes.bool,
  onSubmit: PropTypes.func.isRequired,
};

/* ─── 2. Edit Receipt Dialog ──────────────────────────────────────────────── */
export function EditReceiptDialog({ open, onClose, receipt, saving, onSubmit }) {
  const [amountPaid, setAmountPaid] = useState("");
  const [feeDiscount, setFeeDiscount] = useState("0");
  const [fineAmount, setFineAmount] = useState("0");
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [datePaid, setDatePaid] = useState(toIsoDate());
  const [transactionId, setTransactionId] = useState("");
  const [remarks, setRemarks] = useState("");

  useEffect(() => {
    if (open && receipt) {
      setAmountPaid(String(receipt.amountPaid ?? 0));
      setFeeDiscount(String(receipt.feeDiscount ?? 0));
      setFineAmount(String(receipt.fineAmount ?? 0));
      setPaymentMode(receipt.paymentMode || "Cash");
      setDatePaid(toIsoDate(receipt.datePaid));
      setTransactionId(receipt.transactionId || "");
      setRemarks(receipt.remarks || "");
    }
  }, [open, receipt]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "8px", overflow: "hidden" } }}>
      <Box sx={{ height: 4, background: "linear-gradient(90deg, #f59e0b, #10b981, #3b82f6)" }} />
      <DialogTitle sx={{ py: 1.1, px: 2, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
        <Typography sx={{ fontSize: "12.5px", fontWeight: 800, color: "#0f172a" }}>
          Edit Receipt #{receipt?.receiptNo}
        </Typography>
        <IconButton size="small" onClick={onClose}><Close sx={{ fontSize: 16 }} /></IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 2 }}>
        <Grid container spacing={1.3} sx={{ mt: 0.2 }}>
          <Grid item xs={6}>
            <TextField fullWidth size="small" type="number" label="Amount Paid (₹)" value={amountPaid} onChange={(e) => setAmountPaid(e.target.value)} sx={fieldSx} />
          </Grid>
          <Grid item xs={6}>
            <TextField fullWidth size="small" type="number" label="Fee Discount (₹)" value={feeDiscount} onChange={(e) => setFeeDiscount(e.target.value)} sx={fieldSx} />
          </Grid>
          <Grid item xs={6}>
            <TextField fullWidth size="small" type="number" label="Fine Amount (₹)" value={fineAmount} onChange={(e) => setFineAmount(e.target.value)} sx={fieldSx} />
          </Grid>
          <Grid item xs={6}>
            <TextField select fullWidth size="small" label="Payment Mode" value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)} sx={fieldSx}>
              {PAYMENT_MODES.map((m) => <MenuItem key={m} value={m} sx={{ fontSize: "11.5px" }}>{m}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={6}>
            <TextField fullWidth size="small" type="date" label="Date Paid" value={datePaid} onChange={(e) => setDatePaid(e.target.value)} InputLabelProps={{ shrink: true }} sx={fieldSx} />
          </Grid>
          <Grid item xs={6}>
            <TextField fullWidth size="small" label="Transaction ID" value={transactionId} onChange={(e) => setTransactionId(e.target.value)} sx={fieldSx} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth size="small" label="Remarks" value={remarks} onChange={(e) => setRemarks(e.target.value)} sx={fieldSx} />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 2, py: 1.1, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
        <Button size="small" onClick={onClose} sx={{ fontSize: "11px", textTransform: "none" }}>Cancel</Button>
        <Button
          size="small"
          variant="contained"
          disabled={saving}
          onClick={() =>
            onSubmit({
              amountPaid: Number(amountPaid) || 0,
              feeDiscount: Number(feeDiscount) || 0,
              fineAmount: Number(fineAmount) || 0,
              paymentMode,
              datePaid,
              transactionId,
              remarks,
            })
          }
          sx={{ fontSize: "11px", fontWeight: 700, textTransform: "none", bgcolor: "#4f46e5" }}
        >
          {saving ? "Updating..." : "Save Receipt"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

EditReceiptDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  receipt: PropTypes.object,
  saving: PropTypes.bool,
  onSubmit: PropTypes.func.isRequired,
};

/* ─── 3. Print Receipt Dialog ─────────────────────────────────────────────── */
export function PrintReceiptDialog({ open, onClose, receipt, student, school, summary }) {
  if (!receipt) return null;

  const handlePrint = () => {
    const rowsHtml = (receipt.allocations || [])
      .map(
        (a, i) => `<tr>
          <td>${i + 1}</td>
          <td>${a.groupName || "Fee"}</td>
          <td>${a.term || "-"}</td>
          <td class="right">${inr(a.paidAmount)}</td>
          <td class="right">${inr(a.discountAmount)}</td>
          <td class="right">${inr(a.fineAmount)}</td>
        </tr>`
      )
      .join("");

    openPrintWindow(
      `Fee Receipt #${receipt.receiptNo}`,
      `<div class="box">
        <div class="header">
          <div>
            <div class="school">${school?.school_name || "SCHOOL FEE RECEIPT"}</div>
            <div class="sub">${school?.address || ""} ${school?.phone ? `· Ph: ${school.phone}` : ""}</div>
          </div>
          <div style="text-align:right">
            <div class="badge">FEE RECEIPT #${receipt.receiptNo}</div>
            <div class="sub">Date: ${fmtDate(receipt.datePaid)} · Session: ${receipt.session || "-"}</div>
          </div>
        </div>
        <div class="grid">
          <div class="kv"><b>Student:</b> ${student?.name || receipt.studentName || "-"}</div>
          <div class="kv"><b>Class / Sec:</b> ${student?.className || receipt.className || "-"} ${student?.section || ""}</div>
          <div class="kv"><b>Admission No:</b> ${student?.admissionNo || receipt.admissionNo || "-"}</div>
          <div class="kv"><b>Father:</b> ${student?.fatherName || "-"}</div>
          <div class="kv"><b>Mode:</b> ${receipt.paymentMode || "Cash"} ${receipt.transactionId ? `(${receipt.transactionId})` : ""}</div>
          <div class="kv"><b>Collected By:</b> ${receipt.collectedByUser || "ADMIN"}</div>
        </div>
        <table>
          <thead><tr><th>#</th><th>Fee Group</th><th>Term</th><th class="right">Paid</th><th class="right">Discount</th><th class="right">Fine</th></tr></thead>
          <tbody>
            ${rowsHtml || `<tr><td>1</td><td>Fee Payment</td><td>-</td><td class="right">${inr(receipt.amountPaid)}</td><td class="right">${inr(receipt.feeDiscount)}</td><td class="right">${inr(receipt.fineAmount)}</td></tr>`}
            <tr class="tot-row"><td colspan="3">TOTAL</td><td class="right">${inr(receipt.amountPaid)}</td><td class="right">${inr(receipt.feeDiscount)}</td><td class="right">${inr(receipt.fineAmount)}</td></tr>
          </tbody>
        </table>
        <div style="margin-top:10px;display:flex;justify-content:space-between;font-weight:700;">
          <span>Remarks: ${receipt.remarks || "-"}</span>
          <span>Current Balance Left: ${inr(summary?.amountLeft || 0)}</span>
        </div>
        <div class="footer">
          <span>Parent / Student Signature</span>
          <span>Authorized Signatory (${receipt.collectedByUser || "Accounts"})</span>
        </div>
      </div>`
    );
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "8px", overflow: "hidden" } }}>
      <Box sx={{ height: 4, background: "linear-gradient(90deg, #4f46e5, #06b6d4, #10b981)" }} />
      <DialogTitle sx={{ py: 1.1, px: 2, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <ReceiptLong sx={{ fontSize: 17, color: "#4f46e5" }} />
          <Typography sx={{ fontSize: "12.5px", fontWeight: 800 }}>Fee Receipt #{receipt.receiptNo}</Typography>
        </Stack>
        <IconButton size="small" onClick={onClose}><Close sx={{ fontSize: 16 }} /></IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 2 }}>
        <Box sx={{ p: 1.5, border: "1px solid #e2e8f0", borderRadius: "6px", bgcolor: "#fafbff" }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1.2 }}>
            <Box>
              <Typography sx={{ fontSize: "14px", fontWeight: 800, color: "#1e1b4b" }}>{school?.school_name || "School"}</Typography>
              <Typography sx={{ fontSize: "10.5px", color: "#64748b" }}>{school?.address || ""}</Typography>
            </Box>
            <Chip size="small" label={`Receipt #${receipt.receiptNo}`} sx={{ fontSize: "10.5px", fontWeight: 800, bgcolor: "#eef2ff", color: "#4338ca" }} />
          </Stack>
          <Divider sx={{ mb: 1.2 }} />
          <Grid container spacing={0.7} sx={{ fontSize: "11px", mb: 1.2 }}>
            <Grid item xs={6}><b>Student:</b> {student?.name || receipt.studentName}</Grid>
            <Grid item xs={6}><b>Date Paid:</b> {fmtDate(receipt.datePaid)}</Grid>
            <Grid item xs={6}><b>Class:</b> {student?.className} {student?.section}</Grid>
            <Grid item xs={6}><b>Admission No:</b> {student?.admissionNo}</Grid>
            <Grid item xs={6}><b>Mode:</b> {receipt.paymentMode} {receipt.transactionId ? `(${receipt.transactionId})` : ""}</Grid>
            <Grid item xs={6}><b>Collector:</b> {receipt.collectedByUser}</Grid>
          </Grid>
          <Table size="small" sx={{ border: "1px solid #e2e8f0", "& th, & td": { fontSize: "10.5px", py: 0.55 } }}>
            <TableHead>
              <TableRow sx={{ bgcolor: "#eef2ff" }}>
                <TableCell sx={{ fontWeight: 700 }}>Group</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Term</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Paid</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Discount</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(receipt.allocations || []).map((a, idx) => (
                <TableRow key={idx}>
                  <TableCell>{a.groupName}</TableCell>
                  <TableCell>{a.term}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: "#059669" }}>{inr(a.paidAmount)}</TableCell>
                  <TableCell align="right">{inr(a.discountAmount)}</TableCell>
                </TableRow>
              ))}
              <TableRow sx={{ bgcolor: "#f1f5f9" }}>
                <TableCell colSpan={2} sx={{ fontWeight: 800 }}>TOTAL PAID</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800, color: "#059669" }}>{inr(receipt.amountPaid)}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>{inr(receipt.feeDiscount)}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 2, py: 1.1, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
        <Button size="small" onClick={onClose} sx={{ fontSize: "11px", textTransform: "none" }}>Close</Button>
        <Button size="small" variant="contained" startIcon={<Print sx={{ fontSize: 15 }} />} onClick={handlePrint} sx={{ fontSize: "11px", fontWeight: 700, textTransform: "none", bgcolor: "#4f46e5" }}>
          Print Receipt
        </Button>
      </DialogActions>
    </Dialog>
  );
}

PrintReceiptDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  receipt: PropTypes.object,
  student: PropTypes.object,
  school: PropTypes.object,
  summary: PropTypes.object,
};

/* ─── 4. Student Fee Card Dialog ──────────────────────────────────────────── */
export function FeeCardDialog({ open, onClose, dashboard }) {
  if (!dashboard?.student) return null;
  const { student, school, feeDetails = [], receipts = [], summary = {}, session } = dashboard;

  const handlePrintCard = () => {
    const rowsHtml = feeDetails
      .map(
        (r, i) => `<tr>
          <td>${i + 1}</td>
          <td>${r.payStatus}</td>
          <td>${r.groupName}</td>
          <td>${r.term}</td>
          <td class="right">${inr(r.totalFee)}</td>
          <td class="right">${inr(r.paidAmount)}</td>
          <td class="right">${inr(r.discountAmount)}</td>
          <td class="right">${inr(r.feeBalance)}</td>
          <td>${fmtDate(r.dueDate)}</td>
        </tr>`
      )
      .join("");

    openPrintWindow(
      `Fee Card - ${student.name}`,
      `<div class="box">
        <div class="header">
          <div>
            <div class="school">${school?.school_name || "STUDENT FEE CARD"}</div>
            <div class="sub">${school?.address || ""} ${school?.phone ? `· Ph: ${school.phone}` : ""}</div>
          </div>
          <div style="text-align:right">
            <div class="badge">STUDENT FEE CARD (${session || ""})</div>
            <div class="sub">Generated: ${fmtDate(new Date())}</div>
          </div>
        </div>
        <div class="grid">
          <div class="kv"><b>Name:</b> ${student.name}</div>
          <div class="kv"><b>Class / Sec:</b> ${student.className} ${student.section}</div>
          <div class="kv"><b>Roll No:</b> ${student.rollNo || "-"}</div>
          <div class="kv"><b>Admission No:</b> ${student.admissionNo || "-"}</div>
          <div class="kv"><b>Father:</b> ${student.fatherName || "-"}</div>
          <div class="kv"><b>Contact:</b> ${student.contactNo || "-"}</div>
        </div>
        <table>
          <thead><tr><th>#</th><th>Status</th><th>Fee Group</th><th>Term</th><th class="right">Total Fee</th><th class="right">Paid</th><th class="right">Discount</th><th class="right">Balance</th><th>Due Date</th></tr></thead>
          <tbody>
            ${rowsHtml}
            <tr class="tot-row"><td colspan="4">TOTAL</td><td class="right">${inr(summary.totalFee)}</td><td class="right">${inr(summary.totalPaid)}</td><td class="right">${inr(summary.totalDiscount)}</td><td class="right">${inr(summary.amountLeft)}</td><td></td></tr>
          </tbody>
        </table>
        <div class="footer">
          <span>Total Receipts: ${receipts.length}</span>
          <span>Authorized Signatory</span>
        </div>
      </div>`
    );
  };

  const handleExportExcel = () => {
    const rows = feeDetails.map((r, i) => ({
      "S.No": i + 1,
      Status: r.payStatus,
      Group: r.groupName,
      Term: r.term,
      "Total Fee": r.totalFee,
      "Paid Amount": r.paidAmount,
      Discount: r.discountAmount,
      Fine: r.fineAmount,
      "Fee Balance": r.feeBalance,
      "Due Date": fmtDate(r.dueDate),
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Fee Card");
    XLSX.writeFile(wb, `FeeCard_${student.admissionNo || student.username || "Student"}_${session || "Session"}.xlsx`);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: "8px", overflow: "hidden" } }}>
      <Box sx={{ height: 4, background: "linear-gradient(90deg, #6366f1, #ec4899, #f59e0b, #10b981)" }} />
      <DialogTitle sx={{ py: 1.1, px: 2, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
        <Typography sx={{ fontSize: "13px", fontWeight: 800 }}>
          Student Fee Card — {student.name} ({student.admissionNo})
        </Typography>
        <IconButton size="small" onClick={onClose}><Close sx={{ fontSize: 16 }} /></IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 2 }}>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1.3 }}>
          <Chip size="small" label={`Total Fee: ${inr(summary.totalFee)}`} sx={{ fontSize: "10.5px", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca" }} />
          <Chip size="small" label={`Total Paid: ${inr(summary.totalPaid)}`} sx={{ fontSize: "10.5px", fontWeight: 700, bgcolor: "#ecfdf5", color: "#047857" }} />
          <Chip size="small" label={`Discount: ${inr(summary.totalDiscount)}`} sx={{ fontSize: "10.5px", fontWeight: 700, bgcolor: "#f5f3ff", color: "#6d28d9" }} />
          <Chip size="small" label={`Amount Left: ${inr(summary.amountLeft)}`} sx={{ fontSize: "10.5px", fontWeight: 700, bgcolor: "#fff1f2", color: "#be123c" }} />
        </Stack>
        <TableContainer sx={{ maxHeight: 340, border: "1px solid #e2e8f0", borderRadius: "6px" }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow sx={{ "& th": { fontSize: "10.5px", fontWeight: 700, bgcolor: "#f1f5f9", py: 0.65 } }}>
                <TableCell>#</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Group</TableCell>
                <TableCell>Term</TableCell>
                <TableCell align="right">Total</TableCell>
                <TableCell align="right">Paid</TableCell>
                <TableCell align="right">Discount</TableCell>
                <TableCell align="right">Balance</TableCell>
                <TableCell>Due Date</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {feeDetails.map((r, i) => (
                <TableRow key={r._id} sx={{ "& td": { fontSize: "10.5px", py: 0.55 } }}>
                  <TableCell>{i + 1}</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: r.payStatus === "PAID" ? "#059669" : r.payStatus === "PARTIALLY-PAID" ? "#d97706" : "#dc2626" }}>{r.payStatus}</TableCell>
                  <TableCell>{r.groupName}</TableCell>
                  <TableCell>{r.term}</TableCell>
                  <TableCell align="right">{inr(r.totalFee)}</TableCell>
                  <TableCell align="right" sx={{ color: "#059669" }}>{inr(r.paidAmount)}</TableCell>
                  <TableCell align="right">{inr(r.discountAmount)}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: r.feeBalance > 0 ? "#dc2626" : "#059669" }}>{inr(r.feeBalance)}</TableCell>
                  <TableCell>{fmtDate(r.dueDate)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>
      <DialogActions sx={{ px: 2, py: 1.1, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
        <Button size="small" onClick={onClose} sx={{ fontSize: "11px", textTransform: "none" }}>Close</Button>
        <Button size="small" variant="outlined" startIcon={<Download sx={{ fontSize: 14 }} />} onClick={handleExportExcel} sx={{ fontSize: "11px", fontWeight: 700, textTransform: "none" }}>
          Export Excel
        </Button>
        <Button size="small" variant="contained" startIcon={<Print sx={{ fontSize: 14 }} />} onClick={handlePrintCard} sx={{ fontSize: "11px", fontWeight: 700, textTransform: "none", bgcolor: "#4f46e5" }}>
          Print Fee Card
        </Button>
      </DialogActions>
    </Dialog>
  );
}

FeeCardDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  dashboard: PropTypes.object,
};

/* ─── 5. Fee Adjustment Dialog ────────────────────────────────────────────── */
export function FeeAdjustmentDialog({ open, onClose, feeDetails, feeTypes, session, saving, onSubmit }) {
  const [feeCollectionId, setFeeCollectionId] = useState("");
  const [feeType, setFeeType] = useState("MONTHLY FEE");
  const [adjustmentType, setAdjustmentType] = useState("Credit");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (open) {
      const firstUnpaid = (feeDetails || []).find((r) => r.feeBalance > 0) || feeDetails?.[0];
      setFeeCollectionId(firstUnpaid?._id || "");
      setFeeType(feeTypes?.[0]?.name || "General");
      setAdjustmentType("Credit");
      setAmount("");
      setDescription("");
    }
  }, [open, feeDetails, feeTypes]);

  const selectedDetail = (feeDetails || []).find((r) => r._id === feeCollectionId);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "8px", overflow: "hidden" } }}>
      <Box sx={{ height: 4, background: "linear-gradient(90deg, #14b8a6, #6366f1, #ec4899)" }} />
      <DialogTitle sx={{ py: 1.1, px: 2, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
        <Stack direction="row" spacing={0.8} alignItems="center">
          <Tune sx={{ fontSize: 17, color: "#0d9488" }} />
          <Typography sx={{ fontSize: "12.5px", fontWeight: 800 }}>Fee Adjustment</Typography>
        </Stack>
        <IconButton size="small" onClick={onClose}><Close sx={{ fontSize: 16 }} /></IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 2 }}>
        <Stack spacing={1.3} sx={{ mt: 0.3 }}>
          <TextField select fullWidth size="small" label="Fee Term / Group" value={feeCollectionId} onChange={(e) => setFeeCollectionId(e.target.value)} sx={fieldSx}>
            {(feeDetails || []).map((r) => (
              <MenuItem key={r._id} value={r._id} sx={{ fontSize: "11px" }}>
                {r.term} — {r.groupName} (Bal: {inr(r.feeBalance)})
              </MenuItem>
            ))}
          </TextField>
          <TextField select fullWidth size="small" label="Fee Type" value={feeType} onChange={(e) => setFeeType(e.target.value)} sx={fieldSx}>
            {(feeTypes || []).map((ft) => (
              <MenuItem key={ft._id} value={ft.name} sx={{ fontSize: "11px" }}>{ft.name}</MenuItem>
            ))}
            <MenuItem value="General" sx={{ fontSize: "11px" }}>General</MenuItem>
          </TextField>
          <TextField select fullWidth size="small" label="Adjustment Type" value={adjustmentType} onChange={(e) => setAdjustmentType(e.target.value)} sx={fieldSx}>
            <MenuItem value="Credit" sx={{ fontSize: "11px" }}>Credit / Waiver (Reduces Balance -)</MenuItem>
            <MenuItem value="Debit" sx={{ fontSize: "11px" }}>Debit / Extra Charge (Increases Balance +)</MenuItem>
          </TextField>
          <TextField fullWidth size="small" type="number" label="Adjusted Fee Amount (₹) *" value={amount} onChange={(e) => setAmount(e.target.value)} inputProps={{ min: 1 }} sx={fieldSx} />
          <TextField fullWidth size="small" multiline rows={2} label="Description / Reason *" placeholder="e.g. Sibling concession / Extra exam charge" value={description} onChange={(e) => setDescription(e.target.value)} sx={fieldSx} />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 2, py: 1.1, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
        <Button size="small" onClick={onClose} sx={{ fontSize: "11px", textTransform: "none" }}>Cancel</Button>
        <Button
          size="small"
          variant="contained"
          disabled={saving || !Number(amount)}
          onClick={() =>
            onSubmit({
              session,
              feeCollectionId,
              feeTerm: selectedDetail?.term || "GENERAL",
              feeType,
              adjustmentType,
              amount: Number(amount),
              description: description.trim() || `${adjustmentType} Adjustment`,
            })
          }
          sx={{ fontSize: "11px", fontWeight: 700, textTransform: "none", bgcolor: "#0d9488" }}
        >
          {saving ? "Applying..." : "Apply Adjustment"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

FeeAdjustmentDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  feeDetails: PropTypes.array,
  feeTypes: PropTypes.array,
  session: PropTypes.string,
  saving: PropTypes.bool,
  onSubmit: PropTypes.func.isRequired,
};

/* ─── 6. Set Due Date Dialog ──────────────────────────────────────────────── */
export function SetDueDateDialog({ open, onClose, feeDetail, saving, onSubmit }) {
  const [dueDate, setDueDate] = useState(toIsoDate());

  useEffect(() => {
    if (open && feeDetail) {
      setDueDate(feeDetail.dueDate ? toIsoDate(feeDetail.dueDate) : toIsoDate());
    }
  }, [open, feeDetail]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "8px", overflow: "hidden" } }}>
      <Box sx={{ height: 4, background: "linear-gradient(90deg, #3b82f6, #8b5cf6)" }} />
      <DialogTitle sx={{ py: 1.1, px: 2, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
        <Stack direction="row" spacing={0.8} alignItems="center">
          <CalendarMonth sx={{ fontSize: 17, color: "#4f46e5" }} />
          <Typography sx={{ fontSize: "12.5px", fontWeight: 800 }}>Set Due Date</Typography>
        </Stack>
        <IconButton size="small" onClick={onClose}><Close sx={{ fontSize: 16 }} /></IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 2 }}>
        <Typography sx={{ fontSize: "11px", color: "#475569", mb: 1.4 }}>
          <b>{feeDetail?.groupName}</b> · Term: <b>{feeDetail?.term}</b> · Balance: <b>{inr(feeDetail?.feeBalance)}</b>
        </Typography>
        <TextField fullWidth size="small" type="date" label="Select Due Date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} InputLabelProps={{ shrink: true }} sx={fieldSx} />
      </DialogContent>
      <DialogActions sx={{ px: 2, py: 1.1, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
        <Button size="small" onClick={onClose} sx={{ fontSize: "11px", textTransform: "none" }}>Cancel</Button>
        <Button size="small" variant="contained" disabled={saving || !dueDate} onClick={() => onSubmit(dueDate)} sx={{ fontSize: "11px", fontWeight: 700, textTransform: "none", bgcolor: "#4f46e5" }}>
          {saving ? "Saving..." : "Update Due Date"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

SetDueDateDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  feeDetail: PropTypes.object,
  saving: PropTypes.bool,
  onSubmit: PropTypes.func.isRequired,
};

/* ─── 7. Inventory Balance Dialog ─────────────────────────────────────────── */
export function InventoryBalanceDialog({ open, onClose, loading, data }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "8px", overflow: "hidden" } }}>
      <Box sx={{ height: 4, background: "linear-gradient(90deg, #06b6d4, #3b82f6, #8b5cf6)" }} />
      <DialogTitle sx={{ py: 1.1, px: 2, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
        <Stack direction="row" spacing={0.8} alignItems="center">
          <Inventory2 sx={{ fontSize: 17, color: "#0284c7" }} />
          <Typography sx={{ fontSize: "12.5px", fontWeight: 800 }}>Student Inventory Balance</Typography>
        </Stack>
        <IconButton size="small" onClick={onClose}><Close sx={{ fontSize: 16 }} /></IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 2 }}>
        {loading ? (
          <Box sx={{ py: 4, textAlign: "center" }}><CircularProgress size={24} /></Box>
        ) : (
          <Stack spacing={1.4}>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip size="small" label={`Total Billed: ${inr(data?.totalBilled)}`} sx={{ fontSize: "10.5px", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca" }} />
              <Chip size="small" label={`Paid: ${inr(data?.totalPaid)}`} sx={{ fontSize: "10.5px", fontWeight: 700, bgcolor: "#ecfdf5", color: "#047857" }} />
              <Chip size="small" label={`Returned: ${inr(data?.totalReturned)}`} sx={{ fontSize: "10.5px", fontWeight: 700, bgcolor: "#f5f3ff", color: "#6d28d9" }} />
              <Chip size="small" label={`Inventory Due: ${inr(data?.balanceDue)}`} sx={{ fontSize: "10.5px", fontWeight: 800, bgcolor: "#fff1f2", color: "#be123c" }} />
            </Stack>
            {(data?.invoices || []).length === 0 ? (
              <Alert severity="info" sx={{ fontSize: "11px" }}>No inventory sales or pending dues found for this student.</Alert>
            ) : (
              <TableContainer sx={{ maxHeight: 260, border: "1px solid #e2e8f0", borderRadius: "6px" }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ "& th": { fontSize: "10.5px", fontWeight: 700, bgcolor: "#f1f5f9" } }}>
                      <TableCell>Invoice</TableCell>
                      <TableCell>Item</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell align="right">Amount</TableCell>
                      <TableCell align="right">Balance</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.invoices.map((inv) => (
                      <TableRow key={inv._id} sx={{ "& td": { fontSize: "10.5px", py: 0.55 } }}>
                        <TableCell sx={{ fontWeight: 700 }}>{inv.invoiceNo}</TableCell>
                        <TableCell>{inv.itemName}</TableCell>
                        <TableCell>{fmtDate(inv.date)}</TableCell>
                        <TableCell align="right">{inr(inv.amount)}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, color: inv.balance > 0 ? "#dc2626" : "#059669" }}>{inr(inv.balance)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 2, py: 1, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
        <Button size="small" onClick={onClose} sx={{ fontSize: "11px", textTransform: "none" }}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}

InventoryBalanceDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  data: PropTypes.object,
};

/* ─── 8. Reusable Confirm Dialog ──────────────────────────────────────────── */
export function ConfirmActionDialog({ open, onClose, title, message, confirmLabel = "Confirm", color = "#dc2626", saving, onConfirm }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "8px", overflow: "hidden" } }}>
      <Box sx={{ height: 4, bgcolor: color }} />
      <DialogTitle sx={{ py: 1.1, px: 2, display: "flex", alignItems: "center", gap: 1 }}>
        <WarningAmber sx={{ fontSize: 18, color }} />
        <Typography sx={{ fontSize: "12.5px", fontWeight: 800 }}>{title}</Typography>
      </DialogTitle>
      <DialogContent sx={{ px: 2, pb: 1.5 }}>
        <Typography sx={{ fontSize: "11.5px", color: "#475569" }}>{message}</Typography>
      </DialogContent>
      <DialogActions sx={{ px: 2, py: 1, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
        <Button size="small" onClick={onClose} sx={{ fontSize: "11px", textTransform: "none" }}>Cancel</Button>
        <Button size="small" variant="contained" disabled={saving} onClick={onConfirm} sx={{ fontSize: "11px", fontWeight: 700, textTransform: "none", bgcolor: color }}>
          {saving ? "Processing..." : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

ConfirmActionDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.string,
  message: PropTypes.string,
  confirmLabel: PropTypes.string,
  color: PropTypes.string,
  saving: PropTypes.bool,
  onConfirm: PropTypes.func.isRequired,
};
