import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Grid,
  Stack,
} from '@mui/material';
import { alpha, keyframes } from '@mui/material/styles';
import PrintIcon from '@mui/icons-material/Print';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PersonIcon from '@mui/icons-material/Person';
import SchoolIcon from '@mui/icons-material/School';
import PhoneIcon from '@mui/icons-material/Phone';
import EventIcon from '@mui/icons-material/Event';
import BadgeIcon from '@mui/icons-material/Badge';
import FamilyRestroomIcon from '@mui/icons-material/FamilyRestroom';
import { getStudentDemandBill } from '../../../state/feeCollectionSlice';
import { useReactToPrint } from 'react-to-print';

// ─── Tokens ───────────────────────────────────────────────────────────────────
const C = {
  violet: '#7C3AED',
  violetDark: '#5B21B6',
  indigo: '#4F46E5',
  sky: '#0284C7',
  teal: '#0D9488',
  emerald: '#059669',
  amber: '#D97706',
  orange: '#EA580C',
  rose: '#E11D48',
  pink: '#DB2777',
  ink: '#1E1B4B',
  gray: '#6B7280',
};
const RADIUS = 6;

// ─── Animations ───────────────────────────────────────────────────────────────
const fadeUp = keyframes`from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}`;
const slideRight = keyframes`from{opacity:0;transform:translateX(-12px)}to{opacity:1;transform:translateX(0)}`;
const flow = keyframes`0%{background-position:0% 50%}100%{background-position:200% 50%}`;
const pop = keyframes`0%{transform:scale(.9);opacity:0}100%{transform:scale(1);opacity:1}`;

// Keep colours when printing
const exactColors = { WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' };

const thSx = {
  fontWeight: 700,
  fontSize: '0.64rem',
  color: '#fff',
  py: 1,
  letterSpacing: 0.4,
  textTransform: 'uppercase',
  border: 'none',
  ...exactColors,
};
const tdSx = { fontSize: '0.74rem', py: 0.9, borderBottom: `1px solid ${alpha(C.violet, 0.1)}` };

const InfoItem = ({ icon: Icon, label, value, tone, delay = 0 }) => (
  <Stack
    direction="row"
    spacing={1.2}
    alignItems="center"
    sx={{
      p: 1.1,
      borderRadius: '5px',
      bgcolor: alpha(tone, 0.06),
      borderLeft: `3px solid ${tone}`,
      mb: 1,
      animation: `${slideRight} .45s ease ${delay}s both`,
      transition: 'transform .2s ease, background-color .2s ease',
      '&:hover': { transform: 'translateX(3px)', bgcolor: alpha(tone, 0.12) },
      ...exactColors,
    }}
  >
    <Box sx={{ p: 0.6, borderRadius: '50%', bgcolor: alpha(tone, 0.15), color: tone, display: 'flex' }}>
      <Icon sx={{ fontSize: 15 }} />
    </Box>
    <Box>
      <Typography sx={{ fontSize: '0.6rem', color: C.gray, textTransform: 'uppercase', letterSpacing: 0.5 }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: C.ink }}>{value}</Typography>
    </Box>
  </Stack>
);

