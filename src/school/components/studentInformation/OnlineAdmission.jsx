import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  TextField,
  InputAdornment,
  CircularProgress,
  Chip,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
  Tabs,
  Tab,
  TablePagination,
} from '@mui/material';
import { keyframes } from '@mui/system';
import {
  Search as SearchIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Visibility as ViewIcon,
  OpenInNew as OpenIcon,
  Close as CloseIcon,
  HowToReg as OnlineIcon,
  Pending as PendingIcon,
  Inbox as EmptyIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import {
  fetchOnlineAdmissions,
  approveOnlineAdmission,
  rejectOnlineAdmission,
  clearMessages,
} from '../../../state/studentManagementSlice';
import CustomizedSnackbars from '../../../basic utility components/CustomizedSnackbars';

/* ───────────── Design tokens ───────────── */
const RADIUS = '4px'; // halka corner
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

const STATUSES = ['Pending', 'Approved', 'Rejected'];
const TAB_COLORS = [C.orange, C.green, C.red];
const STATUS_STYLE = {
  Pending: { bg: '#fff3e0', fg: '#e65100', accent: C.orange },
  Approved: { bg: '#e8f5e9', fg: C.green, accent: C.green },
  Rejected: { bg: '#ffebee', fg: C.red, accent: C.red },
};
const AVATAR_COLORS = [C.violet, C.blue, C.pink, C.teal, C.orange, '#5e35b1', '#00838f'];
const DETAIL_COLORS = [C.violet, C.blue, C.pink, C.teal, C.orange];

const avatarColor = (name = '') =>
  AVATAR_COLORS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % AVATAR_COLORS.length];
const statusStyle = (status) =>
  STATUS_STYLE[status || 'Pending'] || { bg: '#eceff1', fg: '#546e7a', accent: '#78909c' };

/* ───────────── Animations ───────────── */
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const popIn = keyframes`
  from { opacity: 0; transform: scale(0.94); }
  to   { opacity: 1; transform: scale(1); }
`;
const spin = keyframes`
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
`;

/* ───────────── Shared sx ───────────── */
const headCell = {
  fontWeight: 600,
  color: C.violetDark,
  fontSize: FS.xs,
  letterSpacing: '0.02em',
  whiteSpace: 'nowrap',
  py: 1,
  backgroundColor: '#f4eafa',
  borderBottom: `2px solid ${C.violet}33`,
};
const bodyCell = { fontSize: FS.sm, py: 0.75, borderBottomColor: '#f0e9f5' };
const chipSx = (bg, fg) => ({
  backgroundColor: bg,
  color: fg,
  fontSize: FS.xs,
  fontWeight: 600,
  height: 20,
  borderRadius: '3px',
  '& .MuiChip-label': { px: 0.9 },
});
const iconBtnSx = (color, hoverBg) => ({
  color,
  borderRadius: RADIUS,
  transition: 'all .2s ease',
  '&:hover': { backgroundColor: hoverBg, transform: 'translateY(-2px)' },
});
const cardSx = {
  borderRadius: RADIUS,
  border: '1px solid #e9def2',
  borderTop: '3px solid',
  borderImage: `${RAINBOW} 1`,
  boxShadow: '0 2px 10px rgba(106,27,154,0.07)',
};
const dialogPaperSx = {
  borderRadius: RADIUS,
  overflow: 'hidden',
  boxShadow: '0 20px 50px rgba(106,27,154,0.25)',
};
const closeBtnSx = {
  color: '#4f46e5',
  borderRadius: RADIUS,
  transition: 'transform .25s ease, background-color .2s ease',
  '&:hover': { backgroundColor: '#ffffff99', transform: 'rotate(90deg)' },
};

