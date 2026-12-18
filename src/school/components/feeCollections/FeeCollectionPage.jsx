import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box, Button, TextField, Stack, Typography, Avatar, Chip,
  IconButton, Paper, Alert, Snackbar, CircularProgress, Radio,
  RadioGroup, FormControlLabel, FormControl, FormLabel, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions, Checkbox, Grow, Tooltip,
} from "@mui/material";
import Grid2 from "@mui/material/Grid2";
import { alpha, styled, keyframes } from "@mui/material/styles";
import {
  ArrowBack, Print, Visibility, Close, CheckCircle,
  Person, School, Phone, Badge, FamilyRestroom, Category, Tag, VerifiedUser,
} from "@mui/icons-material";
import {
  getStudentFeeDetails, collectFee, getStudentReceipts, clearFeeMessages,
} from "../../../state/feeCollectionSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

// ─── Theme (multi-colour) ─────────────────────────────────────────────────────
const C = {
  violet: "#7C3AED", violetDark: "#5B21B6", indigo: "#4F46E5",
  sky: "#0284C7", teal: "#0D9488", emerald: "#059669",
  amber: "#D97706", orange: "#EA580C", rose: "#E11D48", pink: "#DB2777",
  white: "#FFFFFF", ink: "#1E1B4B", gray: "#6B7280",
};
const RADIUS = 6;
const ROW_COLORS = [C.violet, C.sky, C.emerald, C.amber, C.pink, C.teal, C.indigo, C.orange];

// ─── Animations ───────────────────────────────────────────────────────────────
const fadeUp = keyframes`from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}`;
const slideRight = keyframes`from{opacity:0;transform:translateX(-12px)}to{opacity:1;transform:translateX(0)}`;
const flow = keyframes`0%{background-position:0% 50%}100%{background-position:200% 50%}`;
const pop = keyframes`0%{transform:scale(.85);opacity:0}100%{transform:scale(1);opacity:1}`;
const floaty = keyframes`0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}`;
const pulse = keyframes`0%{box-shadow:0 0 0 0 ${alpha(C.orange, 0.5)}}70%{box-shadow:0 0 0 8px ${alpha(C.orange, 0)}}100%{box-shadow:0 0 0 0 ${alpha(C.orange, 0)}}`;

// ─── Styled ───────────────────────────────────────────────────────────────────
const Page = styled(Box)({
  padding: "clamp(12px,2.5vw,26px)",
  minHeight: "100vh",
  fontFamily: "'DM Sans', sans-serif",
  background: `
    radial-gradient(circle at 6% 8%, ${alpha(C.violet, 0.12)} 0, transparent 40%),
    radial-gradient(circle at 94% 14%, ${alpha(C.sky, 0.12)} 0, transparent 38%),
    radial-gradient(circle at 85% 95%, ${alpha(C.pink, 0.1)} 0, transparent 40%),
    radial-gradient(circle at 8% 92%, ${alpha(C.emerald, 0.1)} 0, transparent 38%),
    #FBFAFF`,
});

const Card = styled(Paper)({
  background: C.white,
  border: `1px solid ${alpha(C.violet, 0.13)}`,
  borderRadius: RADIUS,
  boxShadow: `0 1px 2px ${alpha(C.ink, 0.05)}, 0 6px 20px ${alpha(C.ink, 0.05)}`,
  animation: `${fadeUp} .4s cubic-bezier(.2,.8,.2,1) both`,
});

const Btn = styled(Button, { shouldForwardProp: (p) => p !== "tone" })(({ tone = C.violet }) => ({
  borderRadius: RADIUS,
  textTransform: "none",
  fontWeight: 600,
  fontSize: "0.74rem",
  padding: "5px 14px",
  transition: "transform .2s ease, box-shadow .2s ease, background-color .2s ease",
  "&:hover": { transform: "translateY(-2px)", boxShadow: `0 6px 14px ${alpha(tone, 0.35)}` },
  "&:disabled": { opacity: 0.45 },
}));

