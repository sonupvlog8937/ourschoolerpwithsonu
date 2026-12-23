import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import {
  Alert, Avatar, Box, Button, Card, CardContent, Chip, CircularProgress, Divider, Grid,
  IconButton, Paper, Stack, Tab, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Tabs, Tooltip, Typography, Snackbar,
} from '@mui/material';
import {
  AccountBalanceWallet as FeeIcon,
  ArrowBack as ArrowBackIcon,
  Badge as BadgeIcon,
  CalendarMonth as AttendanceIcon,
  Check as CheckIcon,
  ContentCopy as CopyIcon,
  Description as DocIcon,
  DirectionsBus as TransportIcon,
  Edit as EditIcon,
  FamilyRestroom as FamilyIcon,
  HealthAndSafety as HealthIcon,
  History as TimelineIcon,
  Home as HomeIcon,
  Key as KeyIcon,
  LockReset as LockResetIcon,
  Person as PersonIcon,
  Print as PrintIcon,
  Quiz as ExamIcon,
  Visibility as EyeIcon,
  VisibilityOff as EyeOffIcon,
  WhatsApp as WhatsAppIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  clearCurrentStudent, clearLoginCredentials, fetchDropdownOptions, fetchStudentById, generateStudentLogin,
} from '../../../state/studentAdmissionSlice';
import ChangePasswordDialog from './ChangePasswordDialog';
import LoginDetailsDialog from './LoginDetailsDialog';
import { printStudentProfiles } from '../../pages/student-info/currentStudentsExport';

const R = '4px';
const RAINBOW = 'linear-gradient(90deg, #6366f1, #0ea5e9, #10b981, #f59e0b, #ec4899)';
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-');
const fmtDateTime = (d) => (d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-');

const calcAge = (dob) => {
  if (!dob) return '';
  const b = new Date(dob);
  if (Number.isNaN(b.getTime())) return '';
  const now = new Date();
  let y = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) y -= 1;
  return y >= 0 && y < 100 ? `${y} yrs` : '';
};

const TONES = {
  indigo: { c: '#4f46e5', soft: '#eef2ff', bd: '#c7d2fe', grad: 'linear-gradient(135deg,#4f46e5,#7c3aed)' },
  sky: { c: '#0284c7', soft: '#f0f9ff', bd: '#bae6fd', grad: 'linear-gradient(135deg,#0284c7,#0d9488)' },
  pink: { c: '#db2777', soft: '#fdf2f8', bd: '#fbcfe8', grad: 'linear-gradient(135deg,#db2777,#f97316)' },
  emerald: { c: '#059669', soft: '#ecfdf5', bd: '#a7f3d0', grad: 'linear-gradient(135deg,#059669,#14b8a6)' },
  amber: { c: '#d97706', soft: '#fffbeb', bd: '#fde68a', grad: 'linear-gradient(135deg,#d97706,#ea580c)' },
};

function SectionBlock({ icon: Icon, title, tone, action, children }) {
  return (
    <Paper elevation={0} sx={{ mb: 1.8, borderRadius: R, border: `1px solid ${tone.bd}`, overflow: 'hidden', bgcolor: '#fff' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{
        px: 1.5, py: 0.85,
        background: `linear-gradient(90deg, ${tone.soft}, #ffffff)`,
        borderBottom: `1px solid ${tone.bd}`,
        borderLeft: `3.5px solid ${tone.c}`,
      }}>
        <Stack direction="row" spacing={0.9} alignItems="center">
          <Box sx={{ width: 22, height: 22, borderRadius: R, display: 'grid', placeItems: 'center', background: tone.grad, color: '#fff' }}>
            <Icon sx={{ fontSize: 13 }} />
          </Box>
          <Typography sx={{ fontSize: '11.5px', fontWeight: 800, color: tone.c, textTransform: 'uppercase', letterSpacing: 0.4 }}>
            {title}
          </Typography>
        </Stack>
        {action || null}
      </Stack>
      <Box sx={{ p: 1.5 }}>{children}</Box>
    </Paper>
  );
}
SectionBlock.propTypes = { icon: PropTypes.elementType.isRequired, title: PropTypes.string.isRequired, tone: PropTypes.object.isRequired, action: PropTypes.node, children: PropTypes.node };

function InfoTile({ label, value, mono = false, badge, action }) {
  const display = value !== undefined && value !== null && String(value).trim() !== '' ? String(value) : '-';
  return (
    <Box sx={{
      px: 1.1, py: 0.75, borderRadius: R, bgcolor: '#f8fafc', border: '1px solid #edf2f7',
      display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, height: '100%',
    }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: '9.8px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.35, lineHeight: 1.2 }}>
          {label}
        </Typography>
        {badge ? (
          <Box sx={{ mt: 0.3 }}>{badge}</Box>
        ) : (
          <Typography sx={{
            fontSize: '11.5px', fontWeight: 600, color: display === '-' ? '#94a3b8' : '#0f172a',
            fontFamily: mono ? 'monospace' : 'inherit', mt: 0.2, wordBreak: 'break-word',
          }}>
            {display}
          </Typography>
        )}
      </Box>
      {action || null}
    </Box>
  );
}
InfoTile.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.any, mono: PropTypes.bool, badge: PropTypes.node, action: PropTypes.node };

function SideRow({ label, value, accent }) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ py: 0.65, borderBottom: '1px dashed #e2e8f0' }}>
      <Typography sx={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>{label}</Typography>
      <Typography sx={{ fontSize: '11.2px', fontWeight: 700, color: accent || '#0f172a', textAlign: 'right' }}>
        {value || '-'}
      </Typography>
    </Stack>
  );
}
SideRow.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.any, accent: PropTypes.string };

