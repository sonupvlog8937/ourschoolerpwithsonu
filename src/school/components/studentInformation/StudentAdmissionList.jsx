import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  Button,
  IconButton,
  Typography,
  Chip,
  Avatar,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Grid,
  Tooltip,
  CircularProgress,
  Collapse,
} from '@mui/material';
import { keyframes } from '@mui/system';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  School as SchoolIcon,
  Person as PersonIcon,
  Group as GroupIcon,
  PersonSearch as EmptyIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  fetchStudents,
  fetchDropdownOptions,
  fetchStudentStats,
  deleteStudent,
  setFilters,
  clearMessages,
  clearLoginCredentials,
} from '../../../state/studentAdmissionSlice';
import CustomizedSnackbars from '../../../basic utility components/CustomizedSnackbars';
import StudentAdmissionDialog from './StudentAdmissionDialog';
import LoginDetailsDialog from './LoginDetailsDialog';
import PropTypes from 'prop-types';

/* ───────────── Design tokens ───────────── */
const RADIUS = '4px'; // sirf halka corner, sab boxes me same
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

const AVATAR_COLORS = [C.violet, C.blue, C.pink, C.teal, C.orange, '#5e35b1', '#00838f'];
const SECTION_COLORS = {
  A: { bg: '#ede7f6', fg: '#5e35b1' },
  B: { bg: '#e3f2fd', fg: '#1565c0' },
  C: { bg: '#e0f2f1', fg: '#00796b' },
  D: { bg: '#fff3e0', fg: '#e65100' },
  E: { bg: '#fce4ec', fg: '#c2185b' },
};

const avatarColor = (name = '') =>
  AVATAR_COLORS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % AVATAR_COLORS.length];

const genderStyle = (gender) => {
  if (gender === 'Male') return { bg: '#e3f2fd', fg: C.blue, accent: C.blue };
  if (gender === 'Female') return { bg: '#fce4ec', fg: C.pink, accent: C.pink };
  return { bg: '#f3e5f5', fg: C.violet, accent: C.violet };
};

const statusStyle = (status) => {
  const s = status || 'Active';
  if (s === 'Active') return { bg: '#e8f5e9', fg: C.green };
  return { bg: '#ffebee', fg: C.red };
};

/* ───────────── Animations ───────────── */
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const popIn = keyframes`
  from { opacity: 0; transform: translateY(12px) scale(0.97); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
`;

/* ───────────── Shared sx ───────────── */
const headCell = {
  fontWeight: 600,
  color: C.violetDark,
  fontSize: FS.xs,
  letterSpacing: '0.02em',
  whiteSpace: 'nowrap',
  py: 1,
  borderBottom: `2px solid ${C.violet}22`,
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
const filterSelectSx = {
  fontSize: FS.sm,
  borderRadius: RADIUS,
  transition: 'box-shadow .2s ease',
  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: C.blue },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: C.violet },
  '&.Mui-focused': { boxShadow: `0 0 0 3px ${C.violet}1f` },
};

const STAT_CARDS = [
  { key: 'totalStudents', label: 'Total Students', icon: GroupIcon, grad: `linear-gradient(135deg, ${C.violet}, #ab47bc)` },
  { key: 'maleStudents', label: 'Male Students', icon: PersonIcon, grad: `linear-gradient(135deg, ${C.blue}, #29b6f6)` },
  { key: 'femaleStudents', label: 'Female Students', icon: PersonIcon, grad: `linear-gradient(135deg, ${C.pink}, #ff6090)` },
  { key: 'newAdmissions', label: 'New Admissions', icon: SchoolIcon, grad: `linear-gradient(135deg, ${C.orange}, #ffb300)` },
];