const GradientBtn = styled(Button)({
  borderRadius: RADIUS,
  textTransform: "none",
  fontWeight: 600,
  fontSize: "0.76rem",
  color: C.white,
  backgroundSize: "200% 100%",
  backgroundImage: `linear-gradient(90deg, ${C.violet}, ${C.indigo}, ${C.sky}, ${C.violet})`,
  boxShadow: `0 3px 10px ${alpha(C.violet, 0.35)}`,
  transition: "transform .2s ease, box-shadow .2s ease",
  "&:hover": { animation: `${flow} 2.2s linear infinite`, transform: "translateY(-1px)", boxShadow: `0 6px 16px ${alpha(C.violet, 0.45)}` },
  "&:disabled": { opacity: 0.5, color: C.white },
});

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: `${RADIUS}px`,
    fontSize: "0.78rem",
    transition: "box-shadow .2s ease",
    "& fieldset": { borderColor: alpha(C.violet, 0.22), transition: "border-color .2s" },
    "&:hover fieldset": { borderColor: alpha(C.violet, 0.5) },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${alpha(C.violet, 0.12)}` },
    "&.Mui-focused fieldset": { borderColor: C.violet, borderWidth: 1.5 },
  },
  "& .MuiInputLabel-root": { fontSize: "0.78rem" },
};
const Field = styled(TextField)(inputSx);

const IconAction = styled(IconButton, { shouldForwardProp: (p) => p !== "tone" })(({ tone = C.violet }) => ({
  color: tone,
  background: alpha(tone, 0.1),
  borderRadius: 5,
  padding: 5,
  transition: "all .2s cubic-bezier(.2,.8,.2,1)",
  "&:hover": { background: tone, color: C.white, transform: "translateY(-2px) scale(1.08)", boxShadow: `0 4px 10px ${alpha(tone, 0.4)}` },
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 }).format(n || 0);
const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" }) : "—";

const thSx = { fontWeight: 700, fontSize: "0.62rem", color: "#374151", whiteSpace: "nowrap", letterSpacing: 0.4, textTransform: "uppercase", py: 1.1, borderBottom: `1px solid ${alpha(C.violet, 0.12)}` };
const tdSx = { fontSize: "0.74rem", py: 0.9 };
const checkSx = { color: alpha(C.violet, 0.6), "&.Mui-checked": { color: C.violet }, transition: "transform .15s", "&:hover": { transform: "scale(1.12)" } };

const InfoBox = ({ icon: Icon, label, value, tone, delay = 0, valueColor }) => (
  <Stack
    direction="row" spacing={1} alignItems="center"
    sx={{
      p: 1, borderRadius: "5px", bgcolor: alpha(tone, 0.06), borderLeft: `3px solid ${tone}`,
      animation: `${slideRight} .45s ease ${delay}s both`,
      transition: "transform .2s ease, background-color .2s ease",
      "&:hover": { transform: "translateX(3px)", bgcolor: alpha(tone, 0.12) },
    }}
  >
    <Box sx={{ p: 0.6, borderRadius: "50%", bgcolor: alpha(tone, 0.15), color: tone, display: "flex" }}>
      <Icon sx={{ fontSize: 14 }} />
    </Box>
    <Box minWidth={0}>
      <Typography sx={{ fontSize: "0.58rem", color: C.gray, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</Typography>
      <Typography noWrap sx={{ fontSize: "0.76rem", fontWeight: 600, color: valueColor || C.ink }}>{value}</Typography>
    </Box>
  </Stack>
);

const dialogHeader = (gradient) => ({ background: gradient, color: C.white, py: 1.5 });
const closeBtnSx = { color: C.white, border: `1px solid ${alpha(C.white, 0.35)}`, borderRadius: "5px", "&:hover": { bgcolor: alpha(C.white, 0.18) } };

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function FeeCollectionPage() {
  useDocumentTitle("Student Fees");
  const { studentId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { studentFeeDetails, studentFeeLoading, receipts, submitLoading, error, successMsg } = useSelector((s) => s.feeCollection);

  const [selected, setSelected] = useState([]);
  const [collectDlg, setCollectDlg] = useState(false);
  const [receiptsDlg, setReceiptsDlg] = useState(false);
  const [form, setForm] = useState({ date: new Date().toISOString().split("T")[0], paidAmount: "", discountAmount: "0", fineAmount: "0", paymentMode: "Cash", note: "" });

  useEffect(() => {
    if (studentId) {
      dispatch(getStudentFeeDetails(studentId));
      dispatch(getStudentReceipts(studentId));
    }
  }, [dispatch, studentId]);

  useEffect(() => {
    if (successMsg || error) {
      const t = setTimeout(() => dispatch(clearFeeMessages()), 3500);
      return () => clearTimeout(t);
    }
  }, [successMsg, error, dispatch]);

  const student = studentFeeDetails?.student;
  const payments = studentFeeDetails?.payments || [];
  const summary = studentFeeDetails?.summary || {};

  const handleSelectAll = (e) => setSelected(e.target.checked ? payments.map((p) => p._id) : []);
  const handleSelect = (id) => setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

  const selectedPayments = payments.filter((p) => selected.includes(p._id));
  const selectedTotal = selectedPayments.reduce((sum, p) => sum + p.totalAmount, 0);

  const handleCollect = async () => {
    if (!form.paidAmount || parseFloat(form.paidAmount) <= 0) return;
    const result = await dispatch(collectFee({ ...form, studentId }));
    if (collectFee.fulfilled.match(result)) {
      setCollectDlg(false);
      setSelected([]);
      setForm({ date: new Date().toISOString().split("T")[0], paidAmount: "", discountAmount: "0", fineAmount: "0", paymentMode: "Cash", note: "" });
      dispatch(getStudentFeeDetails(studentId));
      dispatch(getStudentReceipts(studentId));
    }
  };

  if (studentFeeLoading) return (
    <Page>
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
        <CircularProgress sx={{ color: C.violet }} />
      </Box>
    </Page>
  );

  if (!student) return (
    <Page>
      <Card sx={{ p: 4, textAlign: "center" }}>
        <Typography sx={{ fontSize: "0.9rem", fontWeight: 600, color: C.rose }}>Student not found</Typography>
        <Button onClick={() => navigate("/school/fee-collection")} sx={{ mt: 2, textTransform: "none", fontSize: "0.78rem", color: C.violet }}>Go Back</Button>
      </Card>
    </Page>
  );

  const fullName = student.firstName
    ? `${student.firstName} ${student.lastName || ""}`.trim()
    : student.studentName || "Unknown Student";

  const totalAmt = payments.reduce((s, p) => s + p.totalAmount, 0);
  const totalBal = payments.reduce((s, p) => s + (p.totalAmount - p.paidAmount), 0);

  const infoFields = [
    [Person, "Name", fullName, C.violet],
    [School, "Class (Section)", `${student.class?.class_text || "N/A"} (${student.section || "N/A"})`, C.indigo],
    [FamilyRestroom, "Father Name", student.fatherName || "N/A", C.amber],
    [Badge, "Admission No", student.admissionNo || student.admissionNumber || "N/A", C.sky],
    [Phone, "Mobile Number", student.mobileNumber || "N/A", C.pink],
    [Tag, "Roll Number", student.rollNumber || "N/A", C.teal],
    [Category, "Category", student.category || "N/A", C.orange],
    [VerifiedUser, "RTE", student.rte ? "Yes" : "No", student.rte ? C.emerald : C.rose],
  ];

  return (
    <Page>
      {/* Animated colour strip */}
      <Box sx={{ height: 3, borderRadius: 1, mb: 2, backgroundSize: "200% 100%", backgroundImage: `linear-gradient(90deg, ${C.violet}, ${C.sky}, ${C.emerald}, ${C.amber}, ${C.pink}, ${C.violet})`, animation: `${flow} 6s linear infinite` }} />

      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={1.2} mb={2} sx={{ animation: `${fadeUp} .35s ease` }}>
        <Tooltip title="Back">
          <IconButton
            onClick={() => navigate("/school/fee-collection")}
            sx={{ bgcolor: alpha(C.violet, 0.1), color: C.violet, borderRadius: "5px", p: 0.8, transition: "all .2s", "&:hover": { bgcolor: alpha(C.violet, 0.2), transform: "translateX(-3px)" } }}
          >
            <ArrowBack sx={{ fontSize: 18 }} />
          </IconButton>
        </Tooltip>
        <Typography sx={{ fontWeight: 800, fontSize: "1rem", backgroundImage: `linear-gradient(90deg, ${C.violetDark}, ${C.pink})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          Student Fees
        </Typography>
        <Chip
          label="Back" size="small" onClick={() => navigate("/school/fee-collection")}
          sx={{ ml: "auto", height: 22, fontSize: "0.68rem", fontWeight: 600, borderRadius: "4px", bgcolor: alpha(C.indigo, 0.1), color: C.indigo, cursor: "pointer", transition: "all .2s", "&:hover": { bgcolor: alpha(C.indigo, 0.2) } }}
        />
      </Stack>

      {/* Student Info */}
      <Card sx={{ p: 2, mb: 2, borderTop: `3px solid ${C.violet}` }}>
        <Grid2 container spacing={2} alignItems="center">
          <Grid2 size={{ xs: 12, sm: 2 }} sx={{ display: "flex", justifyContent: { xs: "center", sm: "flex-start" } }}>
            <Avatar
              src={student.photo || student.profileImage}
              sx={{
                width: 76, height: 76, fontSize: "1.9rem", fontWeight: 700, color: C.white,
                backgroundImage: `linear-gradient(135deg, ${C.violet}, ${C.pink})`,
                border: `3px solid ${C.white}`,
                boxShadow: `0 4px 14px ${alpha(C.violet, 0.4)}`,
                animation: `${pop} .5s cubic-bezier(.2,.8,.2,1)`,
              }}
            >
              {fullName[0]?.toUpperCase()}
            </Avatar>
          </Grid2>
          <Grid2 size={{ xs: 12, sm: 10 }}>
            <Grid2 container spacing={1}>
              {infoFields.map(([Icon, label, value, tone], i) => (
                <Grid2 key={label} size={{ xs: 6, sm: 3 }}>
                  <InfoBox icon={Icon} label={label} value={value} tone={tone} delay={i * 0.05} valueColor={label === "RTE" ? tone : undefined} />
                </Grid2>
              ))}
            </Grid2>
          </Grid2>
        </Grid2>
      </Card>

      {/* Action Buttons */}
      <Card sx={{ p: 1.3, mb: 2, borderTop: `3px solid ${C.orange}`, animationDelay: ".08s" }}>
        <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center" sx={{ gap: 1 }}>
          <Btn tone={C.indigo} variant="outlined" startIcon={<Print sx={{ fontSize: 15 }} />} disabled={selected.length === 0}
            sx={{ borderColor: alpha(C.indigo, 0.4), color: C.indigo, "&:hover": { borderColor: C.indigo, bgcolor: alpha(C.indigo, 0.07) } }}>
            Print Selected
          </Btn>
          <Btn tone={C.orange} variant="contained" startIcon={<CheckCircle sx={{ fontSize: 15 }} />} disabled={selected.length === 0} onClick={() => setCollectDlg(true)}
            sx={{
              backgroundImage: `linear-gradient(135deg, ${C.orange}, ${C.amber})`, color: C.white,
              ...(selected.length > 0 && { animation: `${pulse} 1.8s infinite` }),
              "&.Mui-disabled": { color: alpha(C.white, 0.8) },
            }}>
            Collect Selected{selected.length > 0 ? ` (${selected.length})` : ""}
          </Btn>
          <Btn tone={C.emerald} variant="contained" startIcon={<Visibility sx={{ fontSize: 15 }} />} onClick={() => setReceiptsDlg(true)}
            sx={{ backgroundImage: `linear-gradient(135deg, ${C.emerald}, ${C.teal})`, color: C.white }}>
            View Receipts
          </Btn>
          <Chip label={`Total Due Amount ${fmt(0)}`} sx={{ height: 24, borderRadius: "4px", bgcolor: alpha(C.rose, 0.1), color: C.rose, fontWeight: 700, fontSize: "0.68rem" }} />
          <Chip label={`Total Paid Amount ${fmt(summary.totalPaid || 0)}`} sx={{ height: 24, borderRadius: "4px", bgcolor: alpha(C.emerald, 0.1), color: C.emerald, fontWeight: 700, fontSize: "0.68rem" }} />
          <Typography sx={{ ml: "auto", fontSize: "0.7rem", color: C.gray }}>Date: {fmtDate(new Date())}</Typography>
        </Stack>
      </Card>

      {/* Fee Table */}
      <Card sx={{ p: 0, overflow: "hidden", borderTop: `3px solid ${C.sky}`, animationDelay: ".14s" }}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ background: `linear-gradient(90deg, ${alpha(C.violet, 0.07)}, ${alpha(C.sky, 0.07)}, ${alpha(C.emerald, 0.07)})` }}>
                <TableCell padding="checkbox" sx={{ borderBottom: `1px solid ${alpha(C.violet, 0.12)}` }}>
                  <Checkbox size="small" checked={selected.length === payments.length && payments.length > 0} onChange={handleSelectAll} sx={checkSx} />
                </TableCell>
                {["Fees Group", "Fees Code", "Due Date", "Status", "Amount (₹)", "Payment ID", "Mode", "Date", "Discount (₹)", "Fine (₹)", "Paid (₹)", "Balance (₹)", "Action"].map((h) => (
                  <TableCell key={h} sx={thSx}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {payments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={14} align="center" sx={{ py: 5 }}>
                    <Box sx={{ width: 48, height: 48, borderRadius: "50%", bgcolor: alpha(C.violet, 0.1), display: "flex", alignItems: "center", justifyContent: "center", mx: "auto", mb: 1, animation: `${floaty} 3s ease-in-out infinite` }}>
                      <Badge sx={{ color: C.violet }} />
                    </Box>
                    <Typography sx={{ fontSize: "0.78rem", color: C.gray }}>No fees found</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                payments.map((p, i) => {
                  const tone = ROW_COLORS[i % ROW_COLORS.length];
                  const isSel = selected.includes(p._id);
                  const statusColor = p.status === "Paid" ? C.emerald : C.amber;
                  return (
                    <TableRow
                      key={p._id} hover
                      sx={{
                        borderLeft: "3px solid transparent",
                        bgcolor: isSel ? alpha(C.orange, 0.07) : "transparent",
                        borderLeftColor: isSel ? C.orange : "transparent",
                        transition: "all .2s ease",
                        animation: `${fadeUp} .35s cubic-bezier(.2,.8,.2,1) ${i * 0.04}s both`,
                        "&:hover": { bgcolor: alpha(tone, 0.06), borderLeftColor: tone, transform: "translateX(2px)" },
                      }}
                    >
                      <TableCell padding="checkbox"><Checkbox size="small" checked={isSel} onChange={() => handleSelect(p._id)} sx={checkSx} /></TableCell>
                      <TableCell sx={{ ...tdSx, fontWeight: 600, color: C.ink }}>Balance Master</TableCell>
                      <TableCell sx={tdSx}>Previous Session Balance</TableCell>
                      <TableCell sx={tdSx}>{fmtDate(p.date)}</TableCell>
                      <TableCell>
                        <Chip label={p.status} size="small" sx={{ fontSize: "0.62rem", height: 19, fontWeight: 700, borderRadius: "4px", bgcolor: alpha(statusColor, 0.12), color: statusColor }} />
                      </TableCell>
                      <TableCell sx={{ ...tdSx, fontWeight: 600, color: C.violet }}>{fmt(p.totalAmount)}</TableCell>
                      <TableCell sx={{ ...tdSx, fontFamily: "monospace" }}>{p.paymentId || "—"}</TableCell>
                      <TableCell sx={tdSx}>
                        {p.paymentMode ? <Chip label={p.paymentMode} size="small" sx={{ height: 19, fontSize: "0.62rem", fontWeight: 600, borderRadius: "4px", bgcolor: alpha(C.sky, 0.1), color: C.sky }} /> : "—"}
                      </TableCell>
                      <TableCell sx={tdSx}>{fmtDate(p.date)}</TableCell>
                      <TableCell sx={{ ...tdSx, color: C.amber }}>{fmt(p.discountAmount)}</TableCell>
                      <TableCell sx={{ ...tdSx, color: C.orange }}>{fmt(p.fineAmount)}</TableCell>
                      <TableCell sx={{ ...tdSx, fontWeight: 700, color: C.emerald }}>{fmt(p.paidAmount)}</TableCell>
                      <TableCell sx={{ ...tdSx, fontWeight: 700, color: C.rose }}>{fmt(p.totalAmount - p.paidAmount)}</TableCell>
                      <TableCell>
                        <IconAction tone={C.violet} size="small"><Visibility sx={{ fontSize: 15 }} /></IconAction>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
              {payments.length > 0 && (
                <TableRow sx={{ background: `linear-gradient(90deg, ${alpha(C.violet, 0.1)}, ${alpha(C.pink, 0.08)})` }}>
                  <TableCell colSpan={4} sx={{ fontWeight: 800, fontSize: "0.76rem", color: C.violetDark, borderBottom: "none" }}>Grand Total</TableCell>
                  <TableCell sx={{ fontWeight: 800, fontSize: "0.76rem", color: C.violet, borderBottom: "none" }}>{fmt(totalAmt)}</TableCell>
                  <TableCell colSpan={3} sx={{ borderBottom: "none" }} />
                  <TableCell sx={{ fontWeight: 800, fontSize: "0.76rem", color: C.amber, borderBottom: "none" }}>{fmt(payments.reduce((s, p) => s + p.discountAmount, 0))}</TableCell>
                  <TableCell sx={{ fontWeight: 800, fontSize: "0.76rem", color: C.orange, borderBottom: "none" }}>{fmt(payments.reduce((s, p) => s + p.fineAmount, 0))}</TableCell>
                  <TableCell sx={{ fontWeight: 800, fontSize: "0.76rem", color: C.emerald, borderBottom: "none" }}>{fmt(payments.reduce((s, p) => s + p.paidAmount, 0))}</TableCell>
                  <TableCell sx={{ fontWeight: 800, fontSize: "0.76rem", color: C.rose, borderBottom: "none" }}>{fmt(totalBal)}</TableCell>
                  <TableCell sx={{ borderBottom: "none" }} />
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Collect Dialog */}
      <Dialog open={collectDlg} onClose={() => setCollectDlg(false)} maxWidth="sm" fullWidth slots={{ transition: Grow }}
        slotProps={{ paper: { sx: { borderRadius: `${RADIUS + 2}px`, overflow: "hidden" } } }}>
        <DialogTitle sx={dialogHeader(`linear-gradient(120deg, ${C.orange} 0%, ${C.pink} 60%, ${C.violet} 100%)`)}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack direction="row" spacing={1.2} alignItems="center">
              <Box sx={{ p: 0.7, borderRadius: "50%", bgcolor: alpha(C.white, 0.2), display: "flex" }}><CheckCircle sx={{ fontSize: 17 }} /></Box>
              <Typography sx={{ fontWeight: 700, fontSize: "0.88rem" }}>Collect Fees</Typography>
            </Stack>
            <IconButton size="small" onClick={() => setCollectDlg(false)} sx={closeBtnSx}><Close sx={{ fontSize: 15 }} /></IconButton>
          </Stack>
        </DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          <Stack spacing={1.8} sx={{ mt: 1 }}>
            <Field size="small" label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} slotProps={{ inputLabel: { shrink: true } }} fullWidth />
            <Field size="small" label="Paid Amount (₹) *" type="number" value={form.paidAmount} onChange={(e) => setForm({ ...form, paidAmount: e.target.value })} fullWidth />
            <Grid2 container spacing={1.5}>
              <Grid2 size={6}><Field size="small" label="Discount Amount (₹)" type="number" value={form.discountAmount} onChange={(e) => setForm({ ...form, discountAmount: e.target.value })} fullWidth /></Grid2>
              <Grid2 size={6}><Field size="small" label="Fine Amount (₹)" type="number" value={form.fineAmount} onChange={(e) => setForm({ ...form, fineAmount: e.target.value })} fullWidth /></Grid2>
            </Grid2>
            <FormControl component="fieldset">
              <FormLabel sx={{ fontSize: "0.74rem", fontWeight: 700, color: C.violet, mb: 0.5, "&.Mui-focused": { color: C.violet } }}>Payment Mode *</FormLabel>
              <RadioGroup row value={form.paymentMode} onChange={(e) => setForm({ ...form, paymentMode: e.target.value })} sx={{ gap: 0.5 }}>
                {[["Cash", C.emerald], ["Cheque", C.sky], ["DD", C.indigo], ["Bank Transfer", C.teal], ["UPI", C.pink], ["Card", C.amber]].map(([m, tone]) => (
                  <FormControlLabel
                    key={m} value={m}
                    sx={{
                      m: 0, pr: 1, borderRadius: "5px", border: `1px solid ${form.paymentMode === m ? tone : alpha(tone, 0.2)}`,
                      bgcolor: form.paymentMode === m ? alpha(tone, 0.1) : "transparent", transition: "all .2s ease",
                      "&:hover": { bgcolor: alpha(tone, 0.08), transform: "translateY(-1px)" },
                    }}
                    control={<Radio size="small" sx={{ color: alpha(tone, 0.6), "&.Mui-checked": { color: tone }, p: 0.7 }} />}
                    label={<Typography sx={{ fontSize: "0.72rem", fontWeight: 600, color: form.paymentMode === m ? tone : "#374151" }}>{m}</Typography>}
                  />
                ))}
              </RadioGroup>
            </FormControl>
            <Field size="small" label="Note" multiline rows={2} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} fullWidth />
            {selected.length > 0 && (
              <Box sx={{ p: 1.3, borderRadius: `${RADIUS}px`, background: `linear-gradient(120deg, ${alpha(C.violet, 0.08)}, ${alpha(C.pink, 0.08)})`, border: `1px solid ${alpha(C.violet, 0.2)}`, animation: `${fadeUp} .3s ease` }}>
                <Typography sx={{ fontSize: "0.7rem", color: C.gray }}>Selected Fees: {selected.length}</Typography>
                <Typography sx={{ fontSize: "0.88rem", fontWeight: 800, color: C.violet }}>Total: {fmt(selectedTotal)}</Typography>
              </Box>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2.4, py: 1.5, borderTop: `1px solid ${alpha(C.violet, 0.1)}`, bgcolor: alpha(C.violet, 0.03) }}>
          <Button onClick={() => setCollectDlg(false)} sx={{ textTransform: "none", fontSize: "0.76rem", color: "#374151", fontWeight: 600 }}>Cancel</Button>
          <GradientBtn onClick={handleCollect} disabled={submitLoading || !form.paidAmount}>
            {submitLoading ? <CircularProgress size={18} color="inherit" /> : "Collect Fee"}
          </GradientBtn>
        </DialogActions>
      </Dialog>

      {/* Receipts Dialog */}
      <Dialog open={receiptsDlg} onClose={() => setReceiptsDlg(false)} maxWidth="md" fullWidth slots={{ transition: Grow }}
        slotProps={{ paper: { sx: { borderRadius: `${RADIUS + 2}px`, overflow: "hidden" } } }}>
        <DialogTitle sx={dialogHeader(`linear-gradient(120deg, ${C.emerald} 0%, ${C.teal} 55%, ${C.sky} 100%)`)}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack direction="row" spacing={1.2} alignItems="center">
              <Box sx={{ p: 0.7, borderRadius: "50%", bgcolor: alpha(C.white, 0.2), display: "flex" }}><Visibility sx={{ fontSize: 17 }} /></Box>
              <Typography sx={{ fontWeight: 700, fontSize: "0.88rem" }}>View Receipts</Typography>
            </Stack>
            <IconButton size="small" onClick={() => setReceiptsDlg(false)} sx={closeBtnSx}><Close sx={{ fontSize: 15 }} /></IconButton>
          </Stack>
        </DialogTitle>
        <DialogContent sx={{ p: 0 }}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ background: `linear-gradient(90deg, ${alpha(C.emerald, 0.09)}, ${alpha(C.sky, 0.09)})` }}>
                  {["SR", "Date", "Amount", "Action"].map((h) => <TableCell key={h} sx={thSx}>{h}</TableCell>)}
                </TableRow>
              </TableHead>
              <TableBody>
                {receipts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 5 }}>
                      <Typography sx={{ fontSize: "0.78rem", color: C.gray }}>No receipts found</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  receipts.map((r, i) => {
                    const tone = ROW_COLORS[i % ROW_COLORS.length];
                    return (
                      <TableRow key={r._id} hover
                        sx={{ borderLeft: "3px solid transparent", transition: "all .2s", animation: `${fadeUp} .3s ease ${i * 0.04}s both`, "&:hover": { bgcolor: alpha(tone, 0.06), borderLeftColor: tone } }}>
                        <TableCell sx={tdSx}>
                          <Chip label={i + 1} size="small" sx={{ height: 19, minWidth: 24, fontSize: "0.64rem", fontWeight: 700, borderRadius: "4px", bgcolor: alpha(tone, 0.12), color: tone }} />
                        </TableCell>
                        <TableCell sx={tdSx}>{fmtDate(r.date)}</TableCell>
                        <TableCell sx={{ ...tdSx, fontWeight: 700, color: C.emerald }}>{fmt(r.amount)}</TableCell>
                        <TableCell><IconAction tone={C.indigo} size="small"><Print sx={{ fontSize: 15 }} /></IconAction></TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
      </Dialog>

      {/* Snackbars */}
      <Snackbar open={!!successMsg} autoHideDuration={3000} onClose={() => dispatch(clearFeeMessages())} anchorOrigin={{ vertical: "bottom", horizontal: "center" }} sx={{ zIndex: 9999 }}>
        <Alert severity="success" variant="filled" onClose={() => dispatch(clearFeeMessages())} sx={{ borderRadius: `${RADIUS}px`, fontWeight: 600, fontSize: "0.76rem", background: `linear-gradient(120deg, ${C.emerald}, ${C.teal})` }}>{successMsg}</Alert>
      </Snackbar>
      <Snackbar open={!!error} autoHideDuration={4000} onClose={() => dispatch(clearFeeMessages())} anchorOrigin={{ vertical: "bottom", horizontal: "center" }} sx={{ zIndex: 9999 }}>
        <Alert severity="error" variant="filled" onClose={() => dispatch(clearFeeMessages())} sx={{ borderRadius: `${RADIUS}px`, fontWeight: 600, fontSize: "0.76rem", background: `linear-gradient(120deg, ${C.rose}, ${C.pink})` }}>{error}</Alert>
      </Snackbar>
    </Page>
  );
}