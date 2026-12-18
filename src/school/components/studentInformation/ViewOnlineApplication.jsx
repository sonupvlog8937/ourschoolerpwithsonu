import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Paper,
  Typography,
  Button,
  CircularProgress,
  Avatar,
  Grid,
} from '@mui/material';
import { keyframes } from '@mui/system';
import {
  ArrowBack as ArrowBackIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Cake as CakeIcon,
  Wc as GenderIcon,
  School as SchoolIcon,
  Home as HomeIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material';
import axios from 'axios';
import CustomizedSnackbars from '../../../basic utility components/CustomizedSnackbars';
import {
  approveOnlineAdmission,
  rejectOnlineAdmission,
  clearMessages,
} from '../../../state/studentManagementSlice';

/* ───────────── Design tokens ───────────── */
const RADIUS = '4px'; // sab boxes me sirf halka corner
const C = {
  violet: '#6a1b9a',
  violetDark: '#4a148c',
  blue: '#1565c0',
  pink: '#d81b60',
  orange: '#ef6c00',
  teal: '#00897b',
  green: '#2e7d32',
  red: '#d32f2f',
};
const RAINBOW = `linear-gradient(90deg, ${C.violet}, ${C.blue}, ${C.teal}, ${C.orange}, ${C.pink})`;
const FS = { xs: '0.7rem', sm: '0.75rem', md: '0.8rem' };

const STATUS_STYLE = {
  Pending: { bg: '#fff3e0', fg: '#e65100', accent: C.orange },
  Approved: { bg: '#e8f5e9', fg: C.green, accent: C.green },
  Rejected: { bg: '#ffebee', fg: C.red, accent: C.red },
};
const statusStyle = (status) => STATUS_STYLE[status] || { bg: '#eceff1', fg: '#546e7a', accent: '#78909c' };

/* ───────────── Animations ───────────── */
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const popIn = keyframes`
  from { opacity: 0; transform: scale(0.94); }
  to   { opacity: 1; transform: scale(1); }
`;

/* ───────────── Helpers ───────────── */
const fmtDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
const fmtDateTime = (date) =>
  new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const sectionCardSx = (color, delay) => ({
  mb: 2,
  p: { xs: 1.5, sm: 2 },
  borderRadius: RADIUS,
  border: `1px solid ${color}26`,
  borderLeft: `3px solid ${color}`,
  backgroundColor: '#fff',
  boxShadow: '0 1px 6px rgba(0,0,0,0.05)',
  animation: `${fadeUp} .45s ease both`,
  animationDelay: `${delay}ms`,
});

const SectionTitle = ({ children, color }) => (
  <Typography sx={{ fontWeight: 700, fontSize: '0.88rem', color, mb: 1.5 }}>{children}</Typography>
);

const InfoItem = ({ icon: Icon, label, value, color, xs = 12, sm = 6 }) => (
  <Grid item xs={xs} sm={sm}>
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        p: 1,
        borderRadius: RADIUS,
        backgroundColor: `${color}0d`,
        transition: 'transform .2s ease, box-shadow .2s ease, background-color .2s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: `0 4px 10px ${color}30`,
          backgroundColor: `${color}14`,
        },
        '&:hover .info-icon': { transform: 'scale(1.1) rotate(-6deg)' },
      }}
    >
      <Box
        className="info-icon"
        sx={{
          width: 32,
          height: 32,
          flexShrink: 0,
          display: 'grid',
          placeItems: 'center',
          color: '#fff',
          borderRadius: RADIUS,
          backgroundColor: color,
          transition: 'transform .25s ease',
        }}
      >
        <Icon sx={{ fontSize: 17 }} />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: FS.xs, color: 'text.secondary', fontWeight: 600 }}>{label}</Typography>
        <Typography sx={{ fontSize: FS.md, fontWeight: 600, wordBreak: 'break-word' }}>{value}</Typography>
      </Box>
    </Box>
  </Grid>
);

