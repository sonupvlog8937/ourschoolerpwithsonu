import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  Link as MuiLink,
  MenuItem,
  Select,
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
import { Close, InboxOutlined } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  clearHumanResourceNotice,
  fetchHumanResource,
  fetchPayrollOptions,
  generatePayroll,
  payPayroll,
  updatePayrollStatus,
} from "../../../state/humanResourceSlice";

const PRIMARY = "#059669";
const PRIMARY_HOVER = "#047857";

const DEFAULT_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const PAGE_SX = {
  "& .MuiCard-root": { borderRadius: "4px", borderTop: "3px solid #059669", boxShadow: "0 2px 10px rgba(15,23,42,0.07)" },
  "& .MuiButton-root": { borderRadius: "3px", textTransform: "none", fontSize: 11.5, fontWeight: 600, transition: "all .18s ease" },
  "& .MuiButton-root:hover:not(:disabled)": { filter: "brightness(1.05)", boxShadow: "0 3px 8px rgba(15,23,42,0.16)" },
  "& .MuiOutlinedInput-root": { borderRadius: "3px", fontSize: 12, backgroundColor: "#fff" },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#059669" },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: "0 0 0 3px #05966922" },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#059669" },
  "& .MuiTableContainer-root": { borderRadius: "3px" },
  "& .MuiTableCell-root": { fontSize: 11.5 },
  "& .MuiTableHead-root .MuiTableCell-root": { backgroundColor: "#059669", color: "#fff", fontWeight: 600, whiteSpace: "nowrap" },
  "& .MuiTableHead-root svg, & .MuiTableHead-root .MuiCheckbox-root": { color: "#fff" },
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#ecfdf5" },
  "& .MuiChip-root, & .MuiAvatar-root": { borderRadius: "4px" },
  "& .MuiFormControlLabel-label, & .MuiFormControlLabel-label .MuiTypography-root": { fontSize: 11.5 },
  "& .MuiBreadcrumbs-root, & .MuiBreadcrumbs-root .MuiTypography-root": { fontSize: 11.5 },
  "@media (prefers-reduced-motion: reduce)": { "& *": { transition: "none !important" } },
};

const DIALOG_SX = {
  "& .MuiDialog-paper": { borderRadius: "4px", borderTop: "4px solid #059669" },
  "& .MuiDialogTitle-root, & .MuiDialogTitle-root .MuiTypography-root": { fontSize: 14, fontWeight: 700, color: "#059669" },
  "& .MuiButton-root": { borderRadius: "3px", textTransform: "none", fontSize: 11.5 },
  "& .MuiOutlinedInput-root": { borderRadius: "3px", fontSize: 12 },
};