const StudentAdmissionList = ({ pageTitle = 'Student Admission', onAddClick, onEditClick }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    students,
    stats,
    pagination,
    filters,
    dropdownOptions,
    loading,
    error,
    successMsg,
    loginCredentials,
  } = useSelector((state) => state.studentAdmission);

  const [showFilters, setShowFilters] = useState(false);
  const [searchInput, setSearchInput] = useState(filters.search);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [dialogMode, setDialogMode] = useState('add');
  const [loginDialogOpen, setLoginDialogOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchDropdownOptions());
    dispatch(fetchStudentStats());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchStudents(filters));
  }, [dispatch, filters]);

  // Handle edit from detail view
  useEffect(() => {
    if (location.state?.editStudentId) {
      const student = students.find((s) => s._id === location.state.editStudentId);
      if (student) {
        handleEditStudent(student);
      }
      // Clear the state
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state]);

  useEffect(() => {
    if (error) {
      setSnackbar({ open: true, message: error, severity: 'error' });
      dispatch(clearMessages());
    }
    if (successMsg) {
      setSnackbar({ open: true, message: successMsg, severity: 'success' });
      dispatch(clearMessages());
      dispatch(fetchStudents(filters));
      dispatch(fetchStudentStats());
      setDialogOpen(false); // Close dialog on success

      // Show login credentials dialog if available
      if (loginCredentials) {
        setLoginDialogOpen(true);
      }
    }
  }, [error, successMsg, loginCredentials, dispatch, filters]);

  const handleSearchChange = (e) => {
    setSearchInput(e.target.value);
  };

  const handleSearchSubmit = () => {
    dispatch(setFilters({ search: searchInput }));
  };

  const handleFilterChange = (field, value) => {
    dispatch(setFilters({ [field]: value }));
  };

  const handlePageChange = (event, newPage) => {
    dispatch(setFilters({ page: newPage + 1 }));
  };

  const handleRowsPerPageChange = (event) => {
    dispatch(setFilters({ limit: parseInt(event.target.value, 10), page: 1 }));
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      dispatch(deleteStudent(id));
    }
  };

  const handleAddStudent = () => {
    if (onAddClick) { onAddClick(); return; }
    setSelectedStudent(null);
    setDialogMode('add');
    setDialogOpen(true);
  };

  const handleEditStudent = (student) => {
    if (onEditClick) { onEditClick(student); return; }
    setSelectedStudent(student);
    setDialogMode('edit');
    setDialogOpen(true);
  };

  const handleViewStudent = (student) => {
    navigate(`/school/students/admission/view/${student._id}`);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedStudent(null);
  };

  const handleRefresh = () => {
    dispatch(fetchStudents(filters));
    dispatch(fetchStudentStats());
  };

  const clearFilters = () => {
    setSearchInput('');
    dispatch(
      setFilters({
        search: '',
        class: '',
        section: '',
        category: '',
        gender: '',
        admissionYear: '',
        page: 1,
      })
    );
  };

  return (
    <Box
      sx={{
        p: { xs: 1.5, sm: 2.5 },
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
          flexWrap: 'wrap',
          gap: 1.5,
          justifyContent: 'space-between',
          alignItems: 'center',
          animation: `${fadeUp} .4s ease both`,
        }}
      >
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
            {pageTitle}
          </Typography>
        </Box>
        <Button
          variant="contained"
          disableElevation
          startIcon={<AddIcon sx={{ fontSize: '1rem !important' }} />}
          onClick={handleAddStudent}
          sx={{
            background: `linear-gradient(135deg, ${C.violet}, ${C.pink})`,
            textTransform: 'none',
            fontSize: FS.sm,
            fontWeight: 600,
            px: 2,
            py: 0.7,
            borderRadius: RADIUS,
            boxShadow: `0 3px 8px ${C.violet}40`,
            transition: 'transform .2s ease, box-shadow .2s ease, filter .2s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: `0 6px 14px ${C.violet}55`,
              filter: 'brightness(1.08)',
            },
            '&:active': { transform: 'translateY(0)' },
          }}
        >
          Add New Student
        </Button>
      </Box>

      {/* Stats Cards */}
      {stats && (
        <Grid container spacing={1.5} sx={{ mb: 2 }}>
          {STAT_CARDS.map(({ key, label, icon: Icon, grad }, i) => (
            <Grid item xs={6} md={3} key={key}>
              <Box
                sx={{
                  background: grad,
                  color: '#fff',
                  p: 1.75,
                  borderRadius: RADIUS,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  boxShadow: '0 3px 10px rgba(0,0,0,0.12)',
                  animation: `${popIn} .5s cubic-bezier(.2,.8,.2,1) both`,
                  animationDelay: `${i * 90}ms`,
                  transition: 'transform .25s ease, box-shadow .25s ease',
                  '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 10px 20px rgba(0,0,0,0.18)' },
                  '&:hover .stat-icon': { transform: 'scale(1.12) rotate(-6deg)' },
                }}
              >
                <Box>
                  <Typography sx={{ fontWeight: 700, fontSize: '1.4rem', lineHeight: 1.1 }}>
                    {stats[key] || 0}
                  </Typography>
                  <Typography sx={{ fontSize: FS.xs, opacity: 0.92, mt: 0.4 }}>{label}</Typography>
                </Box>
                <Box
                  className="stat-icon"
                  sx={{
                    width: 38,
                    height: 38,
                    display: 'grid',
                    placeItems: 'center',
                    borderRadius: RADIUS,
                    backgroundColor: 'rgba(255,255,255,0.22)',
                    transition: 'transform .3s ease',
                  }}
                >
                  <Icon sx={{ fontSize: 22 }} />
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Search and Filters */}
      <Paper
        elevation={0}
        sx={{
          p: 1.5,
          mb: 1.5,
          borderRadius: RADIUS,
          border: '1px solid #e9def2',
          borderTop: '3px solid',
          borderImage: `${RAINBOW} 1`,
          boxShadow: '0 2px 10px rgba(106,27,154,0.07)',
          animation: `${fadeUp} .45s ease .15s both`,
        }}
      >
        <Grid container spacing={1.5} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by name, admission no, roll number..."
              value={searchInput}
              onChange={handleSearchChange}
              onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: C.violet, fontSize: 18 }} />
                  </InputAdornment>
                ),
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
          </Grid>
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                disableElevation
                onClick={handleSearchSubmit}
                startIcon={<SearchIcon sx={{ fontSize: '1rem !important' }} />}
                sx={{
                  background: `linear-gradient(135deg, ${C.blue}, #29b6f6)`,
                  textTransform: 'none',
                  fontSize: FS.sm,
                  borderRadius: RADIUS,
                  transition: 'transform .2s ease, box-shadow .2s ease',
                  '&:hover': { transform: 'translateY(-1px)', boxShadow: `0 4px 10px ${C.blue}55` },
                }}
              >
                Search
              </Button>
              <Button
                variant="outlined"
                startIcon={<FilterIcon sx={{ fontSize: '1rem !important' }} />}
                onClick={() => setShowFilters(!showFilters)}
                sx={{
                  borderColor: showFilters ? C.orange : C.violet,
                  color: showFilters ? C.orange : C.violet,
                  backgroundColor: showFilters ? '#fff3e0' : 'transparent',
                  textTransform: 'none',
                  fontSize: FS.sm,
                  borderRadius: RADIUS,
                  transition: 'all .25s ease',
                  '&:hover': { borderColor: C.orange, color: C.orange, backgroundColor: '#fff3e0' },
                }}
              >
                Filters
              </Button>
              <Tooltip title="Refresh">
                <IconButton
                  size="small"
                  onClick={handleRefresh}
                  sx={{
                    color: C.teal,
                    borderRadius: RADIUS,
                    transition: 'background-color .2s ease',
                    '&:hover': { backgroundColor: '#e0f2f1' },
                    '&:hover svg': { transform: 'rotate(180deg)' },
                    '& svg': { transition: 'transform .5s ease' },
                  }}
                >
                  <RefreshIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </Grid>
        </Grid>

        {/* Advanced Filters */}
        <Collapse in={showFilters} timeout={300} unmountOnExit>
          <Grid container spacing={1.5} sx={{ mt: 0.25 }}>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ fontSize: FS.sm }}>Class</InputLabel>
                <Select
                  value={filters.class}
                  label="Class"
                  onChange={(e) => handleFilterChange('class', e.target.value)}
                  sx={filterSelectSx}
                >
                  <MenuItem value="" sx={{ fontSize: FS.sm }}>All</MenuItem>
                  {dropdownOptions.classes?.map((cls) => (
                    <MenuItem key={cls._id} value={cls._id} sx={{ fontSize: FS.sm }}>
                      {cls.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ fontSize: FS.sm }}>Section</InputLabel>
                <Select
                  value={filters.section}
                  label="Section"
                  onChange={(e) => handleFilterChange('section', e.target.value)}
                  sx={filterSelectSx}
                >
                  <MenuItem value="" sx={{ fontSize: FS.sm }}>All</MenuItem>
                  {['A', 'B', 'C', 'D', 'E'].map((s) => (
                    <MenuItem key={s} value={s} sx={{ fontSize: FS.sm }}>
                      Section {s}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ fontSize: FS.sm }}>Gender</InputLabel>
                <Select
                  value={filters.gender}
                  label="Gender"
                  onChange={(e) => handleFilterChange('gender', e.target.value)}
                  sx={filterSelectSx}
                >
                  <MenuItem value="" sx={{ fontSize: FS.sm }}>All</MenuItem>
                  <MenuItem value="Male" sx={{ fontSize: FS.sm }}>Male</MenuItem>
                  <MenuItem value="Female" sx={{ fontSize: FS.sm }}>Female</MenuItem>
                  <MenuItem value="Other" sx={{ fontSize: FS.sm }}>Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ fontSize: FS.sm }}>Category</InputLabel>
                <Select
                  value={filters.category}
                  label="Category"
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                  sx={filterSelectSx}
                >
                  <MenuItem value="" sx={{ fontSize: FS.sm }}>All</MenuItem>
                  {dropdownOptions.categories?.map((cat) => (
                    <MenuItem key={cat} value={cat} sx={{ fontSize: FS.sm }}>
                      {cat}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Button
                variant="text"
                size="small"
                onClick={clearFilters}
                sx={{
                  color: C.pink,
                  textTransform: 'none',
                  fontSize: FS.sm,
                  borderRadius: RADIUS,
                  '&:hover': { backgroundColor: '#fce4ec' },
                }}
              >
                Clear All Filters
              </Button>
            </Grid>
          </Grid>
        </Collapse>
      </Paper>

      {/* Table */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: RADIUS,
          overflow: 'hidden',
          border: '1px solid #e9def2',
          borderTop: '3px solid',
          borderImage: `${RAINBOW} 1`,
          boxShadow: '0 2px 12px rgba(106,27,154,0.08)',
          animation: `${fadeUp} .5s ease .25s both`,
        }}
      >
        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table size="small" sx={{ minWidth: 900 }}>
            <TableHead
              sx={{ background: 'linear-gradient(90deg, #f3e5f5 0%, #e3f2fd 50%, #fce4ec 100%)' }}
            >
              <TableRow>
                <TableCell sx={headCell}>Photo</TableCell>
                <TableCell sx={headCell}>Admission No</TableCell>
                <TableCell sx={headCell}>Roll Number</TableCell>
                <TableCell sx={headCell}>Student Name</TableCell>
                <TableCell sx={headCell}>Class</TableCell>
                <TableCell sx={headCell}>Section</TableCell>
                <TableCell sx={headCell}>Gender</TableCell>
                <TableCell sx={headCell}>Mobile</TableCell>
                <TableCell sx={headCell}>State</TableCell>
                <TableCell sx={headCell}>Status</TableCell>
                <TableCell sx={headCell} align="center">
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={11} align="center" sx={{ py: 5, border: 0 }}>
                    <CircularProgress size={28} thickness={4} sx={{ color: C.violet }} />
                    <Typography sx={{ fontSize: FS.sm, color: 'text.secondary', mt: 1 }}>
                      Loading students...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : students.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} align="center" sx={{ py: 5, border: 0 }}>
                    <EmptyIcon sx={{ fontSize: 40, color: '#ce93d8', animation: `${popIn} .5s ease both` }} />
                    <Typography sx={{ fontSize: FS.md, color: 'text.secondary' }}>
                      No students found
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                students.map((student, index) => {
                  const g = genderStyle(student.gender);
                  const st = statusStyle(student.status);
                  const sectionName = student.section?.name || student.section;
                  const sc = SECTION_COLORS[sectionName] || { bg: '#f3e5f5', fg: C.violet };

                  return (
                    <TableRow
                      key={student._id}
                      hover
                      sx={{
                        animation: `${fadeUp} .35s ease both`,
                        animationDelay: `${Math.min(index, 12) * 30}ms`,
                        transition: 'background-color .2s ease',
                        '& td:first-of-type': {
                          borderLeft: '3px solid transparent',
                          transition: 'border-color .2s ease',
                        },
                        '&:hover': { backgroundColor: `${g.accent}0d !important` },
                        '&:hover td:first-of-type': { borderLeftColor: g.accent },
                        '&:hover .row-avatar': { transform: 'scale(1.1)' },
                      }}
                    >
                      <TableCell sx={bodyCell}>
                        <Avatar
                          className="row-avatar"
                          src={student.photo}
                          alt={student.firstName}
                          variant="rounded"
                          sx={{
                            bgcolor: avatarColor(student.firstName),
                            width: 28,
                            height: 28,
                            fontSize: FS.sm,
                            fontWeight: 600,
                            borderRadius: '3px',
                            transition: 'transform .25s ease',
                          }}
                        >
                          {student.firstName?.charAt(0)}
                        </Avatar>
                      </TableCell>
                      <TableCell sx={{ ...bodyCell, fontWeight: 600, color: C.violetDark }}>
                        {student.admissionNo}
                      </TableCell>
                      <TableCell sx={bodyCell}>{student.rollNumber || '-'}</TableCell>
                      <TableCell sx={{ ...bodyCell, fontWeight: 500 }}>
                        {student.firstName} {student.lastName}
                      </TableCell>
                      <TableCell sx={bodyCell}>
                        {student.class?.class_text ? (
                          <Chip label={student.class.class_text} size="small" sx={chipSx('#e0f2f1', '#00796b')} />
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell sx={bodyCell}>
                        {sectionName ? (
                          <Chip label={sectionName} size="small" sx={chipSx(sc.bg, sc.fg)} />
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell sx={bodyCell}>
                        <Chip label={student.gender || '-'} size="small" sx={chipSx(g.bg, g.fg)} />
                      </TableCell>
                      <TableCell sx={bodyCell}>{student.mobileNumber || '-'}</TableCell>
                      <TableCell sx={bodyCell}>
                        <Chip label={student.state || '-'} size="small" sx={chipSx('#fff3e0', '#e65100')} />
                      </TableCell>
                      <TableCell sx={bodyCell}>
                        <Chip label={student.status || 'Active'} size="small" sx={chipSx(st.bg, st.fg)} />
                      </TableCell>
                      <TableCell align="center" sx={{ ...bodyCell, whiteSpace: 'nowrap' }}>
                        <Tooltip title="View">
                          <IconButton
                            size="small"
                            onClick={() => handleViewStudent(student)}
                            sx={{
                              color: C.blue,
                              borderRadius: RADIUS,
                              transition: 'all .2s ease',
                              '&:hover': { backgroundColor: '#e3f2fd', transform: 'translateY(-2px)' },
                            }}
                          >
                            <ViewIcon sx={{ fontSize: 17 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit">
                          <IconButton
                            size="small"
                            onClick={() => handleEditStudent(student)}
                            sx={{
                              color: C.orange,
                              borderRadius: RADIUS,
                              transition: 'all .2s ease',
                              '&:hover': { backgroundColor: '#fff3e0', transform: 'translateY(-2px)' },
                            }}
                          >
                            <EditIcon sx={{ fontSize: 17 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton
                            size="small"
                            onClick={() => handleDelete(student._id)}
                            sx={{
                              color: C.red,
                              borderRadius: RADIUS,
                              transition: 'all .2s ease',
                              '&:hover': { backgroundColor: '#ffebee', transform: 'translateY(-2px)' },
                            }}
                          >
                            <DeleteIcon sx={{ fontSize: 17 }} />
                          </IconButton>
                        </Tooltip>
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
          count={pagination.total}
          page={pagination.page - 1}
          onPageChange={handlePageChange}
          rowsPerPage={pagination.limit}
          onRowsPerPageChange={handleRowsPerPageChange}
          rowsPerPageOptions={[5, 10, 25, 50, 100]}
          sx={{
            borderTop: '1px solid #efe6f5',
            background: 'linear-gradient(90deg, #fbf8fd, #f5f9ff)',
            '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
              color: C.violet,
              fontSize: FS.xs,
            },
            '& .MuiTablePagination-select': { fontSize: FS.xs },
            '& .MuiIconButton-root': { transition: 'background-color .2s ease' },
            '& .MuiIconButton-root:hover': { backgroundColor: '#ede7f6' },
          }}
        />
      </Paper>

      {snackbar.open && (
        <CustomizedSnackbars
          type={snackbar.severity}
          message={snackbar.message}
          reset={() => setSnackbar({ ...snackbar, open: false })}
        />
      )}

      <StudentAdmissionDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        student={selectedStudent}
        mode={dialogMode}
      />

      <LoginDetailsDialog
        open={loginDialogOpen}
        onClose={() => {
          setLoginDialogOpen(false);
          dispatch(clearLoginCredentials());
        }}
        studentName={loginCredentials?.studentName || ''}
        loginCredentials={loginCredentials}
      />
    </Box>
  );
};

export default StudentAdmissionList;

StudentAdmissionList.propTypes = {
  pageTitle: PropTypes.string,
  onAddClick: PropTypes.func,
  onEditClick: PropTypes.func,
};