const pageSx = {
  p: { xs: 1.5, sm: 2.5 },
  minHeight: '100vh',
  background: 'linear-gradient(135deg, #f6f0fb 0%, #eef4fd 50%, #fdf0f5 100%)',
  '@media (prefers-reduced-motion: reduce)': {
    '& *': { animation: 'none !important', transition: 'none !important' },
  },
};

const ViewOnlineApplication = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error, successMsg } = useSelector((state) => state.studentManagement);

  const [application, setApplication] = useState(null);
  const [loadingApp, setLoadingApp] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchApplicationDetails();
  }, [id]);

  useEffect(() => {
    if (error) {
      setSnackbar({ open: true, message: error, severity: 'error' });
      dispatch(clearMessages());
    }
    if (successMsg) {
      setSnackbar({ open: true, message: successMsg, severity: 'success' });
      dispatch(clearMessages());
      setTimeout(() => {
        navigate('/school/students/online-admission');
      }, 1500);
    }
  }, [error, successMsg, dispatch, navigate]);

  const fetchApplicationDetails = async () => {
    try {
      setLoadingApp(true);
      const res = await axios.get(`/api/school/online-admissions/${id}`);
      setApplication(res.data.data);
    } catch (err) {
      setSnackbar({
        open: true,
        message: err.response?.data?.message || 'Failed to load application',
        severity: 'error',
      });
    } finally {
      setLoadingApp(false);
    }
  };

  const handleApprove = () => {
    if (!window.confirm('Are you sure you want to approve this application?')) return;
    dispatch(approveOnlineAdmission(id));
  };

  const handleReject = () => {
    const reason = window.prompt('Please enter rejection reason:');
    if (!reason) return;
    dispatch(rejectOnlineAdmission({ applicationId: id, rejectionReason: reason }));
  };

  const backButton = (
    <Button
      startIcon={<ArrowBackIcon sx={{ fontSize: '1rem !important' }} />}
      onClick={() => navigate('/school/students/online-admission')}
      size="small"
      sx={{
        mb: 1.5,
        color: C.violet,
        fontWeight: 600,
        fontSize: FS.md,
        textTransform: 'none',
        borderRadius: RADIUS,
        transition: 'all .2s ease',
        '&:hover': { backgroundColor: '#f3e5f5', transform: 'translateX(-3px)' },
      }}
    >
      Back to Applications
    </Button>
  );

  if (loadingApp) {
    return (
      <Box sx={{ ...pageSx, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <CircularProgress size={30} thickness={4} sx={{ color: C.violet }} />
        <Typography sx={{ fontSize: FS.sm, color: 'text.secondary', mt: 1 }}>Loading application...</Typography>
      </Box>
    );
  }

  if (!application) {
    return (
      <Box sx={pageSx}>
        <Box
          sx={{
            px: 1.5,
            py: 1,
            borderRadius: RADIUS,
            backgroundColor: '#ffebee',
            borderLeft: `3px solid ${C.red}`,
            animation: `${fadeUp} .35s ease both`,
          }}
        >
          <Typography sx={{ fontSize: FS.md, fontWeight: 600, color: C.red }}>Application not found</Typography>
        </Box>
        <Box sx={{ mt: 1.5 }}>{backButton}</Box>
      </Box>
    );
  }

  const st = statusStyle(application.status);
  const fullName = `${application.firstName || ''} ${application.lastName || ''}`.trim();

  return (
    <Box sx={pageSx}>
      {/* Header */}
      <Box sx={{ mb: 2, animation: `${fadeUp} .4s ease both` }}>
        {backButton}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              display: 'grid',
              placeItems: 'center',
              color: '#fff',
              borderRadius: RADIUS,
              background: `linear-gradient(135deg, ${C.violet}, ${C.pink})`,
              boxShadow: `0 4px 10px ${C.violet}40`,
            }}
          >
            <SchoolIcon sx={{ fontSize: 20 }} />
          </Box>
          <Typography sx={{ fontWeight: 700, fontSize: { xs: '1rem', sm: '1.2rem' }, color: C.violetDark }}>
            Online Admission Application Details
          </Typography>
        </Box>
      </Box>

      {/* Status banner */}
      <Box
        sx={{
          mb: 2,
          px: 1.5,
          py: 1,
          borderRadius: RADIUS,
          backgroundColor: st.bg,
          borderLeft: `3px solid ${st.accent}`,
          animation: `${fadeUp} .4s ease .08s both`,
        }}
      >
        <Typography sx={{ fontSize: FS.md, fontWeight: 600, color: st.fg }}>
          Status: {application.status}
        </Typography>
        {application.rejectionReason && (
          <Typography sx={{ fontSize: FS.xs, color: st.fg }}>Reason: {application.rejectionReason}</Typography>
        )}
      </Box>

      {/* Main Content */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 1.5, sm: 2.5 },
          borderRadius: RADIUS,
          border: '1px solid #e9def2',
          borderTop: '4px solid',
          borderImage: `${RAINBOW} 1`,
          boxShadow: '0 2px 12px rgba(106,27,154,0.08)',
          animation: `${fadeUp} .5s ease .14s both`,
        }}
      >
        {/* Student hero: photo + name + application number */}
        <Box
          sx={{
            mb: 2.5,
            p: 2,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: 'center',
            gap: 2,
            borderRadius: RADIUS,
            background: 'linear-gradient(90deg, #ede9fe 0%, #e3f2fd 50%, #fdeaf3 100%)',
          }}
        >
          <Avatar
            src={application.photo}
            alt={application.firstName}
            variant="rounded"
            sx={{
              width: 92,
              height: 92,
              borderRadius: RADIUS,
              fontSize: '2.2rem',
              background: `linear-gradient(135deg, ${C.violet}, ${C.pink})`,
              boxShadow: `0 6px 16px ${C.violet}40`,
              animation: `${popIn} .5s ease both`,
              transition: 'transform .25s ease',
              '&:hover': { transform: 'scale(1.04)' },
            }}
          >
            {application.firstName?.charAt(0)}
          </Avatar>
          <Box sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
            {fullName && (
              <Typography sx={{ fontWeight: 700, fontSize: '1.05rem', color: C.violetDark }}>{fullName}</Typography>
            )}
            <Typography sx={{ fontSize: FS.xs, color: 'text.secondary', fontWeight: 600, mt: 0.5 }}>
              Application Number
            </Typography>
            <Typography sx={{ fontWeight: 700, fontSize: '1.15rem', color: C.violet }}>
              {application.applicationNo || 'N/A'}
            </Typography>
          </Box>
        </Box>

        {/* Personal Information */}
        <Box sx={sectionCardSx(C.violet, 200)}>
          <SectionTitle color={C.violet}>Personal Information</SectionTitle>
          <Grid container spacing={1.25}>
            <InfoItem icon={PersonIcon} label="First Name" value={application.firstName} color={C.violet} />
            <InfoItem icon={PersonIcon} label="Last Name" value={application.lastName} color={C.pink} />
            <InfoItem
              icon={CakeIcon}
              label="Date of Birth"
              value={application.dateOfBirth ? fmtDate(application.dateOfBirth) : 'N/A'}
              color={C.orange}
            />
            <InfoItem icon={GenderIcon} label="Gender" value={application.gender || 'N/A'} color={C.blue} />
            <InfoItem
              icon={SchoolIcon}
              label="Class Applied For"
              value={application.classApplied?.name || application.classApplied || 'N/A'}
              color={C.teal}
            />
          </Grid>
        </Box>

        {/* Contact Information */}
        <Box sx={sectionCardSx(C.blue, 280)}>
          <SectionTitle color={C.blue}>Contact Information</SectionTitle>
          <Grid container spacing={1.25}>
            <InfoItem icon={EmailIcon} label="Email" value={application.email || 'N/A'} color={C.blue} />
            <InfoItem icon={PhoneIcon} label="Mobile Number" value={application.mobileNumber || 'N/A'} color={C.teal} />
            <InfoItem
              icon={HomeIcon}
              label="Current Address"
              value={application.currentAddress || 'N/A'}
              color={C.orange}
              sm={12}
            />
          </Grid>
        </Box>

        {/* Parent/Guardian Information */}
        <Box sx={sectionCardSx(C.teal, 360)}>
          <SectionTitle color={C.teal}>Parent/Guardian Information</SectionTitle>
          <Grid container spacing={1.25}>
            <InfoItem icon={PersonIcon} label="Father's Name" value={application.fatherName || 'N/A'} color={C.blue} />
            <InfoItem icon={PersonIcon} label="Mother's Name" value={application.motherName || 'N/A'} color={C.pink} />
            <InfoItem icon={PhoneIcon} label="Guardian Phone" value={application.guardianPhone || 'N/A'} color={C.teal} />
          </Grid>
        </Box>

        {/* Submission Details */}
        <Box sx={sectionCardSx(C.orange, 440)}>
          <SectionTitle color={C.orange}>Submission Details</SectionTitle>
          <Grid container spacing={1.25}>
            <InfoItem
              icon={CalendarIcon}
              label="Submitted On"
              value={application.createdAt ? fmtDateTime(application.createdAt) : 'N/A'}
              color={C.violet}
            />
            {application.approvedAt && (
              <InfoItem
                icon={CalendarIcon}
                label="Approved On"
                value={fmtDateTime(application.approvedAt)}
                color={C.green}
              />
            )}
            {application.rejectedAt && (
              <InfoItem
                icon={CalendarIcon}
                label="Rejected On"
                value={fmtDateTime(application.rejectedAt)}
                color={C.red}
              />
            )}
          </Grid>
        </Box>

        {/* Action Buttons */}
        {application.status === 'Pending' && (
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 1.5,
              justifyContent: 'flex-end',
              pt: 1.5,
              borderTop: '1px solid #eceef3',
              animation: `${fadeUp} .45s ease .52s both`,
            }}
          >
            <Button
              variant="outlined"
              size="small"
              startIcon={<RejectIcon sx={{ fontSize: '1rem !important' }} />}
              onClick={handleReject}
              disabled={loading}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                fontSize: FS.md,
                borderRadius: RADIUS,
                borderColor: C.red,
                color: C.red,
                transition: 'all .2s ease',
                '&:hover': { borderColor: C.red, backgroundColor: '#ffebee', transform: 'translateY(-1px)' },
              }}
            >
              Reject Application
            </Button>
            <Button
              variant="contained"
              disableElevation
              size="small"
              startIcon={<ApproveIcon sx={{ fontSize: '1rem !important' }} />}
              onClick={handleApprove}
              disabled={loading}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                fontSize: FS.md,
                borderRadius: RADIUS,
                background: `linear-gradient(135deg, ${C.green}, #43a047)`,
                transition: 'transform .2s ease, box-shadow .2s ease',
                '&:hover': { transform: 'translateY(-1px)', boxShadow: `0 4px 12px ${C.green}55` },
                '&.Mui-disabled': { background: '#e5e7eb', color: '#9ca3af' },
              }}
            >
              {loading ? <CircularProgress size={18} color="inherit" /> : 'Approve Application'}
            </Button>
          </Box>
        )}
      </Paper>

      {snackbar.open && (
        <CustomizedSnackbars
          type={snackbar.severity}
          message={snackbar.message}
          reset={() => setSnackbar({ ...snackbar, open: false })}
        />
      )}
    </Box>
  );
};

export default ViewOnlineApplication;