const StudentDetailView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentStudent, loading, error } = useSelector((state) => state.studentAdmission);
  const dropdownOptions = useSelector((state) => state.studentAdmission?.dropdownOptions || {});

  const [tabValue, setTabValue] = useState(0);
  const [changePassOpen, setChangePassOpen] = useState(false);
  const [loginPopupOpen, setLoginPopupOpen] = useState(false);
  const [generatedCreds, setGeneratedCreds] = useState(null);
  const [genLoading, setGenLoading] = useState(false);
  const [showPass, setShowPass] = useState(true);
  const [copiedKey, setCopiedKey] = useState('');
  const [printError, setPrintError] = useState('');

  useEffect(() => {
    if (id) dispatch(fetchStudentById(id));
    return () => { dispatch(clearCurrentStudent()); };
  }, [id, dispatch]);

  useEffect(() => {
    if (!dropdownOptions.school) dispatch(fetchDropdownOptions());
  }, [dispatch, dropdownOptions.school]);

  const handleCopy = async (key, text) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((c) => (c === key ? '' : c)), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  if (loading) {
    return (
      <Box sx={{ minHeight: '70vh', display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg, #f5f3ff 0%, #eff6ff 50%, #fdf2f8 100%)' }}>
        <Stack alignItems="center" spacing={1.2}>
          <CircularProgress size={32} sx={{ color: '#4f46e5' }} />
          <Typography sx={{ fontSize: '12px', fontWeight: 600, color: '#64748b' }}>Loading student profile…</Typography>
        </Stack>
      </Box>
    );
  }

  if (error || !currentStudent) {
    return (
      <Box sx={{ p: 4, textAlign: 'center', minHeight: '70vh', background: 'linear-gradient(135deg, #f5f3ff 0%, #eff6ff 50%, #fdf2f8 100%)' }}>
        <Typography sx={{ fontSize: '14px', fontWeight: 700, color: error ? '#dc2626' : '#475569' }}>
          {error ? `Error: ${error}` : 'Student record not found'}
        </Typography>
        <Button size="small" variant="contained" disableElevation onClick={() => navigate('/school/students/admission')}
          sx={{ mt: 2, textTransform: 'none', fontSize: '11.5px', borderRadius: R, background: TONES.indigo.grad }}>
          Back to Admission
        </Button>
      </Box>
    );
  }

  const student = currentStudent;
  const fullName = `${student.firstName || ''} ${student.lastName || ''}`.trim();
  const isRte = String(student.studentType || '').trim().toUpperCase() === 'RTE' || String(student.category || '').trim().toUpperCase() === 'RTE';
  const isActive = student.status !== 'Inactive' && !student.isDisabled;
  const ageStr = calcAge(student.dateOfBirth);
  const waDigits = String(student.whatsappNumber || student.mobileNumber || '').replace(/\D/g, '');
  const waHref = waDigits ? `https://wa.me/${waDigits.length === 10 ? `91${waDigits}` : waDigits}` : '';

  const handleEdit = () => navigate(`/school/students/admission/edit/${id}`);
  const handlePrint = () => {
    if (!printStudentProfiles([student], dropdownOptions.school, { showAffiliation: false })) {
      setPrintError('Allow pop-ups to print the student profile');
    }
  };

  const handleGenerateLogin = async () => {
    setGenLoading(true);
    const result = await dispatch(generateStudentLogin(id));
    setGenLoading(false);
    if (result.meta.requestStatus === 'fulfilled') {
      setGeneratedCreds({ ...result.payload.loginCredentials, studentName: fullName });
      dispatch(fetchStudentById(id));
    }
  };

  const activeLoginCreds = generatedCreds || (student.loginDetails ? { ...student.loginDetails, studentName: fullName } : null);

  return (
    <>
      <Box sx={{
        p: { xs: 1.4, sm: 2.2 }, minHeight: 'calc(100vh - 64px)',
        background: 'linear-gradient(135deg, #f5f3ff 0%, #eff6ff 50%, #fdf2f8 100%)',
      }}>
        <Box sx={{ maxWidth: 1380, mx: 'auto' }}>
          {/* Top Colorful Action Bar */}
          <Paper elevation={0} sx={{
            mb: 1.8, borderRadius: R, overflow: 'hidden', border: '1px solid #e2e8f0',
            boxShadow: '0 4px 18px rgba(79,70,229,0.08)', bgcolor: '#fff',
          }}>
            <Box sx={{ height: 3.5, background: RAINBOW }} />
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }}
              spacing={1.2} sx={{ px: 1.8, py: 1.2 }}>
              <Stack direction="row" spacing={1.2} alignItems="center">
                <Tooltip title="Back to Admission">
                  <IconButton size="small" onClick={() => navigate('/school/students/admission')}
                    sx={{ border: '1px solid #dbe2ea', borderRadius: R, bgcolor: '#f8fafc', '&:hover': { bgcolor: '#eef2ff', color: '#4f46e5' } }}>
                    <ArrowBackIcon sx={{ fontSize: 17 }} />
                  </IconButton>
                </Tooltip>
                <Box>
                  <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
                    <Typography sx={{
                      fontSize: '15px', fontWeight: 800,
                      background: 'linear-gradient(90deg, #4f46e5, #db2777)',
                      WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    }}>
                      {fullName}
                    </Typography>
                    <Chip size="small" label={student.studentStatus || (isActive ? 'CURRENTLY STUDYING' : 'INACTIVE')}
                      sx={{
                        height: 19, fontSize: '9.5px', fontWeight: 800, borderRadius: '3px',
                        bgcolor: isActive ? '#dcfce7' : '#fee2e2', color: isActive ? '#15803d' : '#b91c1c',
                      }} />
                    {student.admissionSession ? (
                      <Chip size="small" label={student.admissionSession}
                        sx={{ height: 19, fontSize: '9.5px', fontWeight: 700, borderRadius: '3px', bgcolor: '#eef2ff', color: '#4f46e5' }} />
                    ) : null}
                    {student.studentType && student.studentType !== 'None' ? (
                      <Chip size="small" label={student.studentType}
                        sx={{ height: 19, fontSize: '9.5px', fontWeight: 800, borderRadius: '3px', bgcolor: '#fef3c7', color: '#b45309' }} />
                    ) : null}
                  </Stack>
                  <Typography sx={{ fontSize: '10.5px', color: '#64748b' }}>
                    {[
                      student.class?.class_text && `Class ${student.class.class_text}${student.section ? `-${student.section}` : ''}`,
                      student.admissionNo && `Adm No: ${student.admissionNo}`,
                      student.username && `Username: ${student.username}`,
                      student.rollNumber && `Roll: ${student.rollNumber}`,
                    ].filter(Boolean).join(' · ')}
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap>
                {student.loginDetails ? (
                  <Button size="small" variant="outlined" startIcon={<KeyIcon sx={{ fontSize: 14 }} />}
                    onClick={() => setLoginPopupOpen(true)}
                    sx={{ textTransform: 'none', fontSize: '11px', fontWeight: 700, borderRadius: R, color: '#7c3aed', borderColor: '#ddd6fe', bgcolor: '#f5f3ff' }}>
                    Login Card
                  </Button>
                ) : null}
                <Button size="small" variant="outlined" startIcon={<PrintIcon sx={{ fontSize: 14 }} />}
                  onClick={handlePrint}
                  sx={{ textTransform: 'none', fontSize: '11px', fontWeight: 700, borderRadius: R, color: '#0284c7', borderColor: '#bae6fd', bgcolor: '#f0f9ff' }}>
                  Print
                </Button>
                <Button size="small" variant="contained" disableElevation startIcon={<EditIcon sx={{ fontSize: 14 }} />}
                  onClick={handleEdit}
                  sx={{ textTransform: 'none', fontSize: '11px', fontWeight: 700, borderRadius: R, background: TONES.indigo.grad }}>
                  Edit Student
                </Button>
              </Stack>
            </Stack>
          </Paper>

          <Grid container spacing={1.8}>
            {/* ═══════════ LEFT PROFILE SIDEBAR ═══════════ */}
            <Grid item xs={12} md={3.2}>
              <Card elevation={0} sx={{ borderRadius: R, border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 4px 18px rgba(15,23,42,0.05)' }}>
                {/* Colorful Gradient Cover */}
                <Box sx={{
                  height: 76, position: 'relative',
                  background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 55%, #ec4899 100%)',
                }} />
                <CardContent sx={{ pt: 0, px: 2, pb: 2, textAlign: 'center' }}>
                  <Avatar
                    src={student.photo || undefined}
                    alt={fullName}
                    sx={{
                      width: 88, height: 88, mx: 'auto', mt: -5.5, mb: 1.2,
                      fontSize: '30px', fontWeight: 800,
                      background: 'linear-gradient(135deg, #f97316, #db2777)',
                      border: '4px solid #fff',
                      boxShadow: '0 6px 20px rgba(79,70,229,0.28)',
                    }}
                  >
                    {(student.firstName || 'S').charAt(0).toUpperCase()}
                  </Avatar>

                  <Typography sx={{ fontSize: '14.5px', fontWeight: 800, color: '#0f172a', lineHeight: 1.2 }}>
                    {fullName}
                  </Typography>
                  <Typography sx={{ fontSize: '11px', color: '#64748b', mt: 0.3 }}>
                    Adm No: <b style={{ color: '#4f46e5' }}>{student.admissionNo}</b> · Roll: <b>{student.rollNumber || '-'}</b>
                  </Typography>

                  <Stack direction="row" spacing={0.6} justifyContent="center" flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                    <Chip size="small" label={`Class ${student.class?.class_text || '-'}${student.section ? `-${student.section}` : ''}`}
                      sx={{ height: 20, fontSize: '10px', fontWeight: 700, bgcolor: '#e0f2fe', color: '#0369a1' }} />
                    {student.bloodGroup ? (
                      <Chip size="small" label={student.bloodGroup}
                        sx={{ height: 20, fontSize: '10px', fontWeight: 800, bgcolor: '#fee2e2', color: '#b91c1c' }} />
                    ) : null}
                    {student.gender ? (
                      <Chip size="small" label={student.gender}
                        sx={{ height: 20, fontSize: '10px', fontWeight: 700, bgcolor: '#fdf2f8', color: '#be185d' }} />
                    ) : null}
                  </Stack>

                  <Divider sx={{ my: 1.5 }} />

                  <Box sx={{ textAlign: 'left' }}>
                    <SideRow label="Username" value={student.username || student.loginDetails?.studentUsername} accent="#4f46e5" />
                    <SideRow label="Student Type" value={student.studentType && student.studentType !== 'None' ? student.studentType : 'General'} />
                    <SideRow label="RTE" value={isRte ? 'Yes' : 'No'} accent={isRte ? '#15803d' : '#64748b'} />
                    <SideRow label="House" value={student.house} />
                    <SideRow label="Biometric ID" value={student.biometricId} />
                    <SideRow label="DOB" value={student.dateOfBirth ? `${fmtDate(student.dateOfBirth)}${ageStr ? ` (${ageStr})` : ''}` : '-'} />
                  </Box>

                  {/* Quick Login Card inside Sidebar */}
                  {student.loginDetails ? (
                    <Box sx={{ mt: 1.8, textAlign: 'left' }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.8 }}>
                        <Typography sx={{ fontSize: '10.5px', fontWeight: 800, color: '#4f46e5', textTransform: 'uppercase', letterSpacing: 0.4 }}>
                          Quick Login Info
                        </Typography>
                        <IconButton size="small" onClick={() => setShowPass((p) => !p)} sx={{ p: 0.3, color: '#64748b' }}>
                          {showPass ? <EyeOffIcon sx={{ fontSize: 13 }} /> : <EyeIcon sx={{ fontSize: 13 }} />}
                        </IconButton>
                      </Stack>
                      <Stack spacing={0.8}>
                        {[
                          { role: 'Student', user: student.loginDetails.studentUsername, pass: student.loginDetails.studentPassword, bg: '#eef2ff', c: '#4f46e5', bd: '#c7d2fe' },
                          { role: 'Parent', user: student.loginDetails.parentUsername, pass: student.loginDetails.parentPassword, bg: '#fdf2f8', c: '#db2777', bd: '#fbcfe8' },
                        ].map((item) => (
                          <Box key={item.role} sx={{ p: 1, borderRadius: R, bgcolor: item.bg, border: `1px solid ${item.bd}` }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                              <Typography sx={{ fontSize: '9.5px', fontWeight: 800, color: item.c, textTransform: 'uppercase' }}>{item.role}</Typography>
                              <IconButton size="small" sx={{ p: 0.2, color: item.c }}
                                onClick={() => handleCopy(item.role, `Username: ${item.user}\nPassword: ${item.pass || ''}`)}>
                                {copiedKey === item.role ? <CheckIcon sx={{ fontSize: 12 }} /> : <CopyIcon sx={{ fontSize: 12 }} />}
                              </IconButton>
                            </Stack>
                            <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#0f172a', fontFamily: 'monospace' }}>{item.user}</Typography>
                            <Typography sx={{ fontSize: '11px', fontWeight: 700, color: item.c, fontFamily: 'monospace' }}>
                              {item.pass ? (showPass ? item.pass : '••••••') : 'Not set'}
                            </Typography>
                          </Box>
                        ))}
                      </Stack>
                    </Box>
                  ) : null}
                </CardContent>
              </Card>
            </Grid>

            {/* ═══════════ RIGHT MAIN TABBED CONTENT ═══════════ */}
            <Grid item xs={12} md={8.8}>
              <Card elevation={0} sx={{ borderRadius: R, border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 4px 18px rgba(15,23,42,0.05)' }}>
                <Box sx={{ borderBottom: '1px solid #e2e8f0', bgcolor: '#fafbff' }}>
                  <Tabs
                    value={tabValue}
                    onChange={(_, v) => setTabValue(v)}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{
                      minHeight: 40, px: 1,
                      '& .MuiTabs-indicator': { height: 3, background: RAINBOW, borderRadius: '3px 3px 0 0' },
                      '& .MuiTab-root': { minHeight: 40, textTransform: 'none', fontSize: '11.5px', fontWeight: 700, color: '#64748b', py: 0.7, px: 1.6 },
                      '& .Mui-selected': { color: '#4f46e5 !important' },
                    }}
                  >
                    <Tab icon={<PersonIcon sx={{ fontSize: 15 }} />} iconPosition="start" label="Profile" />
                    <Tab icon={<FeeIcon sx={{ fontSize: 15 }} />} iconPosition="start" label="Fees" />
                    <Tab icon={<ExamIcon sx={{ fontSize: 15 }} />} iconPosition="start" label="Exam" />
                    <Tab icon={<AttendanceIcon sx={{ fontSize: 15 }} />} iconPosition="start" label="Attendance" />
                    <Tab icon={<DocIcon sx={{ fontSize: 15 }} />} iconPosition="start" label="Documents" />
                    <Tab icon={<TimelineIcon sx={{ fontSize: 15 }} />} iconPosition="start" label="Timeline" />
                  </Tabs>
                </Box>

                <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                  {/* ── TAB 0: PROFILE ── */}
                  {tabValue === 0 ? (
                    <Box>
                      <SectionBlock icon={BadgeIcon} title="Admission & Identity Details" tone={TONES.indigo}>
                        <Grid container spacing={1}>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Username" value={student.username || student.loginDetails?.studentUsername} mono /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Admission Session" value={student.admissionSession} /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Student Status" value={student.studentStatus || student.status} /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Admission No." value={student.admissionNo} mono /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Admission Date" value={fmtDate(student.admissionDate)} /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Apaar ID" value={student.apaarId} mono /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="PEN Number" value={student.penNumber} mono /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Registration No." value={student.registrationNo} mono /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Ledger Folio No." value={student.ledgerFolioNo} /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Biometric Id No." value={student.biometricId} mono /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Biometric Shift" value={student.biometricShift} /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Roll Number" value={student.rollNumber} /></Grid>
                        </Grid>
                      </SectionBlock>

                      <SectionBlock icon={PersonIcon} title="Personal & Demographic Information" tone={TONES.pink}>
                        <Grid container spacing={1}>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Date of Birth" value={student.dateOfBirth ? `${fmtDate(student.dateOfBirth)}${ageStr ? ` (${ageStr})` : ''}` : '-'} /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Gender" value={student.gender} /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Student Type" value={student.studentType && student.studentType !== 'None' ? student.studentType : 'General'} /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Category" value={student.category} /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Religion" value={student.religion} /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Caste" value={student.caste} /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Nationality" value={student.nationality} /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="House" value={student.house} /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Blood Group" value={student.bloodGroup} /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Aadhar Number" value={student.aadharNumber} mono /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Disability" value={student.disability} /></Grid>
                          <Grid item xs={6} sm={4} md={3}><InfoTile label="Height / Weight" value={student.height || student.weight ? `${student.height || '-'} cm / ${student.weight || '-'} kg` : '-'} /></Grid>
                        </Grid>
                      </SectionBlock>

                      <SectionBlock icon={FamilyIcon} title="Parent & Contact Details" tone={TONES.sky}>
                        <Grid container spacing={1}>
                          <Grid item xs={12} sm={4}><InfoTile label="Father's Name" value={student.fatherName} /></Grid>
                          <Grid item xs={12} sm={4}><InfoTile label="Mother's Name" value={student.motherName} /></Grid>
                          <Grid item xs={12} sm={4}><InfoTile label="Guardian Name" value={student.guardianName} /></Grid>
                          <Grid item xs={12} sm={4}>
                            <InfoTile
                              label="WhatsApp Number"
                              value={student.whatsappNumber || student.mobileNumber}
                              mono
                              action={waHref ? (
                                <Tooltip title="Chat on WhatsApp">
                                  <IconButton size="small" component="a" href={waHref} target="_blank" rel="noreferrer" sx={{ color: '#16a34a', p: 0.4 }}>
                                    <WhatsAppIcon sx={{ fontSize: 16 }} />
                                  </IconButton>
                                </Tooltip>
                              ) : null}
                            />
                          </Grid>
                          <Grid item xs={12} sm={4}><InfoTile label="SMS / Mobile Number" value={student.smsNumber || student.mobileNumber} mono /></Grid>
                          <Grid item xs={12} sm={4}><InfoTile label="Other / Alternate Number" value={student.otherNumber || student.alternateMobileNumber} mono /></Grid>
                          <Grid item xs={12} sm={6}><InfoTile label="Email" value={student.email} /></Grid>
                        </Grid>
                      </SectionBlock>

                      <SectionBlock icon={TransportIcon} title="Transport & Hostel Facilities" tone={TONES.amber}>
                        <Grid container spacing={1}>
                          <Grid item xs={6} sm={4}><InfoTile label="Mode of Transport" value={student.modeOfTransport || 'Self'} /></Grid>
                          <Grid item xs={6} sm={4}><InfoTile label="Stoppage / Pickup Point" value={student.pickupPoint} /></Grid>
                          <Grid item xs={6} sm={4}><InfoTile label="Route" value={student.route?.name || student.route?.routeName} /></Grid>
                          <Grid item xs={6} sm={4}><InfoTile label="Hostel Room Type" value={student.hostelRoomType} /></Grid>
                          <Grid item xs={6} sm={4}><InfoTile label="Hostel" value={student.hostel?.name || student.hostel?.hostelName} /></Grid>
                          <Grid item xs={6} sm={4}><InfoTile label="Room Number" value={student.roomNumber} /></Grid>
                        </Grid>
                      </SectionBlock>

                      <SectionBlock icon={HomeIcon} title="Address & Health Information" tone={TONES.emerald}>
                        <Grid container spacing={1}>
                          <Grid item xs={12} sm={6}><InfoTile label="Current Address" value={student.address} /></Grid>
                          <Grid item xs={12} sm={6}><InfoTile label="Permanent Address" value={student.permanentAddress} /></Grid>
                          <Grid item xs={6} sm={3}><InfoTile label="City" value={student.city} /></Grid>
                          <Grid item xs={6} sm={3}><InfoTile label="State" value={student.state} /></Grid>
                          <Grid item xs={6} sm={3}><InfoTile label="Country" value={student.country || 'India'} /></Grid>
                          <Grid item xs={6} sm={3}><InfoTile label="PIN Code" value={student.pincode} mono /></Grid>
                          <Grid item xs={12} sm={4}><InfoTile label="Additional Info" value={student.additionalInfo} /></Grid>
                          <Grid item xs={12} sm={4}><InfoTile label="Health Allergies" value={student.healthAllergies} /></Grid>
                          <Grid item xs={12} sm={4}>
                            <InfoTile label="Recent Medical Issues" value={student.recentMedicalIssues}
                              action={student.recentMedicalIssues ? <HealthIcon sx={{ fontSize: 16, color: '#e11d48' }} /> : null} />
                          </Grid>
                        </Grid>
                      </SectionBlock>

                      <SectionBlock
                        icon={KeyIcon}
                        title="Portal Login Credentials"
                        tone={TONES.indigo}
                        action={student.loginDetails ? (
                          <Button size="small" variant="outlined" startIcon={<LockResetIcon sx={{ fontSize: 13 }} />}
                            onClick={() => setChangePassOpen(true)}
                            sx={{ textTransform: 'none', fontSize: '10.5px', fontWeight: 700, borderRadius: R, py: 0.25, color: '#4f46e5', borderColor: '#c7d2fe' }}>
                            Change Password
                          </Button>
                        ) : null}
                      >
                        {student.loginDetails ? (
                          <Grid container spacing={1.2}>
                            <Grid item xs={12} sm={6}>
                              <InfoTile label="Student Username / Password" mono
                                value={`${student.loginDetails.studentUsername}  •  ${student.loginDetails.studentPassword ? (showPass ? student.loginDetails.studentPassword : '••••••') : 'Not set'}`} />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                              <InfoTile label="Parent Username / Password" mono
                                value={`${student.loginDetails.parentUsername}  •  ${student.loginDetails.parentPassword ? (showPass ? student.loginDetails.parentPassword : '••••••') : 'Not set'}`} />
                            </Grid>
                          </Grid>
                        ) : (
                          <Box sx={{ textAlign: 'center', py: 2 }}>
                            <Typography sx={{ fontSize: '11.5px', color: '#64748b', mb: 1.2 }}>
                              Login credentials have not been generated for this student yet.
                            </Typography>
                            <Button size="small" variant="contained" disableElevation onClick={handleGenerateLogin} disabled={genLoading}
                              sx={{ textTransform: 'none', fontSize: '11.5px', fontWeight: 700, borderRadius: R, background: TONES.indigo.grad }}>
                              {genLoading ? 'Generating…' : 'Generate Login Credentials'}
                            </Button>
                          </Box>
                        )}
                      </SectionBlock>
                    </Box>
                  ) : null}

                  {/* ── TAB 1: FEES ── */}
                  {tabValue === 1 ? (
                    <Box>
                      {student.feesDetails?.length ? student.feesDetails.map((feeClass, idx) => (
                        <Paper key={idx} elevation={0} sx={{ mb: 1.8, borderRadius: R, border: '1px solid #c7d2fe', overflow: 'hidden' }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 1.5, py: 0.9, bgcolor: '#eef2ff' }}>
                            <Typography sx={{ fontSize: '12px', fontWeight: 800, color: '#4f46e5' }}>{feeClass.className}</Typography>
                            <Chip size="small" label={`Total: ₹${Number(feeClass.totalAmount || 0).toLocaleString('en-IN')}`}
                              sx={{ height: 21, fontSize: '11px', fontWeight: 800, bgcolor: '#4f46e5', color: '#fff' }} />
                          </Stack>
                          <TableContainer>
                            <Table size="small">
                              <TableHead>
                                <TableRow sx={{ bgcolor: '#f8fafc' }}>
                                  <TableCell sx={{ fontSize: '10.5px', fontWeight: 700, color: '#475569' }}>Fees Type</TableCell>
                                  <TableCell sx={{ fontSize: '10.5px', fontWeight: 700, color: '#475569' }}>Due Date</TableCell>
                                  <TableCell sx={{ fontSize: '10.5px', fontWeight: 700, color: '#475569' }} align="right">Amount (₹)</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {(feeClass.feeItems || []).map((item, i) => (
                                  <TableRow key={i} hover>
                                    <TableCell sx={{ fontSize: '11.5px', fontWeight: 600 }}>{item.feesType}</TableCell>
                                    <TableCell sx={{ fontSize: '11.5px' }}>{fmtDate(item.dueDate)}</TableCell>
                                    <TableCell sx={{ fontSize: '11.5px', fontWeight: 700, color: '#059669' }} align="right">
                                      ₹{Number(item.amount || 0).toFixed(2)}
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </TableContainer>
                        </Paper>
                      )) : (
                        <Box sx={{ textAlign: 'center', py: 6, color: '#94a3b8' }}>
                          <FeeIcon sx={{ fontSize: 38, color: '#cbd5e1', mb: 0.6 }} />
                          <Typography sx={{ fontSize: '12px', fontWeight: 600 }}>No fee structure attached to this admission yet</Typography>
                        </Box>
                      )}
                    </Box>
                  ) : null}

                  {/* ── TAB 2: EXAM ── */}
                  {tabValue === 2 ? (
                    <Box sx={{ textAlign: 'center', py: 6, color: '#94a3b8' }}>
                      <ExamIcon sx={{ fontSize: 38, color: '#cbd5e1', mb: 0.6 }} />
                      <Typography sx={{ fontSize: '12px', fontWeight: 600 }}>Exam marks &amp; report cards are managed under Exam → Marks &amp; Report Card</Typography>
                    </Box>
                  ) : null}

                  {/* ── TAB 3: ATTENDANCE ── */}
                  {tabValue === 3 ? (
                    <Box sx={{ textAlign: 'center', py: 6, color: '#94a3b8' }}>
                      <AttendanceIcon sx={{ fontSize: 38, color: '#cbd5e1', mb: 0.6 }} />
                      <Typography sx={{ fontSize: '12px', fontWeight: 600 }}>Daily &amp; exam attendance records are available under Attendance / Exam modules</Typography>
                    </Box>
                  ) : null}

                  {/* ── TAB 4: DOCUMENTS ── */}
                  {tabValue === 4 ? (
                    <Box sx={{ textAlign: 'center', py: 6, color: '#94a3b8' }}>
                      <DocIcon sx={{ fontSize: 38, color: '#cbd5e1', mb: 0.6 }} />
                      <Typography sx={{ fontSize: '12px', fontWeight: 600 }}>No uploaded student documents yet</Typography>
                    </Box>
                  ) : null}

                  {/* ── TAB 5: TIMELINE ── */}
                  {tabValue === 5 ? (
                    <Stack spacing={1.2}>
                      {[
                        { title: 'Student Admitted', date: fmtDate(student.admissionDate), desc: `Admitted to Class ${student.class?.class_text || '-'}${student.section ? `-${student.section}` : ''} (${student.admissionSession || 'Current Session'})`, color: '#4f46e5' },
                        { title: 'Record Created in ERP', date: fmtDateTime(student.createdAt), desc: `Admission No. ${student.admissionNo} · Username: ${student.username || student.loginDetails?.studentUsername || '-'}`, color: '#059669' },
                        ...(student.loginDetails ? [{ title: 'Portal Accounts Active', date: fmtDateTime(student.createdAt), desc: `Student (${student.loginDetails.studentUsername}) & Parent (${student.loginDetails.parentUsername}) accounts generated`, color: '#db2777' }] : []),
                        { title: 'Last Updated', date: fmtDateTime(student.updatedAt), desc: `Current status: ${student.studentStatus || student.status}`, color: '#0284c7' },
                      ].map((ev, i) => (
                        <Paper key={i} elevation={0} sx={{ p: 1.4, borderRadius: R, border: '1px solid #e2e8f0', borderLeft: `3.5px solid ${ev.color}`, bgcolor: '#fafbff' }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Typography sx={{ fontSize: '12px', fontWeight: 800, color: ev.color }}>{ev.title}</Typography>
                            <Typography sx={{ fontSize: '10.5px', color: '#64748b', fontWeight: 600 }}>{ev.date}</Typography>
                          </Stack>
                          <Typography sx={{ fontSize: '11.2px', color: '#334155', mt: 0.3 }}>{ev.desc}</Typography>
                        </Paper>
                      ))}
                    </Stack>
                  ) : null}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      </Box>

      <Snackbar open={Boolean(printError)} autoHideDuration={3500} onClose={() => setPrintError('')}>
        <Alert severity="warning" onClose={() => setPrintError('')} sx={{ fontSize: '12px' }}>
          {printError}
        </Alert>
      </Snackbar>

      <ChangePasswordDialog
        open={changePassOpen}
        onClose={() => { setChangePassOpen(false); dispatch(fetchStudentById(id)); }}
        studentId={id}
        studentName={fullName}
      />

      <LoginDetailsDialog
        open={Boolean(generatedCreds || (loginPopupOpen && activeLoginCreds))}
        onClose={() => {
          setLoginPopupOpen(false);
          setGeneratedCreds(null);
          dispatch(clearLoginCredentials());
        }}
        studentName={fullName}
        loginCredentials={activeLoginCreds}
      />
    </>
  );
};

export default StudentDetailView;
