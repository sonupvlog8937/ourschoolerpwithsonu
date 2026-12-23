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
import { fetchSchoolData } from "../../../state/schoolSlice";

const PRIMARY = "#059669";
const PRIMARY_HOVER = "#047857";

const escapeHtml = (val) =>
  String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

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
  const schoolData = useSelector((state) => state.school?.data);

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
    if (!schoolData) {
      dispatch(fetchSchoolData());
    }
  }, [dispatch, schoolData]);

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
    const s = schoolData || authUser || {};
    const schoolName = s.school_name || s.name || "SCHOOL";
    const schoolAddress = String(s.address || "").trim();
    const schoolPhone = s.phone || s.officeNo || s.helpNo || "";
    const schoolEmail = s.email || "";
    const schoolLogo = s.school_image || authUser?.image_url || "";
    const principalSignature = s.principalSignature || "";
    const contactLine = [
      schoolPhone ? `Phone: ${escapeHtml(schoolPhone)}` : "",
      schoolEmail ? `Email: ${escapeHtml(schoolEmail)}` : "",
    ]
      .filter(Boolean)
      .join(" &nbsp;|&nbsp; ");

    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Salary Slip - ${escapeHtml(d.name || "")}</title>
          <style>
            @page { size: A4 portrait; margin: 14mm; }
            * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            body { font-family: Arial, sans-serif; color: #111827; padding: 20px; margin: 0; }
            .head {
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 14px;
              border-bottom: 2.5px solid #f05a28;
              padding-bottom: 12px;
              margin-bottom: 16px;
            }
            .head-logo {
              width: 64px;
              height: 64px;
              object-fit: contain;
              border-radius: 6px;
              flex-shrink: 0;
            }
            .head-info { text-align: center; }
            .head h2 { margin: 0; color: #f05a28; font-size: 20px; letter-spacing: 0.4px; text-transform: uppercase; }
            .head p { margin: 3px 0 0; font-size: 12px; color: #374151; line-height: 1.4; }
            .head .contact { font-size: 11.5px; color: #4b5563; font-weight: 600; margin-top: 3px; }
            .title { text-align: center; font-size: 15px; font-weight: 700; margin-bottom: 16px; letter-spacing: 0.4px; color: #0f172a; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; }
            th, td { border: 1px solid #d1d5db; padding: 8px 10px; text-align: left; }
            th { background: #f3f4f6; font-weight: 600; color: #1f2937; }
            .footer { margin-top: 56px; display: flex; justify-content: space-between; align-items: flex-end; font-size: 12.5px; }
            .sig-box { text-align: center; min-width: 140px; }
            .sig-img { height: 34px; max-width: 130px; object-fit: contain; display: block; margin: 0 auto 4px; }
            .sig-line { border-top: 1px solid #6b7280; padding-top: 4px; }
          </style>
        </head>
        <body>
          <div class="head">
            ${schoolLogo ? `<img class="head-logo" src="${escapeHtml(schoolLogo)}" alt="School Logo" />` : ""}
            <div class="head-info">
              <h2>${escapeHtml(schoolName)}</h2>
              ${schoolAddress ? `<p>${escapeHtml(schoolAddress)}</p>` : ""}
              ${contactLine ? `<p class="contact">${contactLine}</p>` : ""}
            </div>
          </div>
          <div class="title">SALARY SLIP (${escapeHtml(d.month || "")} ${escapeHtml(d.year || "")})</div>
          <table>
            <tr><th>Employee Name</th><td>${escapeHtml(d.name || "-")}</td><th>Username</th><td>${escapeHtml(d.username || "-")}</td></tr>
            <tr><th>Designation</th><td>${escapeHtml(d.designation || "-")}</td><th>Generated By</th><td>${escapeHtml(d.generatedBy || "-")}</td></tr>
            <tr><th>Basic Salary</th><td>₹ ${escapeHtml(d.basicSalary ?? 0)}</td><th>Total Salary</th><td><strong>₹ ${escapeHtml(d.totalSalary ?? 0)}</strong></td></tr>
            <tr><th>Payment Status</th><td>${escapeHtml(d.paymentStatus || "Pending")}</td><th>Payment Method</th><td>${escapeHtml(d.paymentMethod || "-")}</td></tr>
            <tr><th>Paid By</th><td>${escapeHtml(d.paidBy || "-")}</td><th>Note</th><td>${escapeHtml(d.note || "-")}</td></tr>
          </table>
          <div class="footer">
            <div class="sig-box"><div class="sig-line">Employee Signature</div></div>
            <div class="sig-box">
              ${principalSignature ? `<img class="sig-img" src="${escapeHtml(principalSignature)}" alt="Authorized Signatory" />` : ""}
              <div class="sig-line">Authorized Signatory</div>
            </div>
          </div>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 450);
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: "#ecfdf5", minHeight: "100%", ...PAGE_SX }}>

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