export default function Payroll() {
  const dispatch = useDispatch();
  const { records, loading, saving, error, success, payrollOptions } = useSelector(
    (state) => state.humanResource
  );
  const authUser = useSelector((state) => state.auth?.user);

  const currentDate = useMemo(() => new Date(), []);
  const currentMonthName = DEFAULT_MONTHS[currentDate.getMonth()];
  const currentYearStr = String(currentDate.getFullYear());

  const usersList = useMemo(() => payrollOptions?.users || [], [payrollOptions]);
  const monthsList = useMemo(
    () => (payrollOptions?.months?.length ? payrollOptions.months : DEFAULT_MONTHS),
    [payrollOptions]
  );
  const yearsList = useMemo(
    () =>
      payrollOptions?.years?.length
        ? payrollOptions.years
        : Array.from({ length: 10 }, (_, i) => String(currentDate.getFullYear() - i)),
    [payrollOptions, currentDate]
  );

  const [viewStatus, setViewStatus] = useState("Active");
  const [hasSearched, setHasSearched] = useState(false);

  // Generate controls
  const [genStaffId, setGenStaffId] = useState("");
  const [genMonth, setGenMonth] = useState(currentMonthName);
  const [genYear, setGenYear] = useState(currentYearStr);

  // Search controls
  const [searchMonth, setSearchMonth] = useState(currentMonthName);
  const [searchYear, setSearchYear] = useState(currentYearStr);

  const [payDialog, setPayDialog] = useState({
    open: false,
    record: null,
    totalSalary: "",
    paymentMethod: "Cash",
    note: "",
  });
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    dispatch(fetchPayrollOptions());
  }, [dispatch]);

  const loadList = (targetStatus = viewStatus, month = searchMonth, year = searchYear) => {
    dispatch(
      fetchHumanResource({
        resource: "payroll",
        status: targetStatus,
        month: month || undefined,
        year: year || undefined,
      })
    );
  };

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    setHasSearched(true);
    loadList(viewStatus, searchMonth, searchYear);
  };

  const handleToggleViewStatus = () => {
    const next = viewStatus === "Active" ? "Inactive" : "Active";
    setViewStatus(next);
    if (hasSearched) {
      loadList(next, searchMonth, searchYear);
    }
  };

  const handleGeneratePayroll = async () => {
    if (!genStaffId) {
      setLocalError("Please select a User to generate payroll.");
      return;
    }
    const res = await dispatch(
      generatePayroll({
        staffId: genStaffId,
        month: genMonth,
        year: genYear,
      })
    );
    if (!res.error) {
      setHasSearched(true);
      setSearchMonth(genMonth);
      setSearchYear(genYear);
      loadList(viewStatus, genMonth, genYear);
    }
  };

  const handleOpenPay = (row) => {
    const d = row.data || {};
    setPayDialog({
      open: true,
      record: row,
      totalSalary: String(d.totalSalary ?? d.basicSalary ?? 0),
      paymentMethod: d.paymentMethod || "Cash",
      note: d.note || "",
    });
  };

  const handleSubmitPay = async () => {
    const res = await dispatch(
      payPayroll({
        id: payDialog.record._id,
        totalSalary: Number(payDialog.totalSalary || 0),
        paymentMethod: payDialog.paymentMethod,
        note: payDialog.note,
      })
    );
    if (!res.error) {
      setPayDialog({ open: false, record: null, totalSalary: "", paymentMethod: "Cash", note: "" });
    }
  };

  const handlePrintSlip = (row) => {
    const d = row.data || {};
    const win = window.open("", "_blank", "width=850,height=650");
    if (!win) {
      setLocalError("Popup blocked! Please allow popups to print salary slip.");
      return;
    }
    const schoolName = authUser?.school_name || authUser?.name || "SCHOOL";
    const schoolAddress = authUser?.address || "";

    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Salary Slip - ${d.name || ""}</title>
          <style>
            @page { size: A4 portrait; margin: 14mm; }
            body { font-family: Arial, sans-serif; color: #111827; padding: 20px; }
            .head { text-align: center; border-bottom: 2px solid #f05a28; padding-bottom: 10px; margin-bottom: 16px; }
            .head h2 { margin: 0; color: #f05a28; }
            .head p { margin: 4px 0 0; font-size: 12.5px; color: #4b5563; }
            .title { text-align: center; font-size: 16px; font-weight: 700; margin-bottom: 16px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; }
            th, td { border: 1px solid #d1d5db; padding: 8px 10px; text-align: left; }
            th { background: #f3f4f6; }
            .footer { margin-top: 50px; display: flex; justify-content: space-between; font-size: 12.5px; }
          </style>
        </head>
        <body>
          <div class="head">
            <h2>${schoolName}</h2>
            ${schoolAddress ? `<p>${schoolAddress}</p>` : ""}
          </div>
          <div class="title">SALARY SLIP (${d.month || ""} ${d.year || ""})</div>
          <table>
            <tr><th>Employee Name</th><td>${d.name || "-"}</td><th>Username</th><td>${d.username || "-"}</td></tr>
            <tr><th>Designation</th><td>${d.designation || "-"}</td><th>Generated By</th><td>${d.generatedBy || "-"}</td></tr>
            <tr><th>Basic Salary</th><td>₹ ${d.basicSalary ?? 0}</td><th>Total Salary</th><td><strong>₹ ${d.totalSalary ?? 0}</strong></td></tr>
            <tr><th>Payment Status</th><td>${d.paymentStatus || "Pending"}</td><th>Payment Method</th><td>${d.paymentMethod || "-"}</td></tr>
            <tr><th>Paid By</th><td>${d.paidBy || "-"}</td><th>Note</th><td>${d.note || "-"}</td></tr>
          </table>
          <div class="footer">
            <div>Employee Signature</div>
            <div>Authorized Signatory</div>
          </div>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: "#ecfdf5", minHeight: "100%", ...PAGE_SX }}>
      <Breadcrumbs sx={{ mb: 2, fontSize: 13 }}>
        <MuiLink component={RouterLink} underline="hover" color="inherit" to="/school">
          Home
        </MuiLink>
        <Typography color="inherit" fontSize={13}>
          Human Resource
        </Typography>
        <Typography color="text.primary" fontSize={13}>
          Payroll
        </Typography>
      </Breadcrumbs>

      <Card sx={{ borderRadius: 0.5, boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          {/* Header Row */}
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2.5}>
            <Typography sx={{ color: PRIMARY, fontWeight: 600, fontSize: 13.5 }}>
              Payroll
            </Typography>
            <Button
              variant="contained"
              onClick={handleToggleViewStatus}
              sx={{
                bgcolor: PRIMARY,
                "&:hover": { bgcolor: PRIMARY_HOVER },
                textTransform: "uppercase",
                fontWeight: 600,
                fontSize: 12,
                boxShadow: "none",
              }}
            >
              {viewStatus === "Active" ? "Show inactive" : "Show active"}
            </Button>
          </Stack>

          {/* Generate Payroll Row */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="flex-end"
            alignItems={{ xs: "stretch", md: "center" }}
            spacing={1.5}
            mb={2}
          >
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <Select
                displayEmpty
                value={genStaffId}
                onChange={(e) => setGenStaffId(e.target.value)}
                sx={{ height: 36, fontSize: 13, color: genStaffId ? "inherit" : "#9ca3af" }}
              >
                <MenuItem value="">Select User</MenuItem>
                {usersList.map((u) => (
                  <MenuItem key={u._id} value={u._id}>
                    {`${u.username || "-"}|${u.name || "-"}`}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 180 }}>
              <Select
                value={genMonth}
                onChange={(e) => setGenMonth(e.target.value)}
                sx={{ height: 36, fontSize: 13 }}
              >
                {monthsList.map((m) => (
                  <MenuItem key={m} value={m}>
                    {m}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 150 }}>
              <Select
                value={genYear}
                onChange={(e) => setGenYear(e.target.value)}
                sx={{ height: 36, fontSize: 13 }}
              >
                {yearsList.map((y) => (
                  <MenuItem key={y} value={y}>
                    {y}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button
              variant="outlined"
              disabled={saving}
              onClick={handleGeneratePayroll}
              sx={{
                borderColor: "#7c3aed",
                color: "#7c3aed",
                bgcolor: "#f5f3ff",
                height: 36,
                textTransform: "uppercase",
                fontWeight: 500,
                fontSize: 12.5,
                "&:hover": { bgcolor: "#ede9fe", borderColor: "#6d28d9" },
              }}
            >
              Generate payroll
            </Button>
          </Stack>

          {/* Search Filter Row */}
          <Stack
            component="form"
            onSubmit={handleSearch}
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            alignItems={{ xs: "stretch", sm: "center" }}
            mb={2}
          >
            <FormControl size="small" sx={{ minWidth: 240 }}>
              <Select
                value={searchMonth}
                onChange={(e) => setSearchMonth(e.target.value)}
                sx={{ height: 36, fontSize: 13 }}
              >
                {monthsList.map((m) => (
                  <MenuItem key={m} value={m}>
                    {m}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 240 }}>
              <Select
                value={searchYear}
                onChange={(e) => setSearchYear(e.target.value)}
                sx={{ height: 36, fontSize: 13 }}
              >
                {yearsList.map((y) => (
                  <MenuItem key={y} value={y}>
                    {y}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button
              type="submit"
              variant="contained"
              sx={{
                bgcolor: PRIMARY,
                "&:hover": { bgcolor: PRIMARY_HOVER },
                height: 36,
                px: 3,
                textTransform: "none",
                fontWeight: 600,
                fontSize: 13,
                boxShadow: "none",
              }}
            >
              Search
            </Button>
          </Stack>

          {/* Table */}
          <TableContainer sx={{ maxHeight: "65vh", border: "1px solid #ececec", borderRadius: 0.5 }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow sx={{ bgcolor: "#fafafa" }}>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>S.No</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Generated By</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Username</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Name</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Designation</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Month</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Year</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Basic Salary</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Total Salary</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Paid By</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Note</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Payment Method</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={14} align="center" sx={{ py: 5 }}>
                      <CircularProgress size={26} sx={{ color: PRIMARY }} />
                    </TableCell>
                  </TableRow>
                ) : !hasSearched || records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={14} align="center" sx={{ py: 6, color: "#9e9e9e" }}>
                      <InboxOutlined sx={{ fontSize: 38, color: "#cfd8dc", mb: 0.5 }} />
                      <Typography fontSize={12}>Nothing to show. Choose filters and press Search.</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  records.map((row, idx) => {
                    const d = row.data || {};
                    const isActive = (row.status || "Active") === "Active";
                    return (
                      <TableRow key={row._id} hover sx={{ "& td": { fontSize: 12, py: 0.9, whiteSpace: "nowrap" } }}>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell>{d.generatedBy || "-"}</TableCell>
                        <TableCell>{d.username || "-"}</TableCell>
                        <TableCell>{d.name || "-"}</TableCell>
                        <TableCell>{d.designation || "-"}</TableCell>
                        <TableCell>{d.month || "-"}</TableCell>
                        <TableCell>{d.year || "-"}</TableCell>
                        <TableCell>{d.basicSalary ?? 0}</TableCell>
                        <TableCell>{d.totalSalary ?? 0}</TableCell>
                        <TableCell>{d.paidBy || "-"}</TableCell>
                        <TableCell>{d.note || "-"}</TableCell>
                        <TableCell>{d.paymentMethod || "-"}</TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Chip
                              size="small"
                              label={d.paymentStatus || "Pending"}
                              color={d.paymentStatus === "Paid" ? "success" : "warning"}
                              variant="outlined"
                              sx={{ height: 22, fontSize: 11 }}
                            />
                            <Switch
                              size="small"
                              checked={isActive}
                              onChange={() =>
                                dispatch(
                                  updatePayrollStatus({
                                    id: row._id,
                                    status: isActive ? "Inactive" : "Active",
                                  })
                                )
                              }
                              sx={{
                                "& .MuiSwitch-switchBase.Mui-checked": { color: PRIMARY },
                                "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                                  bgcolor: PRIMARY,
                                },
                              }}
                            />
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.75}>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => handleOpenPay(row)}
                              sx={{
                                minWidth: 0,
                                px: 1,
                                py: 0.2,
                                fontSize: 11.5,
                                textTransform: "none",
                                color: "#16a34a",
                                borderColor: "#bbf7d0",
                                bgcolor: "#f0fdf4",
                              }}
                            >
                              {d.paymentStatus === "Paid" ? "Update Pay" : "Pay"}
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => handlePrintSlip(row)}
                              sx={{
                                minWidth: 0,
                                px: 1,
                                py: 0.2,
                                fontSize: 11.5,
                                textTransform: "none",
                                color: "#2563eb",
                                borderColor: "#bfdbfe",
                                bgcolor: "#eff6ff",
                              }}
                            >
                              Print Slip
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

      {/* Pay Modal */}
      <Dialog
        sx={DIALOG_SX}
        open={payDialog.open}
        onClose={() => setPayDialog({ open: false, record: null, totalSalary: "", paymentMethod: "Cash", note: "" })}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography fontWeight={600} fontSize={15}>
            Pay Salary ({payDialog.record?.data?.name || ""})
          </Typography>
          <IconButton
            size="small"
            onClick={() =>
              setPayDialog({ open: false, record: null, totalSalary: "", paymentMethod: "Cash", note: "" })
            }
          >
            <Close fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={1.5}>
            <TextField
              fullWidth
              size="small"
              type="number"
              label="Total Salary"
              value={payDialog.totalSalary}
              onChange={(e) => setPayDialog((p) => ({ ...p, totalSalary: e.target.value }))}
            />
            <FormControl fullWidth size="small">
              <Select
                value={payDialog.paymentMethod}
                onChange={(e) => setPayDialog((p) => ({ ...p, paymentMethod: e.target.value }))}
              >
                <MenuItem value="Cash">Cash</MenuItem>
                <MenuItem value="Bank Transfer">Bank Transfer</MenuItem>
                <MenuItem value="UPI">UPI</MenuItem>
                <MenuItem value="Cheque">Cheque</MenuItem>
              </Select>
            </FormControl>
            <TextField
              fullWidth
              size="small"
              label="Note"
              value={payDialog.note}
              onChange={(e) => setPayDialog((p) => ({ ...p, note: e.target.value }))}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() =>
              setPayDialog({ open: false, record: null, totalSalary: "", paymentMethod: "Cash", note: "" })
            }
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={saving}
            onClick={handleSubmitPay}
            sx={{ bgcolor: PRIMARY, "&:hover": { bgcolor: PRIMARY_HOVER } }}
          >
            {saving ? "Saving..." : "Submit"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(error || localError || success)}
        autoHideDuration={4000}
        onClose={() => {
          setLocalError("");
          dispatch(clearHumanResourceNotice());
        }}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          severity={error || localError ? "error" : "success"}
          onClose={() => {
            setLocalError("");
            dispatch(clearHumanResourceNotice());
          }}
        >
          {error || localError || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}