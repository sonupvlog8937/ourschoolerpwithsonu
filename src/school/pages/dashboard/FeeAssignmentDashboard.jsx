import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Grid,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  MenuItem,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  Checkbox,
  Alert,
  Snackbar,
  Pagination,
  InputAdornment,
  CircularProgress
} from '@mui/material';
import { keyframes } from '@mui/material/styles';
import {
  People as PeopleIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Class as ClassIcon,
  Search as SearchIcon,
  FilterList as FilterListIcon,
  Add as AddIcon,
  FileDownload as ExportIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import {
  getFeeAssignmentDashboard,
  getStudentsWithFeeStatus,
  getFeeGroups,
  assignFeeToStudents,
  clearError,
  clearSuccess
} from '../../../state/feeAssignmentSlice';
import { fetchAllMasterSettings } from '../../../state/masterConfigurationSlice';

/* ---------- Design tokens ---------- */
const R = '3px'; // poore page ka radius (kam rounded)
const LINE = '#e3e8f2';
const TEXT = '#1e293b';
const MUTED = '#64748b';
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const rowIn = keyframes`
  from { opacity: 0; transform: translateX(-6px); }
  to   { opacity: 1; transform: translateX(0); }
`;
const popIn = keyframes`
  from { opacity: 0; transform: scale(0.97) translateY(6px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
`;
const shift = keyframes`
  0%   { background-position: 0% 50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;
const NO_MOTION = { '@media (prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none' } };

// "backwards" fill so hover transforms still work after the entrance ends
const enter = (ms = 0) => ({ animation: `${fadeUp} .4s ${EASE} ${Math.min(ms, 400)}ms backwards`, ...NO_MOTION });
const enterRow = (ms = 0) => ({ animation: `${rowIn} .3s ${EASE} ${Math.min(ms, 360)}ms backwards`, ...NO_MOTION });

const GRADS = [
  ['#34d399', '#059669'],
  ['#60a5fa', '#4f46e5'],
  ['#a78bfa', '#db2777'],
  ['#fb7185', '#f97316'],
  ['#fbbf24', '#f59e0b'],
  ['#22d3ee', '#0284c7'],
];
const ACCENTS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#0ea5e9', '#8b5cf6'];
const pick = (str, list) =>
  list[[...String(str ?? '')].reduce((a, c) => a + c.charCodeAt(0), 0) % list.length];

const tint = (hex, a = 0.1) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const panelSx = (color = '#6366f1') => ({
  bgcolor: '#fff',
  border: `1px solid ${LINE}`,
  borderTop: `3px solid ${color}`,
  borderRadius: R,
  p: 1.8,
});

const headSx = {
  '& th': {
    background: 'linear-gradient(90deg,#eef2ff,#fdf2f8)',
    fontSize: 11,
    fontWeight: 700,
    color: '#475569',
    borderBottom: '2px solid #6366f1',
    whiteSpace: 'nowrap',
    py: 0.9,
  },
};

const fieldSx = {
  '& .MuiInputBase-input': { fontSize: 12 },
  '& .MuiInputLabel-root': { fontSize: 12 },
  '& .MuiFormHelperText-root': { fontSize: 10, mx: 0 },
  '& .MuiOutlinedInput-root': {
    borderRadius: R,
    bgcolor: '#fff',
    transition: 'box-shadow .2s ease',
    '&.Mui-focused': { boxShadow: '0 0 0 2px rgba(99,102,241,.15)' },
    '&.Mui-focused fieldset': { borderColor: '#6366f1' },
  },
  '& .MuiInputLabel-root.Mui-focused': { color: '#6366f1' },
};

const gradBtn = {
  fontSize: 11.5,
  fontWeight: 700,
  textTransform: 'none',
  borderRadius: R,
  color: '#fff',
  background: 'linear-gradient(135deg,#6366f1,#a855f7)',
  boxShadow: 'none',
  px: 1.6,
  transition: `all .2s ${EASE}`,
  '&:hover': {
    background: 'linear-gradient(135deg,#5457e8,#9333ea)',
    transform: 'translateY(-1px)',
    boxShadow: '0 4px 12px rgba(99,102,241,.4)',
  },
  '&.Mui-disabled': { color: 'rgba(255,255,255,.8)', background: '#cbd5e1', boxShadow: 'none' },
};

const glassBtn = {
  color: '#fff',
  fontSize: 11.5,
  fontWeight: 600,
  textTransform: 'none',
  borderRadius: R,
  bgcolor: 'rgba(255,255,255,.18)',
  border: '1px solid rgba(255,255,255,.35)',
  transition: `all .2s ${EASE}`,
  '&:hover': { bgcolor: 'rgba(255,255,255,.3)', transform: 'translateY(-1px)' },
};

/* ---------- Small components (outside main so they don't remount/re-animate) ---------- */

// Number that counts up smoothly
function CountUp({ value, suffix = '' }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const target = Number(value) || 0;
    let raf;
    let start;
    const step = (t) => {
      if (start === undefined) start = t;
      const p = Math.min((t - start) / 800, 1);
      setN(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{Math.round(n)}{suffix}</>;
}

function StatCard({ title, value, suffix, subtitle, icon, g, delay = 0 }) {
  return (
    <Box
      sx={{
        ...enter(delay),
        position: 'relative',
        overflow: 'hidden',
        color: '#fff',
        borderRadius: R,
        p: 1.5,
        height: '100%',
        background: `linear-gradient(135deg,${g[0]},${g[1]})`,
        transition: `transform .2s ${EASE}, box-shadow .2s ${EASE}`,
        '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 8px 18px ${g[1]}55` },
      }}
    >
      <Box sx={{ position: 'absolute', top: -20, right: -14, width: 70, height: 70, bgcolor: 'rgba(255,255,255,.14)', transform: 'rotate(30deg)', borderRadius: '4px' }} />
      <Box sx={{ position: 'absolute', bottom: -26, right: 30, width: 46, height: 46, bgcolor: 'rgba(255,255,255,.09)', transform: 'rotate(30deg)', borderRadius: R }} />
      <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 1.2 }}>
        <Box sx={{ width: 32, height: 32, flexShrink: 0, borderRadius: R, bgcolor: 'rgba(255,255,255,.22)', display: 'grid', placeItems: 'center', '& svg': { fontSize: 18 } }}>
          {icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography noWrap sx={{ fontSize: 11, fontWeight: 600, opacity: 0.95 }}>{title}</Typography>
          <Typography sx={{ fontSize: 19, fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.01em' }}>
            <CountUp value={value} suffix={suffix} />
          </Typography>
          <Typography noWrap sx={{ fontSize: 10, opacity: 0.85 }}>{subtitle}</Typography>
        </Box>
      </Box>
    </Box>
  );
}

function Pill({ label, color }) {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-block',
        px: 0.9,
        py: 0.15,
        borderRadius: '2px',
        bgcolor: tint(color, 0.12),
        color,
        fontSize: 10.5,
        fontWeight: 700,
      }}
    >
      {label}
    </Box>
  );
}