const OnlineAdmission = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    onlineAdmissions,
    onlineAdmissionsLoading,
    onlineAdmissionsPagination,
    loading,
    error,
    successMsg,
  } = useSelector((state) => state.studentManagement);

  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [viewDialog, setViewDialog] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [tabValue, setTabValue] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Approve / Reject ke liye in-app dialogs (browser confirm/prompt ki jagah)
  const [approveTarget, setApproveTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectTouched, setRejectTouched] = useState(false);

  // Search debounce: har keystroke par API call nahi hogi
  useEffect(() => {
    const t = setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPage(0);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    dispatch(
      fetchOnlineAdmissions({
        status: statusFilter,
        page: page + 1,
        limit: rowsPerPage,
        search: searchQuery,
      })
    );
  }, [dispatch, statusFilter, page, rowsPerPage, searchQuery]);

  useEffect(() => {
    if (error) {
      setSnackbar({ open: true, message: error, severity: 'error' });
      dispatch(clearMessages());
    }
    if (successMsg) {
      setSnackbar({ open: true, message: successMsg, severity: 'success' });
      dispatch(clearMessages());
      setViewDialog(false);
      setApproveTarget(null);
      setRejectTarget(null);
      setRejectReason('');
      setRejectTouched(false);
      setPage(0);
      dispatch(
        fetchOnlineAdmissions({
          status: statusFilter,
          page: 1,
          limit: rowsPerPage,
          search: searchQuery,
        })
      );
    }
  }, [error, successMsg, dispatch, statusFilter, rowsPerPage, searchQuery]);

  const filteredApplications = onlineAdmissions || [];
  const totalCount = onlineAdmissionsPagination?.total;

  const refresh = () =>
    dispatch(
      fetchOnlineAdmissions({
        status: statusFilter,
        page: page + 1,
        limit: rowsPerPage,
        search: searchQuery,
      })
    );

  const handlePageChange = (event, newPage) => setPage(newPage);

  const handleRowsPerPageChange = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleViewApplication = (application) => {
    setSelectedApplication(application);
    setViewDialog(true);
  };

  const handleApprove = (application) => setApproveTarget(application);
  const confirmApprove = () => {
    if (approveTarget?._id) dispatch(approveOnlineAdmission(approveTarget._id));
  };

  const handleReject = (application) => {
    setRejectReason('');
    setRejectTouched(false);
    setRejectTarget(application);
  };
  const confirmReject = () => {
    setRejectTouched(true);
    const reason = rejectReason.trim();
    if (!reason || !rejectTarget?._id) return;
    dispatch(rejectOnlineAdmission({ applicationId: rejectTarget._id, rejectionReason: reason }));
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setPage(0);
    setStatusFilter(STATUSES[newValue]);
  };

  const tabs = [
    { label: 'Pending', icon: <PendingIcon sx={{ fontSize: 16 }} /> },
    { label: 'Approved', icon: <ApproveIcon sx={{ fontSize: 16 }} /> },
    { label: 'Rejected', icon: <RejectIcon sx={{ fontSize: 16 }} /> },
  ];

  const detailFields = selectedApplication
    ? [
        ['Application No', selectedApplication.applicationNo || '-'],
        ['First Name', selectedApplication.firstName],
        ['Last Name', selectedApplication.lastName],
        [
          'Date of Birth',
          selectedApplication.dateOfBirth ? new Date(selectedApplication.dateOfBirth).toLocaleDateString() : '-',
        ],
        ['Gender', selectedApplication.gender || '-'],
        ['Class Applied', selectedApplication.classApplied?.name || selectedApplication.classApplied || '-'],
        ['Email', selectedApplication.email || '-'],
        ['Mobile Number', selectedApplication.mobileNumber || '-'],
        ['Address', selectedApplication.currentAddress || '-', true],
        ['Father Name', selectedApplication.fatherName || '-'],
        ['Mother Name', selectedApplication.motherName || '-'],
        ['Guardian Phone', selectedApplication.guardianPhone || '-'],
        [
          'Submitted On',
          selectedApplication.createdAt ? new Date(selectedApplication.createdAt).toLocaleString() : '-',
        ],
      ]
    : [];
  const selectedStatus = statusStyle(selectedApplication?.status);

  const targetName = (a) => [a?.firstName, a?.lastName].filter(Boolean).join(' ') || 'this applicant';

  return (
    <Box
      sx={{
        // left-right gap (20px) + upar-neeche spacing
        px: { xs: 1.5, sm: 2.5 },
        py: { xs: 1.5, sm: 2.5 },
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f6f0fb 0%, #eef4fd 50%, #fdf0f5 100%)',
        '@media (prefers-reduced-motion: reduce)': {
          '& *': { animation: 'none !important', transition: 'none !important' },
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          mb: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          flexWrap: 'wrap',
          animation: `${fadeUp} .4s ease both`,
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.5 }}>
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
              <OnlineIcon sx={{ fontSize: 20 }} />
            </Box>
            <Typography sx={{ fontWeight: 700, fontSize: { xs: '1rem', sm: '1.2rem' }, color: C.violetDark }}>
              Online Admission Applications
            </Typography>
          </Box>
          <Typography sx={{ fontSize: FS.sm, color: 'text.secondary', ml: { sm: '48px' } }}>
            Review and manage online admission applications submitted by parents
          </Typography>
        </Box>
        <Button
          size="small"
          variant="outlined"
          onClick={refresh}
          disabled={onlineAdmissionsLoading}
          startIcon={
            <RefreshIcon
              sx={{
                fontSize: '1rem !important',
                animation: onlineAdmissionsLoading ? `${spin} .9s linear infinite` : 'none',
              }}
            />
          }
          sx={{
            textTransform: 'none',
            fontSize: FS.md,
            borderRadius: RADIUS,
            color: C.blue,
            borderColor: `${C.blue}66`,
            backgroundColor: '#fff',
            '&:hover': { borderColor: C.blue, backgroundColor: '#e3f2fd' },
          }}
        >
          Refresh
        </Button>
      </Box>

      {/* Tabs */}
      <Paper elevation={0} sx={{ ...cardSx, mb: 1.5, animation: `${fadeUp} .45s ease .1s both` }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          TabIndicatorProps={{
            sx: { backgroundColor: TAB_COLORS[tabValue], height: 3, transition: 'all .3s ease' },
          }}
          sx={{ minHeight: 40 }}
        >
          {tabs.map((t, i) => (
            <Tab
              key={t.label}
              disableRipple
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  {t.icon}
                  {t.label}
                  {tabValue === i && typeof totalCount === 'number' && (
                    <Chip
                      label={totalCount}
                      size="small"
                      sx={{
                        ...chipSx(`${TAB_COLORS[i]}1f`, TAB_COLORS[i]),
                        height: 18,
                        animation: `${popIn} .3s ease both`,
                      }}
                    />
                  )}
                </Box>
              }
              sx={{
                minHeight: 40,
                textTransform: 'none',
                fontWeight: 600,
                fontSize: FS.md,
                color: '#78909c',
                transition: 'color .25s ease, background-color .25s ease',
                '&:hover': { backgroundColor: `${TAB_COLORS[i]}0d`, color: TAB_COLORS[i] },
                '&.Mui-selected': { color: TAB_COLORS[i] },
              }}
            />
          ))}
        </Tabs>
      </Paper>

      {/* Search */}
      <Paper elevation={0} sx={{ ...cardSx, p: 1.5, mb: 1.5, animation: `${fadeUp} .45s ease .18s both` }}>
        <TextField
          placeholder="Search by name, email, or application no..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          size="small"
          fullWidth
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: C.violet, fontSize: 18 }} />
              </InputAdornment>
            ),
            endAdornment: searchInput ? (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  aria-label="Clear search"
                  onClick={() => setSearchInput('')}
                  sx={{ borderRadius: RADIUS, color: C.pink, '&:hover': { backgroundColor: '#fce4ec' } }}
                >
                  <CloseIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </InputAdornment>
            ) : null,
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              fontSize: FS.md,
              borderRadius: RADIUS,
              backgroundColor: '#fbf8fd',
              transition: 'box-shadow .2s ease, background-color .2s ease',
              '&:hover fieldset': { borderColor: C.blue },
              '&.Mui-focused fieldset': { borderColor: C.violet },
              '&.Mui-focused': { backgroundColor: '#fff', boxShadow: `0 0 0 3px ${C.violet}1f` },
            },
          }}
        />
      </Paper>

      {/* Table */}
      <Paper
        elevation={0}
        sx={{
          ...cardSx,
          overflow: 'hidden',
          boxShadow: '0 2px 12px rgba(106,27,154,0.08)',
          animation: `${fadeUp} .5s ease .26s both`,
        }}
      >
        <TableContainer sx={{ overflowX: 'auto', maxHeight: 560 }}>
          <Table size="small" stickyHeader sx={{ minWidth: 860 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={headCell}>Application No</TableCell>
                <TableCell sx={headCell}>Student Name</TableCell>
                <TableCell sx={headCell}>Email</TableCell>
                <TableCell sx={headCell}>Mobile</TableCell>
                <TableCell sx={headCell}>Class Applied</TableCell>
                <TableCell sx={headCell}>Date of Birth</TableCell>
                <TableCell sx={headCell}>Status</TableCell>
                <TableCell sx={headCell} align="center">
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {onlineAdmissionsLoading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 5, border: 0 }}>
                    <CircularProgress size={28} thickness={4} sx={{ color: C.violet }} />
                    <Typography sx={{ fontSize: FS.sm, color: 'text.secondary', mt: 1 }}>
                      Loading applications...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : filteredApplications.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 5, border: 0 }}>
                    <Box
                      sx={{
                        width: 52,
                        height: 52,
                        mx: 'auto',
                        mb: 0.75,
                        display: 'grid',
                        placeItems: 'center',
                        borderRadius: RADIUS,
                        background: 'linear-gradient(135deg, #f3e5f5, #e3f2fd)',
                        animation: `${popIn} .5s ease both`,
                      }}
                    >
                      <EmptyIcon sx={{ fontSize: 30, color: C.violet }} />
                    </Box>
                    <Typography sx={{ fontSize: FS.md, fontWeight: 600, color: 'text.secondary' }}>
                      No {statusFilter.toLowerCase()} applications found
                    </Typography>
                    {searchQuery && (
                      <Button
                        size="small"
                        onClick={() => setSearchInput('')}
                        sx={{ mt: 0.5, textTransform: 'none', fontSize: FS.sm, borderRadius: RADIUS, color: C.pink }}
                      >
                        Clear search
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                filteredApplications.map((app, index) => {
                  const st = statusStyle(app.status);
                  const classApplied = app.classApplied?.name || app.classApplied;

                  return (
                    <TableRow
                      key={app._id}
                      hover
                      sx={{
                        animation: `${fadeUp} .35s ease both`,
                        animationDelay: `${Math.min(index, 12) * 30}ms`,
                        transition: 'background-color .2s ease',
                        '& td:first-of-type': {
                          borderLeft: `3px solid ${st.accent}55`,
                          transition: 'border-color .2s ease',
                        },
                        '&:hover': { backgroundColor: `${st.accent}0d !important` },
                        '&:hover td:first-of-type': { borderLeftColor: st.accent },
                        '&:hover .row-avatar': { transform: 'scale(1.1)' },
                      }}
                    >
                      <TableCell sx={{ ...bodyCell, fontWeight: 600, color: C.violetDark }}>
                        {app.applicationNo || '-'}
                      </TableCell>
                      <TableCell sx={bodyCell}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar
                            className="row-avatar"
                            src={app.photo}
                            alt={app.firstName}
                            variant="rounded"
                            sx={{
                              bgcolor: avatarColor(app.firstName),
                              width: 28,
                              height: 28,
                              fontSize: FS.sm,
                              fontWeight: 600,
                              borderRadius: '3px',
                              transition: 'transform .25s ease',
                            }}
                          >
                            {app.firstName?.charAt(0)}
                          </Avatar>
                          <Box
                            component="span"
                            onClick={() => navigate(`/school/students/online-admission/view/${app._id}`)}
                            sx={{
                              fontWeight: 500,
                              cursor: 'pointer',
                              '&:hover': { color: C.blue, textDecoration: 'underline' },
                            }}
                          >
                            {app.firstName} {app.lastName}
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell sx={bodyCell}>{app.email || '-'}</TableCell>
                      <TableCell sx={bodyCell}>{app.mobileNumber || '-'}</TableCell>
                      <TableCell sx={bodyCell}>
                        {classApplied ? (
                          <Chip label={classApplied} size="small" sx={chipSx('#e0f2f1', '#00796b')} />
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell sx={bodyCell}>
                        {app.dateOfBirth ? new Date(app.dateOfBirth).toLocaleDateString() : '-'}
                      </TableCell>
                      <TableCell sx={bodyCell}>
                        <Chip label={app.status || 'Pending'} size="small" sx={chipSx(st.bg, st.fg)} />
                      </TableCell>
                      <TableCell align="center" sx={{ ...bodyCell, whiteSpace: 'nowrap' }}>
                        <Tooltip title="Quick View">
                          <IconButton
                            size="small"
                            onClick={() => handleViewApplication(app)}
                            sx={iconBtnSx(C.violet, '#f3e5f5')}
                          >
                            <ViewIcon sx={{ fontSize: 17 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Open Full Details">
                          <IconButton
                            size="small"
                            onClick={() => navigate(`/school/students/online-admission/view/${app._id}`)}
                            sx={iconBtnSx(C.blue, '#e3f2fd')}
                          >
                            <OpenIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                        {app.status === 'Pending' && (
                          <>
                            <Tooltip title="Approve">
                              <IconButton
                                size="small"
                                onClick={() => handleApprove(app)}
                                sx={iconBtnSx(C.green, '#e8f5e9')}
                              >
                                <ApproveIcon sx={{ fontSize: 17 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Reject">
                              <IconButton
                                size="small"
                                onClick={() => handleReject(app)}
                                sx={iconBtnSx(C.red, '#ffebee')}
                              >
                                <RejectIcon sx={{ fontSize: 17 }} />
                              </IconButton>
                            </Tooltip>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={totalCount || 0}
          page={page}
          onPageChange={handlePageChange}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleRowsPerPageChange}
          rowsPerPageOptions={[5, 10, 25, 50]}
          sx={{
            borderTop: '1px solid #efe6f5',
            background: 'linear-gradient(90deg, #fbf8fd, #f5f9ff)',
            '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
              margin: 0,
              color: C.violet,
              fontSize: FS.xs,
            },
            '& .MuiTablePagination-select': { fontSize: FS.xs },
            '& .MuiIconButton-root': { borderRadius: RADIUS, transition: 'background-color .2s ease' },
            '& .MuiIconButton-root:hover': { backgroundColor: '#ede7f6' },
          }}
        />
      </Paper>

      {/* View Dialog */}
      <Dialog
        open={viewDialog}
        onClose={() => setViewDialog(false)}
        maxWidth="md"
        fullWidth
        transitionDuration={250}
        PaperProps={{ sx: dialogPaperSx }}
      >
        <Box sx={{ height: 4, background: RAINBOW, flexShrink: 0 }} />
        <DialogTitle
          sx={{
            background: 'linear-gradient(90deg, #ede9fe 0%, #fdeaf3 100%)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            py: 1.5,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <OnlineIcon sx={{ color: C.violet, fontSize: 20 }} />
            <Typography sx={{ fontSize: '1.05rem', fontWeight: 600, color: '#4f46e5' }}>
              Application Details
            </Typography>
          </Box>
          <IconButton onClick={() => setViewDialog(false)} size="small" sx={closeBtnSx}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: { xs: 2, sm: 2.5 } }}>
          {selectedApplication && (
            <Box sx={{ pt: 2 }}>
              <Box
                sx={{
                  mb: 2,
                  px: 1.5,
                  py: 1,
                  borderRadius: RADIUS,
                  backgroundColor: selectedStatus.bg,
                  borderLeft: `3px solid ${selectedStatus.accent}`,
                  animation: `${fadeUp} .35s ease both`,
                }}
              >
                <Typography sx={{ fontSize: FS.md, fontWeight: 600, color: selectedStatus.fg }}>
                  Status: {selectedApplication.status}
                </Typography>
                {selectedApplication.rejectionReason && (
                  <Typography sx={{ fontSize: FS.xs, color: selectedStatus.fg }}>
                    Reason: {selectedApplication.rejectionReason}
                  </Typography>
                )}
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                <Avatar
                  src={selectedApplication.photo}
                  alt={selectedApplication.firstName}
                  variant="rounded"
                  sx={{
                    width: 88,
                    height: 88,
                    borderRadius: RADIUS,
                    fontSize: '1.8rem',
                    background: `linear-gradient(135deg, ${C.violet}, ${C.pink})`,
                    boxShadow: `0 6px 16px ${C.violet}40`,
                    animation: `${popIn} .45s ease both`,
                  }}
                >
                  {selectedApplication.firstName?.charAt(0)}
                </Avatar>
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.25 }}>
                {detailFields.map(([label, value, full], i) => {
                  const accent = DETAIL_COLORS[i % DETAIL_COLORS.length];
                  return (
                    <Box
                      key={label}
                      sx={{
                        gridColumn: full ? '1 / -1' : 'auto',
                        px: 1.25,
                        py: 0.9,
                        borderRadius: RADIUS,
                        backgroundColor: `${accent}0d`,
                        borderLeft: `3px solid ${accent}`,
                        animation: `${fadeUp} .4s ease both`,
                        animationDelay: `${i * 35}ms`,
                        transition: 'transform .2s ease, box-shadow .2s ease',
                        '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 4px 10px ${accent}30` },
                      }}
                    >
                      <Typography sx={{ fontSize: FS.xs, color: 'text.secondary' }}>{label}</Typography>
                      <Typography sx={{ fontSize: FS.md, fontWeight: 600, wordBreak: 'break-word' }}>
                        {value}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 2.5, py: 1.5, borderTop: '1px solid #eceef3', gap: 0.5 }}>
          {selectedApplication?.status === 'Pending' && (
            <>
              <Button
                variant="outlined"
                size="small"
                startIcon={<RejectIcon sx={{ fontSize: '1rem !important' }} />}
                onClick={() => handleReject(selectedApplication)}
                disabled={loading}
                sx={{
                  textTransform: 'none',
                  fontSize: FS.md,
                  borderRadius: RADIUS,
                  borderColor: C.red,
                  color: C.red,
                  transition: 'all .2s ease',
                  '&:hover': { borderColor: C.red, backgroundColor: '#ffebee', transform: 'translateY(-1px)' },
                }}
              >
                Reject
              </Button>
              <Button
                variant="contained"
                disableElevation
                size="small"
                startIcon={<ApproveIcon sx={{ fontSize: '1rem !important' }} />}
                onClick={() => handleApprove(selectedApplication)}
                disabled={loading}
                sx={{
                  textTransform: 'none',
                  fontSize: FS.md,
                  borderRadius: RADIUS,
                  background: `linear-gradient(135deg, ${C.green}, #43a047)`,
                  transition: 'transform .2s ease, box-shadow .2s ease',
                  '&:hover': { transform: 'translateY(-1px)', boxShadow: `0 4px 12px ${C.green}55` },
                  '&.Mui-disabled': { background: '#e5e7eb', color: '#9ca3af' },
                }}
              >
                Approve
              </Button>
            </>
          )}
          <Button
            onClick={() => navigate(`/school/students/online-admission/view/${selectedApplication?._id}`)}
            size="small"
            startIcon={<OpenIcon sx={{ fontSize: '1rem !important' }} />}
            sx={{
              textTransform: 'none',
              fontSize: FS.md,
              color: C.blue,
              borderRadius: RADIUS,
              '&:hover': { backgroundColor: '#e3f2fd' },
            }}
          >
            Full page
          </Button>
          <Button
            onClick={() => setViewDialog(false)}
            size="small"
            sx={{
              textTransform: 'none',
              fontSize: FS.md,
              color: '#4f46e5',
              borderRadius: RADIUS,
              '&:hover': { backgroundColor: '#eef2ff' },
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Approve Confirm Dialog */}
      <Dialog
        open={Boolean(approveTarget)}
        onClose={() => !loading && setApproveTarget(null)}
        maxWidth="xs"
        fullWidth
        transitionDuration={220}
        PaperProps={{ sx: dialogPaperSx }}
      >
        <Box sx={{ height: 4, background: `linear-gradient(90deg, ${C.green}, ${C.teal})` }} />
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 1.5, background: '#f1f8e9' }}>
          <ApproveIcon sx={{ color: C.green, fontSize: 20 }} />
          <Typography sx={{ fontSize: '1rem', fontWeight: 600, color: C.green }}>Approve application?</Typography>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Typography sx={{ fontSize: FS.md, mt: 1 }}>
            <b>{targetName(approveTarget)}</b>
            {approveTarget?.applicationNo ? ` (${approveTarget.applicationNo})` : ''} ka admission approve ho jayega.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, py: 1.5, borderTop: '1px solid #eceef3' }}>
          <Button
            size="small"
            onClick={() => setApproveTarget(null)}
            disabled={loading}
            sx={{ textTransform: 'none', fontSize: FS.md, borderRadius: RADIUS, color: '#546e7a' }}
          >
            Cancel
          </Button>
          <Button
            size="small"
            variant="contained"
            disableElevation
            onClick={confirmApprove}
            disabled={loading}
            startIcon={
              loading ? <CircularProgress size={14} color="inherit" /> : <ApproveIcon sx={{ fontSize: '1rem !important' }} />
            }
            sx={{
              textTransform: 'none',
              fontSize: FS.md,
              borderRadius: RADIUS,
              background: `linear-gradient(135deg, ${C.green}, #43a047)`,
              '&:hover': { boxShadow: `0 4px 12px ${C.green}55` },
            }}
          >
            Yes, Approve
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reject Reason Dialog */}
      <Dialog
        open={Boolean(rejectTarget)}
        onClose={() => !loading && setRejectTarget(null)}
        maxWidth="xs"
        fullWidth
        transitionDuration={220}
        PaperProps={{ sx: dialogPaperSx }}
      >
        <Box sx={{ height: 4, background: `linear-gradient(90deg, ${C.red}, ${C.pink})` }} />
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 1.5, background: '#fdecef' }}>
          <RejectIcon sx={{ color: C.red, fontSize: 20 }} />
          <Typography sx={{ fontSize: '1rem', fontWeight: 600, color: C.red }}>Reject application</Typography>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Typography sx={{ fontSize: FS.md, mt: 1, mb: 1.25 }}>
            <b>{targetName(rejectTarget)}</b> ka application reject karne ki wajah likho.
          </Typography>
          <TextField
            autoFocus
            multiline
            minRows={3}
            fullWidth
            size="small"
            placeholder="Rejection reason..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            error={rejectTouched && !rejectReason.trim()}
            helperText={rejectTouched && !rejectReason.trim() ? 'Reason zaroori hai' : ' '}
            FormHelperTextProps={{ sx: { fontSize: FS.xs, mx: 0 } }}
            sx={{
              '& .MuiOutlinedInput-root': {
                fontSize: FS.md,
                borderRadius: RADIUS,
                '&:hover fieldset': { borderColor: C.pink },
                '&.Mui-focused fieldset': { borderColor: C.red },
                '&.Mui-focused': { boxShadow: `0 0 0 3px ${C.red}1a` },
              },
            }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 2.5, py: 1.5, borderTop: '1px solid #eceef3' }}>
          <Button
            size="small"
            onClick={() => setRejectTarget(null)}
            disabled={loading}
            sx={{ textTransform: 'none', fontSize: FS.md, borderRadius: RADIUS, color: '#546e7a' }}
          >
            Cancel
          </Button>
          <Button
            size="small"
            variant="contained"
            disableElevation
            onClick={confirmReject}
            disabled={loading}
            startIcon={
              loading ? <CircularProgress size={14} color="inherit" /> : <RejectIcon sx={{ fontSize: '1rem !important' }} />
            }
            sx={{
              textTransform: 'none',
              fontSize: FS.md,
              borderRadius: RADIUS,
              background: `linear-gradient(135deg, ${C.red}, ${C.pink})`,
              '&:hover': { boxShadow: `0 4px 12px ${C.red}55` },
            }}
          >
            Reject
          </Button>
        </DialogActions>
      </Dialog>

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

export default OnlineAdmission;