const StudentDemandBillPrint = () => {
  const { studentId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const printRef = useRef();

  const { demandBillDetails, demandBillLoading } = useSelector((state) => state.feeCollection);

  useEffect(() => {
    if (studentId) {
      dispatch(getStudentDemandBill(studentId));
    }
  }, [dispatch, studentId]);

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    documentTitle: `Demand_Bill_${demandBillDetails?.student?.admissionNo || 'Unknown'}`,
  });

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount || 0);

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  if (demandBillLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress sx={{ color: C.violet }} />
      </Box>
    );
  }

  if (!demandBillDetails) {
    return (
      <Box sx={{ p: 3, animation: `${fadeUp} .4s ease` }}>
        <Typography sx={{ fontSize: '0.95rem', fontWeight: 600, color: C.rose }}>
          No demand bill data found
        </Typography>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{ mt: 2, textTransform: 'none', fontSize: '0.78rem', color: C.violet }}
        >
          Go Back
        </Button>
      </Box>
    );
  }

  const { student, feeAssignments, summary } = demandBillDetails;

  const summaryCards = [
    ['Total', summary.totalAmount, C.violet],
    ['Paid', summary.totalPaid, C.emerald],
    ['Discount', summary.totalDiscount, C.amber],
    ['Fine', summary.totalFine, C.orange],
    ['Balance', summary.totalBalance, summary.totalBalance > 0 ? C.rose : C.emerald],
  ];

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 3 },
        minHeight: '100vh',
        fontFamily: "'DM Sans', sans-serif",
        background: `
          radial-gradient(circle at 5% 5%, ${alpha(C.violet, 0.1)} 0, transparent 40%),
          radial-gradient(circle at 95% 10%, ${alpha(C.sky, 0.1)} 0, transparent 38%),
          radial-gradient(circle at 90% 95%, ${alpha(C.pink, 0.08)} 0, transparent 40%),
          #FBFAFF`,
        '@media print': { p: 0, background: '#fff', minHeight: 'auto' },
      }}
    >
      {/* Action Buttons (hidden when printing) */}
      <Stack
        direction="row"
        spacing={1.2}
        sx={{ mb: 2.2, animation: `${fadeUp} .35s ease`, '@media print': { display: 'none' } }}
      >
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
          onClick={() => navigate(-1)}
          sx={{
            textTransform: 'none',
            fontSize: '0.76rem',
            fontWeight: 600,
            borderRadius: `${RADIUS}px`,
            color: C.indigo,
            borderColor: alpha(C.indigo, 0.35),
            transition: 'all .2s ease',
            '&:hover': { borderColor: C.indigo, bgcolor: alpha(C.indigo, 0.07), transform: 'translateX(-2px)' },
          }}
        >
          Back
        </Button>
        <Button
          variant="contained"
          startIcon={<PrintIcon sx={{ fontSize: 16 }} />}
          onClick={handlePrint}
          sx={{
            textTransform: 'none',
            fontSize: '0.76rem',
            fontWeight: 600,
            borderRadius: `${RADIUS}px`,
            color: '#fff',
            backgroundSize: '200% 100%',
            backgroundImage: `linear-gradient(90deg, ${C.violet}, ${C.indigo}, ${C.sky}, ${C.violet})`,
            boxShadow: `0 3px 10px ${alpha(C.violet, 0.35)}`,
            transition: 'transform .2s ease, box-shadow .2s ease',
            '&:hover': {
              animation: `${flow} 2.2s linear infinite`,
              transform: 'translateY(-1px)',
              boxShadow: `0 6px 16px ${alpha(C.violet, 0.45)}`,
            },
          }}
        >
          Print Demand Bill
        </Button>
      </Stack>

      {/* Printable Content */}
      <Paper
        ref={printRef}
        elevation={0}
        sx={{
          overflow: 'hidden',
          borderRadius: `${RADIUS}px`,
          border: `1px solid ${alpha(C.violet, 0.14)}`,
          boxShadow: `0 2px 4px ${alpha(C.ink, 0.05)}, 0 12px 32px ${alpha(C.ink, 0.07)}`,
          animation: `${fadeUp} .5s cubic-bezier(.2,.8,.2,1)`,
          '@media print': { boxShadow: 'none', border: 'none', borderRadius: 0 },
          ...exactColors,
        }}
      >
        {/* Colour strip */}
        <Box
          sx={{
            height: 5,
            backgroundSize: '200% 100%',
            backgroundImage: `linear-gradient(90deg, ${C.violet}, ${C.sky}, ${C.emerald}, ${C.amber}, ${C.pink}, ${C.violet})`,
            animation: `${flow} 6s linear infinite`,
            ...exactColors,
          }}
        />

        {/* Header */}
        <Box
          sx={{
            textAlign: 'center',
            py: 3,
            px: 3,
            background: `linear-gradient(120deg, ${alpha(C.violet, 0.09)}, ${alpha(C.sky, 0.08)}, ${alpha(C.pink, 0.08)})`,
            ...exactColors,
          }}
        >
          <Typography
            sx={{
              fontWeight: 800,
              fontSize: '1.6rem',
              letterSpacing: 3,
              backgroundImage: `linear-gradient(90deg, ${C.violetDark}, ${C.indigo}, ${C.pink})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              animation: `${pop} .5s ease`,
            }}
          >
            DEMAND BILL
          </Typography>
          <Typography
            sx={{
              display: 'inline-block',
              mt: 0.8,
              px: 1.6,
              py: 0.3,
              fontSize: '0.7rem',
              fontWeight: 600,
              letterSpacing: 1,
              textTransform: 'uppercase',
              color: C.violetDark,
              bgcolor: alpha(C.violet, 0.12),
              borderRadius: '4px',
              ...exactColors,
            }}
          >
            Fee Payment Notice
          </Typography>
        </Box>

        <Box sx={{ p: { xs: 2, md: 3.5 } }}>
          {/* Student Information */}
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} md={6}>
              <InfoItem icon={PersonIcon} label="Student Name" tone={C.violet} delay={0}
                value={`${student.firstName} ${student.lastName || ''}`} />
              <InfoItem icon={BadgeIcon} label="Admission No" tone={C.sky} delay={0.06}
                value={student.admissionNo} />
              <InfoItem icon={SchoolIcon} label="Class" tone={C.emerald} delay={0.12}
                value={`${student.class?.class_text || 'N/A'} - ${student.section || 'N/A'}`} />
            </Grid>
            <Grid item xs={12} md={6}>
              <InfoItem icon={FamilyRestroomIcon} label="Father's Name" tone={C.amber} delay={0.04}
                value={student.fatherName || 'N/A'} />
              <InfoItem icon={PhoneIcon} label="Mobile Number" tone={C.pink} delay={0.1}
                value={student.mobileNumber || 'N/A'} />
              <InfoItem icon={EventIcon} label="Bill Date" tone={C.teal} delay={0.16}
                value={formatDate(new Date())} />
            </Grid>
          </Grid>

          {/* Fee Details */}
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: '0.78rem',
              color: C.violetDark,
              letterSpacing: 0.8,
              textTransform: 'uppercase',
              mb: 1.2,
              pl: 1,
              borderLeft: `3px solid ${C.pink}`,
            }}
          >
            Fee Details
          </Typography>

          <TableContainer sx={{ borderRadius: `${RADIUS}px`, border: `1px solid ${alpha(C.violet, 0.18)}`, overflow: 'hidden' }}>
            <Table size="small">
              <TableHead>
                <TableRow
                  sx={{
                    backgroundImage: `linear-gradient(90deg, ${C.violet}, ${C.indigo}, ${C.sky})`,
                    ...exactColors,
                  }}
                >
                  {['S.No', 'Fee Group', 'Fee Code', 'Due Date', 'Amount (₹)', 'Paid (₹)', 'Discount (₹)', 'Fine (₹)', 'Balance (₹)'].map((h, i) => (
                    <TableCell key={h} align={i > 2 ? 'right' : 'left'} sx={thSx}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {feeAssignments.map((fee, index) => (
                  <TableRow
                    key={fee._id}
                    sx={{
                      bgcolor: index % 2 ? alpha(C.violet, 0.035) : 'transparent',
                      animation: `${fadeUp} .35s ease ${index * 0.04}s both`,
                      transition: 'background-color .2s ease',
                      '&:hover': { bgcolor: alpha(C.sky, 0.08) },
                      ...exactColors,
                    }}
                  >
                    <TableCell sx={tdSx}>{index + 1}</TableCell>
                    <TableCell sx={{ ...tdSx, fontWeight: 600, color: C.ink }}>{fee.feeMaster?.feesGroup || 'N/A'}</TableCell>
                    <TableCell sx={tdSx}>{fee.feeMaster?.feesCode || 'N/A'}</TableCell>
                    <TableCell align="right" sx={tdSx}>{formatDate(fee.dueDate)}</TableCell>
                    <TableCell align="right" sx={{ ...tdSx, color: C.violet, fontWeight: 600 }}>{formatCurrency(fee.amount)}</TableCell>
                    <TableCell align="right" sx={{ ...tdSx, color: C.emerald, fontWeight: 600 }}>{formatCurrency(fee.paidAmount)}</TableCell>
                    <TableCell align="right" sx={{ ...tdSx, color: C.amber }}>{formatCurrency(fee.discountAmount)}</TableCell>
                    <TableCell align="right" sx={{ ...tdSx, color: C.orange }}>{formatCurrency(fee.fineAmount)}</TableCell>
                    <TableCell
                      align="right"
                      sx={{ ...tdSx, fontWeight: 700, color: fee.balance > 0 ? C.rose : C.emerald }}
                    >
                      {formatCurrency(fee.balance)}
                    </TableCell>
                  </TableRow>
                ))}

                {/* Summary Row */}
                <TableRow sx={{ bgcolor: alpha(C.violet, 0.1), ...exactColors }}>
                  <TableCell colSpan={4} align="right" sx={{ ...tdSx, fontWeight: 800, color: C.violetDark, borderBottom: 'none' }}>
                    TOTAL
                  </TableCell>
                  <TableCell align="right" sx={{ ...tdSx, fontWeight: 800, color: C.violet, borderBottom: 'none' }}>{formatCurrency(summary.totalAmount)}</TableCell>
                  <TableCell align="right" sx={{ ...tdSx, fontWeight: 800, color: C.emerald, borderBottom: 'none' }}>{formatCurrency(summary.totalPaid)}</TableCell>
                  <TableCell align="right" sx={{ ...tdSx, fontWeight: 800, color: C.amber, borderBottom: 'none' }}>{formatCurrency(summary.totalDiscount)}</TableCell>
                  <TableCell align="right" sx={{ ...tdSx, fontWeight: 800, color: C.orange, borderBottom: 'none' }}>{formatCurrency(summary.totalFine)}</TableCell>
                  <TableCell
                    align="right"
                    sx={{ ...tdSx, fontWeight: 800, fontSize: '0.86rem', borderBottom: 'none', color: summary.totalBalance > 0 ? C.rose : C.emerald }}
                  >
                    {formatCurrency(summary.totalBalance)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>

          {/* Summary cards */}
          <Grid container spacing={1.2} sx={{ mt: 2 }}>
            {summaryCards.map(([label, val, color], i) => (
              <Grid item xs={6} sm={12 / 5} md key={label} sx={{ flexBasis: { md: 0 }, flexGrow: { md: 1 } }}>
                <Box
                  sx={{
                    p: 1.2,
                    borderRadius: `${RADIUS}px`,
                    bgcolor: alpha(color, 0.07),
                    border: `1px solid ${alpha(color, 0.22)}`,
                    borderTop: `3px solid ${color}`,
                    animation: `${fadeUp} .45s ease ${0.3 + i * 0.06}s both`,
                    transition: 'transform .2s ease',
                    '&:hover': { transform: 'translateY(-2px)' },
                    ...exactColors,
                  }}
                >
                  <Typography sx={{ fontSize: '0.58rem', color: C.gray, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</Typography>
                  <Typography sx={{ fontSize: '0.86rem', fontWeight: 800, color }}>{formatCurrency(val)}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>

          {/* Payment Instructions */}
          <Box
            sx={{
              mt: 3,
              p: 2,
              borderRadius: `${RADIUS}px`,
              bgcolor: alpha(C.amber, 0.07),
              borderLeft: `4px solid ${C.amber}`,
              ...exactColors,
            }}
          >
            <Typography sx={{ fontWeight: 700, fontSize: '0.78rem', color: C.amber, mb: 0.8, letterSpacing: 0.4 }}>
              Payment Instructions
            </Typography>
            {[
              'Please pay the outstanding balance by the due date to avoid late fees.',
              'Payment can be made at the school office or through online banking.',
              'Keep this demand bill for your records.',
              'For any queries, please contact the school office.',
            ].map((t, i) => (
              <Stack key={t} direction="row" spacing={1} alignItems="flex-start" sx={{ mb: 0.4 }}>
                <Box sx={{ mt: '6px', width: 6, height: 6, borderRadius: '50%', bgcolor: [C.violet, C.sky, C.emerald, C.pink][i], flexShrink: 0, ...exactColors }} />
                <Typography sx={{ fontSize: '0.72rem', color: '#374151' }}>{t}</Typography>
              </Stack>
            ))}
          </Box>

          {/* Footer */}
          <Box sx={{ mt: 4, pt: 2, borderTop: `1px dashed ${alpha(C.violet, 0.35)}` }}>
            <Grid container spacing={2} alignItems="flex-end">
              <Grid item xs={6}>
                <Typography sx={{ fontSize: '0.7rem', color: C.gray }}>
                  Generated on: {formatDate(new Date())}
                </Typography>
              </Grid>
              <Grid item xs={6} sx={{ textAlign: 'right' }}>
                <Box sx={{ mt: 4, borderTop: `1px solid ${C.ink}`, width: 200, ml: 'auto' }} />
                <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: C.ink, mt: 0.5 }}>
                  Authorized Signature
                </Typography>
              </Grid>
            </Grid>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default StudentDemandBillPrint;