function StatusChip({ assigned, label }) {
  const c = assigned ? '#059669' : '#dc2626';
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.6,
        px: 0.9,
        py: 0.15,
        borderRadius: '2px',
        bgcolor: tint(c, 0.12),
        color: c,
        fontSize: 10.5,
        fontWeight: 700,
        whiteSpace: 'nowrap',
      }}
    >
      <Box sx={{ width: 6, height: 6, borderRadius: '1px', bgcolor: c }} />
      {label}
    </Box>
  );
}

function Initial({ text, g, size = 26 }) {
  return (
    <Box
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: R,
        display: 'grid',
        placeItems: 'center',
        color: '#fff',
        fontSize: size * 0.42,
        fontWeight: 700,
        background: `linear-gradient(135deg,${g[0]},${g[1]})`,
      }}
    >
      {String(text ?? '?').charAt(0).toUpperCase()}
    </Box>
  );
}

function SectionTitle({ color, children, hint }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.4 }}>
      <Box sx={{ width: 4, height: 14, borderRadius: '1px', bgcolor: color }} />
      <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: TEXT }}>{children}</Typography>
      {hint && <Typography sx={{ fontSize: 10.5, color: '#94a3b8' }}>{hint}</Typography>}
    </Box>
  );
}

const FeeAssignmentDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    dashboard,
    students,
    feeGroups,
    pagination,
    loading,
    studentsLoading,
    feeGroupsLoading,
    assignmentLoading,
    error,
    successMessage
  } = useSelector((state) => state.feeAssignment);

  const allMasterSettings = useSelector((state) => state.masterConfiguration?.allSettings);

  const { user } = useSelector((state) => state.login);

  // Get schoolId from multiple sources
  const getSchoolId = () => {
    // Try Redux user first
    if (user?.school?._id) return user.school._id;
    if (user?.school) return user.school;
    if (user?.schoolId) return user.schoolId;

    // Try localStorage
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        if (parsed?.school?._id) return parsed.school._id;
        if (parsed?.school) return parsed.school;
        if (parsed?.schoolId) return parsed.schoolId;
      }

      // Try token decode
      const token = localStorage.getItem('token');
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload?.school) return payload.school;
        if (payload?.schoolId) return payload.schoolId;
      }
    } catch (error) {
      console.error('Error getting schoolId:', error);
    }

    return null;
  };

  const schoolId = getSchoolId();

  // State
  const fallbackSession = (() => {
    const now = new Date();
    const year = now.getFullYear();
    return now.getMonth() >= 3 ? `${year}-${year + 1}` : `${year - 1}-${year}`;
  })();
  const defaultSessionName =
    allMasterSettings?.defaultSession?.name ||
    allMasterSettings?.defaultSession?.data?.session ||
    allMasterSettings?.dynamicOptions?.sessions?.[0] ||
    fallbackSession;

  const [filters, setFilters] = useState({
    session: defaultSessionName,
    classId: '',
    section: '',
    feeStatus: '',
    studentStatus: '',
    search: '',
    page: 1,
    limit: 20
  });

  // Filter options from backend (database-driven)
  const classOptions = dashboard?.filters?.classes || [];
  const sectionOptions = dashboard?.filters?.sections || [];
  const feeStatusOptions = dashboard?.filters?.feeStatuses || [];
  const studentStatusOptions = dashboard?.filters?.studentStatuses || [];

  const [selectedStudents, setSelectedStudents] = useState([]);
  const [openAssignDialog, setOpenAssignDialog] = useState(false);
  const [selectedFeeGroup, setSelectedFeeGroup] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Fetch data on mount
  useEffect(() => {
    if (!schoolId) {
      console.error('School ID not found! Cannot fetch dashboard data.');
      return;
    }

    dispatch(getFeeAssignmentDashboard({
      schoolId,
      session: filters.session
    }));

    dispatch(getFeeGroups(schoolId));
    dispatch(fetchAllMasterSettings());
    fetchStudents();
  }, [schoolId, dispatch, filters.session]);

  useEffect(() => {
    if (
      defaultSessionName &&
      (allMasterSettings?.defaultSession || allMasterSettings?.dynamicOptions?.sessions?.length) &&
      filters.session !== defaultSessionName
    ) {
      setFilters((prev) => ({ ...prev, session: defaultSessionName, page: 1 }));
    }
  }, [defaultSessionName, allMasterSettings]);

  // Fetch students when filters change
  useEffect(() => {
    if (schoolId) {
      fetchStudents();
    }
  }, [filters.page, filters.classId, filters.section, filters.feeStatus, filters.studentStatus]);

  const fetchStudents = () => {
    dispatch(getStudentsWithFeeStatus({
      schoolId,
      filters
    }));
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
      page: field !== 'page' ? 1 : value
    }));
  };

  const handleSearch = () => {
    const next = { ...filters, page: 1 };
    setFilters(next);
    dispatch(getStudentsWithFeeStatus({ schoolId, filters: next }));
  };

  const handleResetFilters = () => {
    const resetValues = {
      session: new Date().getFullYear().toString(),
      classId: '',
      section: '',
      feeStatus: '',
      studentStatus: '',
      search: '',
      page: 1,
      limit: 20
    };
    setFilters(resetValues);
    setSelectedStudents([]);
    if (schoolId) {
      dispatch(getStudentsWithFeeStatus({ schoolId, filters: resetValues }));
    }
  };

  const handleSelectStudent = (studentId) => {
    setSelectedStudents(prev => {
      if (prev.includes(studentId)) {
        return prev.filter(id => id !== studentId);
      }
      return [...prev, studentId];
    });
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      const notAssignedIds = students
        .filter(s => s.feeStatus === 'Not Assigned')
        .map(s => s._id);
      setSelectedStudents(notAssignedIds);
    } else {
      setSelectedStudents([]);
    }
  };

  const handleAssignFee = async () => {
    if (!selectedFeeGroup || selectedStudents.length === 0) {
      setSnackbar({
        open: true,
        message: 'Please select fee group and students',
        severity: 'warning'
      });
      return;
    }

    const assignmentData = {
      studentIds: selectedStudents,
      feeGroupId: selectedFeeGroup,
      session: filters.session,
      feeTypes: [], // Will be filled from fee group
      remarks: ''
    };

    const result = await dispatch(assignFeeToStudents({
      schoolId,
      assignmentData
    }));

    if (result.type.includes('fulfilled')) {
      setSnackbar({
        open: true,
        message: result.payload.message,
        severity: 'success'
      });
      setOpenAssignDialog(false);
      setSelectedStudents([]);
      setSelectedFeeGroup('');

      // Refresh data
      dispatch(getFeeAssignmentDashboard({
        schoolId,
        session: filters.session
      }));
      fetchStudents();
    }
  };

  const handleRefresh = () => {
    dispatch(getFeeAssignmentDashboard({
      schoolId,
      session: filters.session
    }));
    fetchStudents();
  };

  const handleExport = () => {
    // Export to Excel logic
    const csvContent = "data:text/csv;charset=utf-8,"
      + "S.No,Adm No,Name,Class,Section,Fee Status,Fee Group,Total Fee,Balance\n"
      + students.map((student, index) =>
          `${index + 1},${student.admissionNo},${student.name},${student.class},${student.section},${student.feeStatus},${student.feeGroup},${student.totalFee},${student.balance}`
        ).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `fee_assignment_${new Date().toISOString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const notAssignedCount = students.filter(s => s.feeStatus === 'Not Assigned').length;
  const activeFilterCount = ['classId', 'section', 'feeStatus', 'studentStatus', 'search'].filter((k) => filters[k]).length;

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 2.2 },
        minHeight: '100vh',
        fontSize: 12,
        background:
          'radial-gradient(800px 380px at 0% 0%, rgba(99,102,241,.12), transparent 60%), radial-gradient(700px 380px at 100% 0%, rgba(244,81,44,.10), transparent 60%), radial-gradient(700px 420px at 50% 100%, rgba(16,185,129,.09), transparent 60%), #f4f6fb',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 1.5,
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 1.8,
          p: 1.8,
          borderRadius: R,
          color: '#fff',
          background: 'linear-gradient(120deg,#6366f1 0%,#a855f7 45%,#ec4899 75%,#f97316 100%)',
          backgroundSize: '200% 200%',
          animation: `${fadeUp} .4s ${EASE} backwards, ${shift} 14s ease infinite`,
          ...NO_MOTION,
        }}
      >
        <Box sx={{ position: 'absolute', top: -34, right: 120, width: 90, height: 90, bgcolor: 'rgba(255,255,255,.12)', transform: 'rotate(30deg)', borderRadius: '4px' }} />
        <Box sx={{ position: 'absolute', bottom: -40, right: -14, width: 100, height: 100, bgcolor: 'rgba(255,255,255,.10)', transform: 'rotate(30deg)', borderRadius: '4px' }} />
        <Box sx={{ position: 'relative' }}>
          <Typography sx={{ fontWeight: 800, fontSize: { xs: 16, md: 18 }, letterSpacing: '-0.01em' }}>
            Fee assignment dashboard
          </Typography>
          <Typography sx={{ fontSize: 11.5, opacity: 0.92, mt: 0.2 }}>
            Dekhein kin students ko fee group mila hai aur kin ko abhi dena baaki hai
          </Typography>
          <Box sx={{ mt: 0.8, display: 'inline-flex', px: 1, py: 0.2, borderRadius: '2px', bgcolor: 'rgba(255,255,255,.22)', fontSize: 10.5, fontWeight: 700 }}>
            Session {dashboard?.session || filters.session}
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, position: 'relative' }}>
          <Button startIcon={<RefreshIcon sx={{ fontSize: '15px !important' }} />} onClick={handleRefresh} size="small" sx={glassBtn}>
            Refresh
          </Button>
          <Button startIcon={<ExportIcon sx={{ fontSize: '15px !important' }} />} onClick={handleExport} size="small" sx={glassBtn}>
            Export CSV
          </Button>
        </Box>
      </Box>

      {/* Stats Cards */}
      {loading ? (
        <LinearProgress
          sx={{
            mb: 1.8,
            height: 4,
            borderRadius: '2px',
            bgcolor: '#e2e8f0',
            '& .MuiLinearProgress-bar': {
              background: 'linear-gradient(90deg,#6366f1,#ec4899,#f97316)',
              borderRadius: '2px',
            },
          }}
        />
      ) : (
        <Grid container spacing={1.2} mb={1.8}>
          <Grid item xs={6} md={3}>
            <StatCard
              title="Total students"
              value={dashboard.totalStudents}
              subtitle={`${dashboard.totalStudents} students`}
              icon={<PeopleIcon />}
              g={GRADS[1]}
              delay={40}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <StatCard
              title="Fee assigned"
              value={dashboard.feeAssigned}
              subtitle={`${((dashboard.feeAssigned / dashboard.totalStudents) * 100 || 0).toFixed(1)}% of students`}
              icon={<CheckCircleIcon />}
              g={GRADS[0]}
              delay={80}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <StatCard
              title="Fee not assigned"
              value={dashboard.feeNotAssigned}
              subtitle={`${dashboard.feeNotAssigned} students pending`}
              icon={<CancelIcon />}
              g={GRADS[3]}
              delay={120}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <StatCard
              title="Grades covered"
              value={dashboard.gradesCovered}
              suffix={` / ${dashboard.totalGrades}`}
              subtitle="grades fully assigned"
              icon={<ClassIcon />}
              g={GRADS[4]}
              delay={160}
            />
          </Grid>
        </Grid>
      )}

      {/* Grade-wise Breakdown */}
      <Box sx={{ ...panelSx('#6366f1'), ...enter(200), mb: 1.8 }}>
        <SectionTitle color="#6366f1">Grade-wise breakdown</SectionTitle>
        <TableContainer sx={{ maxHeight: 320 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow sx={headSx}>
                <TableCell>Grade / class</TableCell>
                <TableCell align="right">Total</TableCell>
                <TableCell align="right">Assigned</TableCell>
                <TableCell align="right">Not assigned</TableCell>
                <TableCell align="right" sx={{ minWidth: 180 }}>Coverage</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {dashboard.gradeWiseBreakdown.map((grade, index) => {
                const g = GRADS[index % GRADS.length];
                const done = grade.coverage === 100;
                return (
                  <TableRow
                    key={index}
                    hover
                    sx={{
                      ...enterRow(index * 30),
                      transition: 'background .2s ease',
                      '& td': { fontSize: 12, borderBottom: `1px solid ${LINE}`, py: 0.7 },
                      '&:hover': { bgcolor: tint(g[1], 0.06) },
                    }}
                  >
                    <TableCell sx={{ borderLeft: `3px solid ${g[1]}` }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Initial text={grade.className} g={g} />
                        <Typography sx={{ fontSize: 12, fontWeight: 700 }}>{grade.className}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right"><Pill label={grade.total} color="#3b82f6" /></TableCell>
                    <TableCell align="right"><Pill label={grade.assigned} color="#10b981" /></TableCell>
                    <TableCell align="right">
                      <Pill label={grade.notAssigned} color={grade.notAssigned > 0 ? '#ef4444' : '#94a3b8'} />
                    </TableCell>
                    <TableCell align="right">
                      <Box display="flex" alignItems="center" gap={1}>
                        <LinearProgress
                          variant="determinate"
                          value={grade.coverage || 0}
                          sx={{
                            flex: 1,
                            height: 6,
                            borderRadius: '2px',
                            bgcolor: '#e8ecf4',
                            '& .MuiLinearProgress-bar': {
                              borderRadius: '2px',
                              transition: `transform 1s ${EASE}`,
                              background: done
                                ? 'linear-gradient(90deg,#34d399,#059669)'
                                : 'linear-gradient(90deg,#fbbf24,#f97316,#ec4899)',
                            },
                          }}
                        />
                        <Typography sx={{ fontSize: 11, minWidth: 36, textAlign: 'right', fontWeight: 800, color: done ? '#059669' : '#f97316' }}>
                          {(grade.coverage || 0).toFixed(0)}%
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {/* Students List */}
      <Box sx={{ ...panelSx('#ec4899'), ...enter(260) }}>
        <Box display="flex" flexWrap="wrap" gap={1} justifyContent="space-between" alignItems="center" mb={1.4}>
          <SectionTitle color="#ec4899">Student list</SectionTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.4 }}>
            {selectedStudents.length > 0 && (
              <Button
                size="small"
                onClick={() => setSelectedStudents([])}
                sx={{ fontSize: 11, textTransform: 'none', fontWeight: 600, color: MUTED, borderRadius: R }}
              >
                Clear selection
              </Button>
            )}
            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon sx={{ fontSize: '15px !important' }} />}
              disabled={selectedStudents.length === 0}
              onClick={() => setOpenAssignDialog(true)}
              sx={gradBtn}
            >
              Assign fee ({selectedStudents.length})
            </Button>
          </Box>
        </Box>

        {/* Filters */}
        <Box sx={{ p: 1.2, mb: 1.4, bgcolor: '#f8fafd', border: `1px solid ${LINE}`, borderRadius: R }}>
          <Grid container spacing={1.2}>
            <Grid item xs={6} md={2}>
              <TextField
                select
                fullWidth
                label="Class"
                value={filters.classId}
                onChange={(e) => handleFilterChange('classId', e.target.value)}
                size="small"
                sx={fieldSx}
                helperText={`${classOptions.length} classes available`}
              >
                <MenuItem value="" sx={{ fontSize: 12 }}>All classes</MenuItem>
                {classOptions.length === 0 && (
                  <MenuItem disabled sx={{ fontSize: 12, color: '#ef4444' }}>
                    No classes found
                  </MenuItem>
                )}
                {classOptions.map((cls, idx) => (
                  <MenuItem key={cls._id || cls.value || `cls-${idx}`} value={cls._id || cls.value} sx={{ fontSize: 12 }}>
                    {cls.name || cls.label || cls.class_text || 'Class'}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} md={2}>
              <TextField
                select
                fullWidth
                label="Section"
                value={filters.section}
                onChange={(e) => handleFilterChange('section', e.target.value)}
                size="small"
                sx={fieldSx}
              >
                <MenuItem value="" sx={{ fontSize: 12 }}>All sections</MenuItem>
                {sectionOptions.map((section, idx) => (
                  <MenuItem
                    key={section.value || section || `section-${idx}`}
                    value={section.value || section}
                    sx={{ fontSize: 12 }}
                  >
                    {section.label || section}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} md={2}>
              <TextField
                select
                fullWidth
                label="Fee status"
                value={filters.feeStatus}
                onChange={(e) => handleFilterChange('feeStatus', e.target.value)}
                size="small"
                sx={fieldSx}
              >
                <MenuItem value="" sx={{ fontSize: 12 }}>All students</MenuItem>
                {feeStatusOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value} sx={{ fontSize: 12, color: option.value === 'Assigned' ? '#059669' : '#dc2626' }}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} md={2}>
              <TextField
                select
                fullWidth
                label="Student status"
                value={filters.studentStatus}
                onChange={(e) => handleFilterChange('studentStatus', e.target.value)}
                size="small"
                sx={fieldSx}
              >
                <MenuItem value="" sx={{ fontSize: 12 }}>All status</MenuItem>
                {studentStatusOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value} sx={{ fontSize: 12 }}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Name ya admission no. search karein"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                size="small"
                sx={fieldSx}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 17, color: '#6366f1' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <Button onClick={handleSearch} size="small" sx={{ fontSize: 11, textTransform: 'none', fontWeight: 700, color: '#6366f1', borderRadius: R, minWidth: 0 }}>
                        Search
                      </Button>
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
          </Grid>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
            <Button
              size="small"
              startIcon={<FilterListIcon sx={{ fontSize: '15px !important' }} />}
              onClick={handleResetFilters}
              sx={{
                fontSize: 11,
                fontWeight: 700,
                textTransform: 'none',
                borderRadius: R,
                color: '#ec4899',
                bgcolor: tint('#ec4899', 0.1),
                '&:hover': { bgcolor: tint('#ec4899', 0.2) },
              }}
            >
              Reset filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </Button>
          </Box>
        </Box>

        {/* Table */}
        {studentsLoading ? (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress size={26} sx={{ color: '#a855f7' }} />
          </Box>
        ) : (
          <>
            <TableContainer sx={{ maxHeight: 560, borderRadius: R, border: `1px solid ${LINE}` }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow sx={headSx}>
                    <TableCell padding="checkbox">
                      <Checkbox
                        size="small"
                        sx={{ color: '#a5b4fc', borderRadius: R, '&.Mui-checked, &.MuiCheckbox-indeterminate': { color: '#6366f1' } }}
                        indeterminate={selectedStudents.length > 0 && selectedStudents.length < notAssignedCount}
                        checked={notAssignedCount > 0 && selectedStudents.length === notAssignedCount}
                        onChange={handleSelectAll}
                      />
                    </TableCell>
                    <TableCell>S.No</TableCell>
                    <TableCell>Adm no</TableCell>
                    <TableCell>Username</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Class</TableCell>
                    <TableCell>Section</TableCell>
                    <TableCell>Father name</TableCell>
                    <TableCell>Contact</TableCell>
                    <TableCell>Fee status</TableCell>
                    <TableCell>Fee groups</TableCell>
                    <TableCell align="right">Total fee</TableCell>
                    <TableCell align="right">Paid</TableCell>
                    <TableCell align="right">Balance</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {students.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={14} align="center" sx={{ py: 5, color: '#94a3b8', fontSize: 12 }}>
                        {filters.search ? 'Search se koi student match nahi hua' : 'Koi student data nahi mila'}
                      </TableCell>
                    </TableRow>
                  ) : students.map((student, index) => {
                    const g = GRADS[(index + 1) % GRADS.length];
                    const isSel = selectedStudents.includes(student._id);
                    return (
                      <TableRow
                        key={student._id}
                        hover
                        selected={isSel}
                        sx={{
                          ...enterRow(Math.min(index, 12) * 25),
                          transition: 'background .2s ease',
                          '& td': { fontSize: 12, borderBottom: `1px solid ${LINE}`, whiteSpace: 'nowrap', py: 0.6 },
                          '&:hover': { bgcolor: '#f5f7ff' },
                          '&.Mui-selected, &.Mui-selected:hover': { bgcolor: '#eef2ff' },
                        }}
                      >
                        <TableCell padding="checkbox" sx={{ borderLeft: `3px solid ${isSel ? '#6366f1' : 'transparent'}` }}>
                          <Checkbox
                            size="small"
                            sx={{ color: '#a5b4fc', '&.Mui-checked': { color: '#6366f1' } }}
                            checked={isSel}
                            onChange={() => handleSelectStudent(student._id)}
                            disabled={student.feeStatus === 'Assigned'}
                          />
                        </TableCell>
                        <TableCell sx={{ color: '#94a3b8' }}>{(pagination.currentPage - 1) * pagination.recordsPerPage + index + 1}</TableCell>
                        <TableCell>{student.admissionNo}</TableCell>
                        <TableCell sx={{ color: MUTED }}>{student.username || '-'}</TableCell>
                        <TableCell>
                          <Box
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (student._id) navigate(`/school/students/admission/view/${student._id}`);
                            }}
                            onKeyDown={(e) => {
                              if ((e.key === 'Enter' || e.key === ' ') && student._id) {
                                e.preventDefault();
                                navigate(`/school/students/admission/view/${student._id}`);
                              }
                            }}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                              cursor: 'pointer',
                              width: 'fit-content',
                              outline: 'none',
                              '&:hover, &:focus-visible': { '& .student-name': { color: '#4f46e5', textDecoration: 'underline' } },
                            }}
                          >
                            <Initial text={student.name} g={g} size={24} />
                            <Typography
                              className="student-name"
                              sx={{ fontSize: 12, fontWeight: 700, color: TEXT, transition: 'color .2s ease' }}
                            >
                              {student.name}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell><Pill label={student.class} color={pick(student.class, ACCENTS)} /></TableCell>
                        <TableCell>
                          {student.section ? <Pill label={student.section} color={pick(student.section, ACCENTS)} /> : '-'}
                        </TableCell>
                        <TableCell>{student.fatherName || '-'}</TableCell>
                        <TableCell>{student.contact || '-'}</TableCell>
                        <TableCell>
                          <StatusChip assigned={student.feeStatus === 'Assigned'} label={student.feeStatus} />
                        </TableCell>
                        <TableCell sx={{ color: '#7c3aed', fontWeight: 600 }}>{student.feeGroup}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, color: TEXT }}>₹{student.totalFee}</TableCell>
                        <TableCell align="right" sx={{ color: '#059669', fontWeight: 700 }}>₹{student.paidAmount}</TableCell>
                        <TableCell align="right" sx={{ color: student.balance > 0 ? '#dc2626' : MUTED, fontWeight: 700 }}>₹{student.balance}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Pagination */}
            <Box display="flex" flexWrap="wrap" gap={1} justifyContent="space-between" alignItems="center" mt={1.4}>
              <Typography sx={{ fontSize: 11, color: MUTED }}>
                Total {pagination.totalRecords} students | {selectedStudents.length} selected | page {pagination.currentPage} / {pagination.totalPages}
              </Typography>
              <Pagination
                count={pagination.totalPages}
                page={pagination.currentPage}
                onChange={(e, page) => handleFilterChange('page', page)}
                size="small"
                shape="rounded"
                sx={{
                  '& .MuiPaginationItem-root': { fontSize: 11.5, borderRadius: R, transition: `all .2s ${EASE}` },
                  '& .MuiPaginationItem-root.Mui-selected': {
                    color: '#fff',
                    background: 'linear-gradient(135deg,#6366f1,#a855f7)',
                  },
                }}
              />
            </Box>
          </>
        )}
      </Box>

      {/* Assign Fee Dialog */}
      <Dialog
        open={openAssignDialog}
        onClose={() => setOpenAssignDialog(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: '4px', overflow: 'hidden', animation: `${popIn} .25s ${EASE}`, ...NO_MOTION } }}
      >
        <DialogTitle
          sx={{
            fontSize: 13.5,
            fontWeight: 700,
            py: 1.2,
            color: '#fff',
            background: 'linear-gradient(120deg,#6366f1,#a855f7,#ec4899)',
          }}
        >
          Assign fee group
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Box sx={{ mt: 2, mb: 1.5, display: 'inline-flex', px: 1, py: 0.3, borderRadius: '2px', bgcolor: tint('#6366f1', 0.1), color: '#4f46e5', fontSize: 11.5, fontWeight: 700 }}>
            {selectedStudents.length} student(s) ko fee assign hogi
          </Box>
          <FormControl fullWidth sx={{ mt: 1, ...fieldSx }} size="small">
            <InputLabel>Select fee group</InputLabel>
            <Select
              value={selectedFeeGroup}
              onChange={(e) => setSelectedFeeGroup(e.target.value)}
              label="Select fee group"
              sx={{ fontSize: 12.5 }}
            >
              {feeGroups.map((group) => (
                <MenuItem key={group._id} value={group._id} sx={{ fontSize: 12.5 }}>
                  {group.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 1.5 }}>
          <Button onClick={() => setOpenAssignDialog(false)} sx={{ fontSize: 12, textTransform: 'none', color: MUTED, borderRadius: R }}>
            Cancel
          </Button>
          <Button
            onClick={handleAssignFee}
            variant="contained"
            disabled={!selectedFeeGroup || assignmentLoading}
            sx={gradBtn}
          >
            {assignmentLoading ? <CircularProgress size={18} sx={{ color: '#fff' }} /> : 'Assign fee'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          variant="filled"
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ fontSize: 12, borderRadius: R, py: 0 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default FeeAssignmentDashboard;