import * as React from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSchoolData } from '../state/schoolSlice';
import { fetchAllMasterSettings } from '../state/masterConfigurationSlice';
import { fetchMyPermissions } from '../state/rbacSlice';
import { filterNavItemsByPermissions } from '../utils/rbacUtils';
import { styled, useTheme, alpha, keyframes } from '@mui/material/styles';
import Box from '@mui/material/Box';
import MuiDrawer from '@mui/material/Drawer';
import MuiAppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import List from '@mui/material/List';
import CssBaseline from '@mui/material/CssBaseline';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Avatar from '@mui/material/Avatar';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';
import LinearProgress from '@mui/material/LinearProgress';

import { Outlet, useLocation, useNavigate, Link as RouterLink } from 'react-router-dom';
import Breadcrumb from '../components/Breadcrumb/Breadcrumb';

import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ExpandMore from '@mui/icons-material/ExpandMore';
import CloseIcon from '@mui/icons-material/Close';
import DashboardIcon from '@mui/icons-material/Dashboard';
import GradingIcon from '@mui/icons-material/Grading';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import SearchIcon from '@mui/icons-material/Search';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import PaymentIcon from '@mui/icons-material/Payment';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import ComputerIcon from '@mui/icons-material/Computer';
import SchoolIcon from '@mui/icons-material/School';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import CampaignIcon from '@mui/icons-material/Campaign';
import DownloadIcon from '@mui/icons-material/Download';
import AssignmentIcon from '@mui/icons-material/Assignment';
import LocalLibraryIcon from '@mui/icons-material/LocalLibrary';
import InventoryIcon from '@mui/icons-material/Inventory';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import HotelIcon from '@mui/icons-material/Hotel';
import WebIcon from '@mui/icons-material/Web';
import GroupsIcon from '@mui/icons-material/Groups';
import BarChartIcon from '@mui/icons-material/BarChart';
import SettingsIcon from '@mui/icons-material/Settings';
import WifiOffIcon from '@mui/icons-material/WifiOff';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import EventNoteIcon from '@mui/icons-material/EventNote';

import { APP_NAME, LOGO_URL } from '../branding';
import { AuthContext } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

// ─── Design tokens ────────────────────────────────────────────────────────────
const DRAWER_WIDTH = 260;
const APPBAR_HEIGHT = 58;
const R = '4px'; // single small radius used across the whole layout
const FONT = "'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const EASE = 'cubic-bezier(0.4, 0, 0.2, 1)';

const SB_BG      = 'linear-gradient(180deg, #111526 0%, #151a30 60%, #12172a 100%)';
const SB_HOVER   = 'rgba(255, 255, 255, 0.06)';
const SB_BORDER  = 'rgba(255, 255, 255, 0.08)';
const SB_ICON    = '#8b95bd';
const SB_TEXT    = '#cbd2ee';
const SB_ACCENT  = '#818cf8';

const RAINBOW = 'linear-gradient(90deg,#7c8ffc,#38bdf8,#34d399,#fbbf24,#fb923c,#f472b6,#a78bfa,#7c8ffc)';
const CONIC   = 'conic-gradient(from 90deg,#7c8ffc,#38bdf8,#34d399,#fbbf24,#f472b6,#a78bfa,#7c8ffc)';

const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform || '');
const SHORTCUT_LABEL = IS_MAC ? '⌘K' : 'Ctrl K';

// Each sidebar module gets its own colour (keyed by label, so NAV_ITEMS stays untouched)
const MODULE_COLORS = {
    'School Setup': '#818cf8',
    'Dashboard Center':           '#38bdf8',
    'Academic Management':            '#a78bfa',
    'Communication Hub':          '#f472b6',
    'Campus Updates':          '#22d3ee',
    'Student Portfolio':      '#fb923c',
    'School Activities':      '#facc15',
    'Student Management':         '#34d399',
    'Fee Management':          '#f87171',
    'Examination Center':                 '#c084fc',
    'Student Banking':         '#2dd4bf',
    'Finance & Accounts':             '#4ade80',
    'Store Management':           '#f59e0b',
    'Human Capital Management':       '#60a5fa',
    'Leave Management':                '#fb7185',
    'Stock & Inventory':            '#a3e635',
    'Curriculum Management':  '#e879f9',
    'Reports & Analytics':               '#7dd3fc',
    'Timetable Management':            '#fdba74',
    'Transport Management':            '#fcd34d',
    'Hostel Management':               '#c4b5fd',
    'Library Management':              '#6ee7b7',
    'Virtual Classroom':       '#67e8f9',
    'Learning Resources':     '#f9a8d4',
    'Data Import & Export':        '#86efac',
    'Roles & Permissions':       '#94a3b8',
    'Parent Portal':      '#fca5a5',
    'Website Management':'#5eead4',
    'Student Behaviour':            '#d8b4fe',
    'Sign Out':              '#ff6b81',
};
const FALLBACK_PALETTE = ['#818cf8', '#38bdf8', '#34d399', '#fbbf24', '#fb923c', '#f472b6', '#a78bfa'];
const getColor = (label = '') => {
    if (MODULE_COLORS[label]) return MODULE_COLORS[label];
    let h = 0;
    for (let i = 0; i < label.length; i++) h = (h * 31 + label.charCodeAt(i)) >>> 0;
    return FALLBACK_PALETTE[h % FALLBACK_PALETTE.length];
};

const SCHOOL_DOC_TITLE_MAP = {
    '/school': 'Dashboard',
    '/school/class': 'Classes',
    '/school/subject': 'Subjects',
    '/school/students': 'Students',
    '/school/teachers': 'Teachers',
    '/school/periods': 'Schedule',
    '/school/attendance': 'Attendance',
    '/school/examinations': 'Examinations',
    '/school/notice': 'Notices',
};

// ─── Safe storage helpers (private mode / blocked storage must never crash the app) ───
const readSidebarPref = () => {
    try {
        const saved = localStorage.getItem('sidebar-open');
        return saved === null ? true : JSON.parse(saved) !== false;
    } catch {
        return true;
    }
};
const writeSidebarPref = (value) => {
    try {
        localStorage.setItem('sidebar-open', String(value));
    } catch {
        /* ignore */
    }
};

// ─── Animations ───────────────────────────────────────────────────────────────
const flow = keyframes`
    from { background-position: 0% 50%; }
    to   { background-position: 200% 50%; }
`;
const pop = keyframes`
    from { opacity: 0; transform: scale(.96) translateY(8px); }
    to   { opacity: 1; transform: none; }
`;

// `backwards` fill so hover transforms still work after the entrance finishes.
const motion = (name, duration = '0.4s', delay = '0s') => ({
    animation: `${name} ${duration} ${EASE} ${delay} backwards`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
});

// ─── Small hooks / helpers ────────────────────────────────────────────────────
const useOnlineStatus = () => {
    const [online, setOnline] = React.useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
    React.useEffect(() => {
        const on = () => setOnline(true);
        const off = () => setOnline(false);
        window.addEventListener('online', on);
        window.addEventListener('offline', off);
        return () => {
            window.removeEventListener('online', on);
            window.removeEventListener('offline', off);
        };
    }, []);
    return online;
};

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const Highlight = ({ text, query, color }) => {
    const q = query.trim();
    if (!q) return text;
    const parts = text.split(new RegExp(`(${escapeRegExp(q)})`, 'ig'));
    return parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? (
            <Box
                key={i}
                component="mark"
                sx={{ bgcolor: alpha(color, 0.32), color: '#fff', borderRadius: '2px', px: '1px' }}
            >
                {part}
            </Box>
        ) : (
            <React.Fragment key={i}>{part}</React.Fragment>
        ),
    );
};
Highlight.propTypes = {
    text: PropTypes.string.isRequired,
    query: PropTypes.string.isRequired,
    color: PropTypes.string.isRequired,
};

// Catches render errors inside a page so the sidebar/header keep working
class PageErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { error: null };
    }

    static getDerivedStateFromError(error) {
        return { error };
    }

    componentDidCatch(error, info) {
        // eslint-disable-next-line no-console
        console.error('Page render error:', error, info);
    }

    render() {
        if (!this.state.error) return this.props.children;
        return (
            <Box
                role="alert"
                sx={{
                    m: { xs: 2, md: 3 },
                    p: { xs: 2.5, md: 3.5 },
                    textAlign: 'center',
                    bgcolor: '#fff',
                    border: '1px solid #fecaca',
                    borderTop: '3px solid #ef4444',
                    borderRadius: R,
                    boxShadow: '0 10px 30px rgba(239,68,68,0.08)',
                }}
            >
                <Box sx={{ width: 44, height: 44, borderRadius: R, mx: 'auto', mb: 1.5, display: 'grid', placeItems: 'center', color: '#ef4444', bgcolor: alpha('#ef4444', 0.1) }}>
                    <ErrorOutlineIcon />
                </Box>
                <Typography sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.95rem', color: '#0f172a', mb: 0.5 }}>
                    Something went wrong on this page
                </Typography>
                <Typography sx={{ fontFamily: FONT, fontSize: '0.78rem', color: '#64748b', mb: 2 }}>
                    The rest of the app is still working. You can retry, or reload the page.
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Button
                        onClick={() => this.setState({ error: null })}
                        variant="outlined"
                        size="small"
                        sx={{ borderRadius: R, textTransform: 'none', fontWeight: 700, fontFamily: FONT, fontSize: '0.76rem' }}
                    >
                        Try again
                    </Button>
                    <Button
                        onClick={() => window.location.reload()}
                        variant="contained"
                        disableElevation
                        size="small"
                        sx={{ borderRadius: R, textTransform: 'none', fontWeight: 700, fontFamily: FONT, fontSize: '0.76rem', background: 'linear-gradient(135deg,#4f46e5,#a855f7)' }}
                    >
                        Reload page
                    </Button>
                </Box>
            </Box>
        );
    }
}
PageErrorBoundary.propTypes = { children: PropTypes.node };

// ─── Styled Components ────────────────────────────────────────────────────────
const openedMixin = (theme) => ({
    width: DRAWER_WIDTH,
    transition: theme.transitions.create('width', {
        easing: EASE,
        duration: 240,
    }),
    overflowX: 'hidden',
});

const closedMixin = (theme) => ({
    transition: theme.transitions.create('width', {
        easing: EASE,
        duration: 220,
    }),
    overflowX: 'hidden',
    width: `calc(${theme.spacing(7)} + 1px)`,
    [theme.breakpoints.up('sm')]: {
        width: `calc(${theme.spacing(8)} + 1px)`,
    },
});

const DrawerHeader = styled('div')(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: theme.spacing(0, 1),
    ...theme.mixins.toolbar,
}));

const AppBar = styled(MuiAppBar, {
    shouldForwardProp: (prop) => prop !== 'open',
})(({ theme }) => ({
    zIndex: theme.zIndex.drawer + 1,
    backgroundColor: alpha('#ffffff', 0.88),
    backdropFilter: 'blur(14px) saturate(160%)',
    color: '#1a1a2e',
    boxShadow: '0 4px 24px rgba(99,102,241,0.07)',
    transition: theme.transitions.create(['width', 'margin'], {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
    }),
    variants: [
        {
            props: ({ open }) => open,
            style: {
                [theme.breakpoints.up('md')]: {
                    marginLeft: DRAWER_WIDTH,
                    width: `calc(100% - ${DRAWER_WIDTH}px)`,
                    transition: theme.transitions.create(['width', 'margin'], {
                        easing: theme.transitions.easing.sharp,
                        duration: theme.transitions.duration.enteringScreen,
                    }),
                },
            },
        },
    ],
}));

const DesktopDrawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'open' })(
    ({ theme }) => ({
        width: DRAWER_WIDTH,
        flexShrink: 0,
        whiteSpace: 'nowrap',
        boxSizing: 'border-box',
        variants: [
            {
                props: ({ open }) => open,
                style: {
                    ...openedMixin(theme),
                    '& .MuiDrawer-paper': openedMixin(theme),
                },
            },
            {
                props: ({ open }) => !open,
                style: {
                    ...closedMixin(theme),
                    '& .MuiDrawer-paper': closedMixin(theme),
                },
            },
        ],
    }),
);

// ─── Nav Config ───────────────────────────────────────────────────────────────
export const NAV_ITEMS = [
    // Master Configuration Module
    {
        label: 'School Setup', icon: SettingsIcon,
        children: [
            // { link: '/school/master', label: 'Config Hubs (Overview)' },
            // { link: '/school/master/hub/school-setup', label: 'School Setup Hub' },
            // { link: '/school/master/hub/student-config', label: 'Student Config Hub' },
            // { link: '/school/master/hub/staff-config', label: 'Staff Config Hub' },
            // { link: '/school/master/hub/fee-payment', label: 'Fee & Payment Hub' },
            // { link: '/school/master/hub/sms-communication', label: 'SMS & Communication Hub' },
            // { link: '/school/master/hub/other-settings', label: 'Other Settings Hub' },
            { link: '/school/master/session', label: 'Academic Sessions' },
            { link: '/school/master/caste', label: 'Categories' },
            { link: '/school/master/school-group', label: 'School Groups' },
            { link: '/school/master/mail-settings', label: 'Email Configuration' },
            { link: '/school/master/certificate-settings', label: 'Certificate Templates' },
            { link: '/school/master/id-card-settings', label: 'ID Card Configuration' },
            { link: '/school/master/user-status', label: 'User Status Management' },
            { link: '/school/master/class-subject', label: 'Class-Subject Mapping' },
            { link: '/school/master/student-subject', label: 'Student-Subject Mapping' },
            { link: '/school/master/school-info', label: 'School Information' },
            { link: '/school/master/rooms-assign', label: 'Room Allocation' },
            { link: '/school/master/app-version', label: 'Application Version' },
            { link: '/school/master/house-name', label: 'House Management' },
            { link: '/school/master/hobby-group', label: 'Hobby Groups' },
            { link: '/school/master/religion', label: 'Religion Categories' },
            { link: '/school/master/disabilities', label: 'Special Needs Categories' },
            { link: '/school/master/designation', label: 'Designation Management' },
            { link: '/school/master/department', label: 'Department Management' },
            { link: '/school/master/library-setting', label: 'Library Configuration' },
            { link: '/school/master/general-settings', label: 'General Configuration' },
            { link: '/school/master/online-payment', label: 'Online Payment Configuration' },
            { link: '/school/master/payment-method', label: 'Payment Methods' },
            { link: '/school/master/sms-settings', label: 'SMS Configuration' },
            { link: '/school/master/sms-template', label: 'SMS Templates' },
            { link: '/school/master/biometric-device', label: 'Biometric Configuration' },
            { link: '/school/master/school-shifts', label: 'Shift Management' },
            { link: '/school/master/working-days-template', label: 'Working Days Configuration' },
            { link: '/school/master/school-config', label: 'School Configuration' },
            { link: '/school/master/boards', label: 'Education Boards' },
            { link: '/school/master/enquiry-statuses', label: 'Enquiry Status Management' },
            { link: '/school/master/enquiry-sources', label: 'Enquiry Source Management' },
        ],
    },

    // Dashboards Module
    {
        label: 'Dashboard Center', icon: DashboardIcon,
        children: [
            { link: '/school', label: 'Overview' },
            { link: '/school/dashboard/hostel', label: 'Hostel Overview' },
            { link: '/school/dashboard/staff', label: 'Staff Overview' },
            { link: '/school/dashboard/student', label: 'Student Overview' },
            { link: '/school/dashboard/accounts', label: 'Finance Overview' },
            { link: '/school/dashboard/fee-assignment', label: 'Fee Overview' },
            { link: '/school/dashboard/inventory', label: 'Inventory Overview' },
            { link: '/school/dashboard/library', label: 'Library Overview' },
            { link: '/school/dashboard/follow-up', label: 'Follow-up Overview' },
            { link: '/school/dashboard/complaint', label: 'Complaint Overview' },
            { link: '/school/dashboard/visitor', label: 'Visitor Overview' },
            { link: '/school/dashboard/chat', label: 'Communication Overview' },
            { link: '/school/dashboard/user-activity', label: 'User Activity Monitor' },
        ],
    },

    // Academics Module
    {
        label: 'Academic Management', icon: SchoolIcon,
        children: [
            // { link: '/school/academics', label: 'Academics Hub' },
            // { link: '/school/academics/hub/core', label: 'Core Setup Hub' },
            // { link: '/school/academics/hub/timetable', label: 'Timetable Hub' },
            // { link: '/school/academics/hub/content', label: 'Content & Curriculum Hub' },
            // { link: '/school/academics/hub/online', label: 'Online Classes Hub' },
            // { link: '/school/academics/hub/assessment', label: 'Assessment Hub' },
            { link: '/school/academics/sections', label: 'Section Management' },
            { link: '/school/academics/classes', label: 'Class Management' },
            { link: '/school/academics/subject', label: 'Subject Management' },
            { link: '/school/academics/assign-class-teacher', label: 'Class Teacher Allocation' },
            { link: '/school/academics/timing-configuration', label: 'School Timing Setup' },
            { link: '/school/academics/student-timetable', label: 'Student Timetable' },
            { link: '/school/academics/teachers-timetable', label: 'Teacher Timetable' },
            { link: '/school/academics/change-time-arrangement', label: 'Period Arrangement' },
            { link: '/school/academics/mark-absent-user-status', label: 'Absence Management' },
        ],
    },

    // Communicate Module
    {
        label: 'Communication Hub', icon: CampaignIcon,
        children: [
            // { link: '/school/communicate', label: 'Communicate Hub' },
            // { link: '/school/communicate/hub/messaging', label: 'Messaging Hub' },
            // { link: '/school/communicate/hub/notices', label: 'Notices Hub' },
            // { link: '/school/communicate/hub/calendar', label: 'Events & Calendar Hub' },
            // { link: '/school/communicate/hub/media', label: 'Media Hub' },
            // { link: '/school/communicate/hub/sms-config', label: 'SMS & Email Config Hub' },
            { link: '/school/communicate/group-message', label: 'Group Communication' },
            { link: '/school/communicate/particular-student', label: 'Student Messaging' },
            { link: '/school/communicate/particular-staff', label: 'Staff Messaging' },
            { link: '/school/communicate/particular-number-sms', label: 'Direct SMS' },
            { link: '/school/communicate/sms-templates', label: 'SMS Templates' },
            { link: '/school/communicate/particular-email', label: 'Direct Email' },
            { link: '/school/communicate/homework', label: 'Homework Updates' },
            { link: '/school/communicate/holidays', label: 'Holiday Management' },
            { link: '/school/communicate/events', label: 'School Events' },
            { link: '/school/communicate/academic-calendar', label: 'Academic Calendar' },
            { link: '/school/communicate/birthday', label: 'Birthday Updates' },
            { link: '/school/communicate/gallery', label: 'Media Gallery' },
            { link: '/school/communicate/hobby-group-members', label: 'Club & Group Members' },
            { link: '/school/communicate/circular', label: 'Circular & Notices' },
            { link: '/school/communicate/popups', label: 'Announcement Popups' },
            { link: '/school/communicate/home-content', label: 'Homepage Content' },
            { link: '/school/communicate/sms-student-username', label: 'Student SMS Credentials' },
            { link: '/school/communicate/sms-staff-username', label: 'Staff SMS Credentials' },
        ],
    },

    // Campus Feed Module
    {
        label: 'Campus Updates', icon: WebIcon,
        children: [
            { link: '/school/campus-feed', label: 'Campus News Feed' },
            { link: '/school/reports/campus-feed-engagement', label: 'Campus Engagement Report' },
        ],
    },

    // Student Profile Module
    {
        label: 'Student Portfolio', icon: GroupAddIcon,
        children: [
            { link: '/school/student-profile/dashboard', label: 'Profile Dashboard' },
            // { link: '/school/student-profile/hub', label: 'Profile Hub' },
            { link: '/school/student-profile/pillars', label: 'Development Pillars' },
            { link: '/school/student-profile/event-types', label: 'Activity Categories' },
            { link: '/school/student-profile/event-master', label: 'Activity Management' },
            { link: '/school/student-profile/all-entries', label: 'Student Activity Records' },
            { link: '/school/student-profile/verification', label: 'Profile Verification' },
            { link: '/school/student-profile/sports-profile', label: 'Sports Portfolio' },
            { link: '/school/student-profile/sports-setup', label: 'Sports Profile Configuration' },
        ],
    },

    // School Activity Module
    {
        label: 'School Activities', icon: AssignmentIcon,
        children: [
            // { link: '/school/activity', label: 'Activity Hub' },
            // { link: '/school/activity/hub/front-desk', label: 'Front Desk Hub' },
            // { link: '/school/activity/hub/admissions', label: 'Admissions Hub' },
            // { link: '/school/activity/hub/records', label: 'Records Hub' },
            { link: '/school/activity/complaint-type', label: 'Complaint Categories' },
            { link: '/school/activity/complaint-books', label: 'Complaint Register' },
            { link: '/school/activity/postal', label: 'Postal Management' },
            { link: '/school/activity/vistor-purposes', label: 'Visitor Categories' },
            { link: '/school/activity/visitors-books', label: 'Visitor Register' },
            { link: '/school/activity/visitor-qr-code', label: 'Visitor QR Access' },
            { link: '/school/activity/gate-pass', label: 'Gate Pass Management' },
            { link: '/school/activity/admission-query', label: 'Admission Enquiries' },
            { link: '/school/activity/seat-matrix', label: 'Admission Seat Matrix' },
            { link: '/school/activity/enquiry-qr-code', label: 'Enquiry QR Access' },
            { link: '/school/activity/student-registration', label: 'Student Registration' },
            { link: '/school/activity/student-id-card', label: 'Student ID Management' },
            { link: '/school/activity/achievements', label: 'Student Achievements' },
        ],
    },

    // Student Info Module
    {
        label: 'Student Management', icon: PeopleAltIcon,
        children: [
            // { link: '/school/student-info', label: 'Student Info Hub' },
            // { link: '/school/student-info/hub/records', label: 'Records Hub' },
            // { link: '/school/student-info/hub/lifecycle', label: 'Lifecycle Hub' },
            // { link: '/school/student-info/hub/academics-info', label: 'Academics Info Hub' },
            // { link: '/school/student-info/hub/master-info', label: 'Settings Hub' },
            { link: '/school/students/online-admission', label: 'Online Admissions', superAdminOnly: true },
            { link: '/school/students/admission', label: 'New Admissions' },
            { link: '/school/students/current', label: 'Active Students' },
            { link: '/school/students/all-details', label: 'Student Records' },
            { link: '/school/students/passout', label: 'Alumni & Passout Students' },
            { link: '/school/students/leaving-certificate', label: 'Transfer Certificate Records' },
            { link: '/school/students/dropout', label: 'Dropout Students' },
            { link: '/school/students/dropout-passout', label: 'Student Exit Records' },
            { link: '/school/students/promote', label: 'Student Promotion' },
            { link: '/school/attendance', label: 'Attendance Management' },
            { link: '/school/students/attendance-message', label: 'Attendance Notifications' },
            { link: '/school/leave/apply', label: 'Student Leave Application' },
            { link: '/school/leave/records', label: 'Student Leave History' },
            { link: '/school/leave/quota', label: 'Student Leave Balance' },
            { link: '/school/students/remarks', label: 'Student Remarks & Notes' },
            { link: '/school/students/performance', label: 'Academic Performance' },
            { link: '/school/students/additional-subjects', label: 'Optional Subject Management' },
        ],
    },

    // Student Fee Module
    {
        label: 'Fee Management', icon: PaymentIcon,
        children: [
            { link: '/school/fees/overview', label: 'Fee Dashboard' },
            { link: '/school/fees/schedule-class-wise', label: 'Class-wise Fee Structure' },
            { link: '/school/fees/term', label: 'Fee Terms' },
            { link: '/school/fees/type', label: 'Fee Categories' },
            { link: '/school/fees/rebate-rules', label: 'Fee Discount Rules' },
            { link: '/school/fees/group', label: 'Fee Groups' },
            { link: '/school/fees/multi-group-assign', label: 'Bulk Fee Assignment' },
            { link: '/school/fees/back-dues', label: 'Previous Dues' },
            { link: '/school/fee-collection', label: 'Fee Collection' },
            { link: '/school/fees/adjustment-approvals', label: 'Fee Adjustment Requests' },
            { link: '/school/fees/reminder', label: 'Payment Reminders' },
            { link: '/school/fees/demand-notice', label: 'Fee Demand Notices' },
            { link: '/school/fees/demand-notice-termwise', label: 'Term-wise Demand Notices' },
            { link: '/school/fees/promote-structure', label: 'Fee Structure Promotion' },
            { link: '/school/fees/promote-back-dues', label: 'Previous Dues Transfer' },
            { link: '/school/fees/search-due', label: 'Outstanding Payments' },
            { link: '/school/fees/search-payment', label: 'Payment Records' },
        ],
    },

    // Exam Module
    {
        label: 'Examination Center', icon: GradingIcon,
        children: [
            // { link: '/school/exam', label: 'Exam Hub' },
            // { link: '/school/exam/hub/config', label: 'Config Hub' },
            // { link: '/school/exam/hub/conduct', label: 'Conduct Hub' },
            // { link: '/school/exam/hub/marks', label: 'Marks Hub' },
            // { link: '/school/exam/hub/co-scholastic', label: 'Co-Scholastic Hub' },
            { link: '/school/exam/terms', label: 'Examination Terms' },
            { link: '/school/exam/common-type', label: 'Examination Categories' },
            { link: '/school/exam/type', label: 'Exam Types' },
            { link: '/school/exam/grading-system', label: 'Grade Configuration' },
            { link: '/school/exam/system', label: 'Examination Configuration' },
            { link: '/school/exam/co-scholastic-grade', label: 'Co-Scholastic Grading' },
            { link: '/school/exam/co-scholastic-area', label: 'Co-Scholastic Categories' },
            { link: '/school/exam/schedule', label: 'Examination Schedule' },
            { link: '/school/exam/online-exam', label: 'Online Assessments' },
            { link: '/school/exam/hall-ticket', label: 'Admit Cards' },
            { link: '/school/exam/marks-multi-subject', label: 'Bulk Subject Marks' },
            { link: '/school/exam/subject-remarks-all', label: 'All Subject Remarks' },
            { link: '/school/exam/subject-remarks', label: 'Subject-wise Remarks' },
            { link: '/school/exam/marks', label: 'Marks Entry' },
            { link: '/school/exam/co-scholastic-marks', label: 'Co-Scholastic Assessment' },
            { link: '/school/exam/marks-report', label: 'Marks Analysis' },
            { link: '/school/exam/report-card', label: 'Report Card Management' },
            { link: '/school/exam/promote-structure', label: 'Exam Structure Promotion' },
            { link: '/school/exam/test-assignment', label: 'Test Management' },
            { link: '/school/exam/bulk-attendance-update', label: 'Bulk Exam Attendance' },
            { link: '/school/exam/system-config', label: 'Exam System Settings' },
        ],
    },

    // Student Bank Module
    {
        label: 'Student Banking', icon: CreditCardIcon,
        children: [
            { link: '/school/student-bank/wallets', label: 'Student Wallets' },
            { link: '/school/student-bank/transactions', label: 'Wallet Transactions' },
        ],
    },

    // Accounts Module
    {
        label: 'Finance & Accounts', icon: AttachMoneyIcon,
        children: [
            { link: '/school/accounts/payment-requests', label: 'Payment Approvals' },
            { link: '/school/accounts/event-collections', label: 'Event Revenue' },
            { link: '/school/income/category', label: 'Income Categories' },
            { link: '/school/expenses/category', label: 'Expense Categories' },
            { link: '/school/accounts/account-head', label: 'Account Heads' },
            { link: '/school/income/add', label: 'Income Entry' },
            { link: '/school/expenses/add', label: 'Expense Entry' },
            { link: '/school/accounts/income-report', label: 'Income Analytics' },
            { link: '/school/accounts/expense-report', label: 'Expense Analytics' },
            { link: '/school/accounts/daily-monthly-report', label: 'Daily & Monthly Financial Reports' },
            { link: '/school/accounts/overall-summary', label: 'Financial Summary' },
            { link: '/school/accounts/group-wise-overall', label: 'Group-wise Financial Summary' },
        ],
    },

    // Store Room Module
    {
        label: 'Store Management', icon: InventoryIcon,
        children: [
            { link: '/school/store/dashboard', label: 'Store Overview' },
            { link: '/school/store/rooms', label: 'Storage Locations' },
            { link: '/school/store/items', label: 'Store Items' },
            { link: '/school/store/current-stock', label: 'Stock Overview' },
            { link: '/school/store/transactions', label: 'Stock Transactions' },
        ],
    },

    // Human Resource Module
    {
        label: 'Human Capital Management', icon: PeopleAltIcon,
        children: [
            { link: '/school/hr/add-staff', label: 'Staff Onboarding' },
            { link: '/school/hr/manage-staff', label: 'Staff Directory' },
            { link: '/school/hr/payroll', label: 'Salary & Payroll' },
            { link: '/school/hr/staff-attendance', label: 'Workforce Attendance' },
        ],
    },

    // Leave Module
    {
        label: 'Leave Management', icon: AssignmentIcon,
        children: [
            { link: '/school/leave/type', label: 'Leave Categories' },
            { link: '/school/leave/define-policy', label: 'Leave Policies' },
            { link: '/school/leave/apply-staff', label: 'Staff Leave Application' },
            { link: '/school/leave/staff-requests', label: 'Leave Approval Requests' },
            { link: '/school/leave/staff-balance', label: 'Staff Leave Balance' },
        ],
    },

    // Inventory Module
    {
        label: 'Stock & Inventory', icon: InventoryIcon,
        children: [
            { link: '/school/inventory/item-category', label: 'Product Categories' },
            { link: '/school/inventory/add-item', label: 'Item Registration' },
            { link: '/school/inventory/item-bundle', label: 'Item Bundle' },
            { link: '/school/inventory/supplier-list', label: 'Supplier Directory' },
            { link: '/school/inventory/purchase', label: 'Purchase Management' },
            { link: '/school/inventory/sell', label: 'Sales Management' },
            { link: '/school/inventory/sell-collection', label: 'Sales Collection Report' },
            { link: '/school/inventory/cancelled-invoice', label: 'Cancelled Invoices' },
            { link: '/school/inventory/return-invoice', label: 'Return & Refund Reports' },
            { link: '/school/inventory/item-receive-sell', label: 'Stock Movement Report' },
        ],
    },

    // Curriculum Planning Module
    {
        label: 'Curriculum Management', icon: AutoStoriesIcon,
        children: [
            { link: '/school/curriculum/frameworks', label: 'Curriculum Frameworks' },
            { link: '/school/curriculum/curriculum-maps', label: 'Curriculum Mapping' },
            { link: '/school/curriculum/resource-library', label: 'Teaching Resource Library' },
            { link: '/school/curriculum/review-dashboard', label: 'Curriculum Review Center' },
        ],
    },

    // Report Module
    {
        label: 'Reports & Analytics', icon: BarChartIcon,
        children: [
            { link: '/school/reports/downloads', label: 'Exported Reports' },
            { link: '/school/reports/student-leave', label: 'Student Leave Summary' },
            { link: '/school/reports/student-leave-consumption', label: 'Student Leave Utilization' },
            { link: '/school/reports/receipt-wise-fee', label: 'Receipt-wise Fee Collection' },
            { link: '/school/reports/fee-collected', label: 'Fee Collection Summary' },
            { link: '/school/reports/fee-discount', label: 'Fee Discount Analysis' },
            { link: '/school/reports/fee-type-term-wise', label: 'Fee Type & Term Analysis' },
            { link: '/school/reports/datewise-fee-collected', label: 'Daily Fee Collection' },
            { link: '/school/reports/termwise-fee-collected', label: 'Term-wise Fee Collection' },
            { link: '/school/reports/fee-balance', label: 'Outstanding Fee Summary' },
            { link: '/school/reports/termwise-balance', label: 'Term-wise Outstanding Balance' },
            { link: '/school/reports/fee-type-termwise-balance', label: 'Fee Balance by Type & Term' },
            { link: '/school/reports/fee-adjustment', label: 'Fee Adjustment Summary' },
            { link: '/school/reports/classwise-balance-summary', label: 'Class-wise Outstanding Summary' },
            { link: '/school/reports/term-wise-fee', label: 'Term-wise Fee Summary' },
            { link: '/school/reports/student-more-balance', label: 'High Outstanding Students' },
            { link: '/school/reports/fee-due-date', label: 'Fee Due Date Summary' },
            { link: '/school/reports/fee-rebate', label: 'Fee Discount Summary' },
            { link: '/school/reports/deleted-fee-receipt', label: 'Deleted Receipt History' },
            { link: '/school/reports/sell-summary', label: 'Sales Summary' },
            { link: '/school/reports/purchase-summary', label: 'Purchase Summary' },
            { link: '/school/reports/inventory-stock', label: 'Inventory Valuation & Stock' },
            { link: '/school/reports/route-student', label: 'Route-wise Student Report' },
            { link: '/school/reports/transport-stoppage-fee', label: 'Transport Fee Summary' },
            { link: '/school/reports/classwise-attendance', label: 'Class-wise Attendance Analytics' },
            { link: '/school/reports/sectionwise-attendance', label: 'Section-wise Attendance Analytics' },
            { link: '/school/reports/student-attendance', label: 'Student Attendance Summary' },
            { link: '/school/reports/house-wise-student', label: 'House-wise Student Summary' },
            { link: '/school/reports/attendance-with-working-days', label: 'Working Days Attendance' },
            { link: '/school/reports/staff-attendance', label: 'Staff Attendance Summary' },
            { link: '/school/reports/daywise-staff-attendance', label: 'Daily Staff Attendance' },
            { link: '/school/reports/staff-leave', label: 'Staff Leave Summary' },
            { link: '/school/reports/dise-religion', label: 'Religion-wise DISE Report' },
            { link: '/school/reports/dise-category', label: 'Category-wise DISE Report' },
            { link: '/school/reports/dise-gender', label: 'Gender-wise DISE Report' },
            { link: '/school/reports/hobby-club', label: 'Hobby Club Student Directory' },
            { link: '/school/reports/message', label: 'Communication History' },
            { link: '/school/reports/total-admission-current-acy', label: 'Current Academic Year Admissions' },
        ],
    },

    // Timetable Module
    {
        label: 'Timetable Management', icon: AssignmentIcon,
        children: [
            { link: '/school/timetable/configurations', label: 'Timetable Settings' },
            { link: '/school/timetable/subject-requirements', label: 'Subject Requirements' },
            { link: '/school/timetable/teacher-workload', label: 'Teacher Workload Analysis' },
            { link: '/school/timetable/generate', label: 'Timetable Generator' },
            { link: '/school/timetable/view-active-timetable', label: 'Active Timetable' },
        ],
    },

    // Transport Module
    {
        label: 'Transport Management', icon: DirectionsBusIcon,
        children: [
            { link: '/school/transport/routes', label: 'Route Management' },
            { link: '/school/transport/stoppage', label: 'Stop Management' },
            { link: '/school/transport/assign-student', label: 'Student Route Allocation' },
            { link: '/school/transport/vehicles', label: 'Fleet Management' },
            { link: '/school/transport/route-student-sms', label: 'Route Notifications' },
        ],
    },

    // Hostel Module
    {
        label: 'Hostel Management', icon: HotelIcon,
        children: [
            { link: '/school/hostel/room-type', label: 'Room Categories' },
            { link: '/school/hostel/hostels', label: 'Hostel Directory' },
            { link: '/school/hostel/rooms', label: 'Room Management' },
            { link: '/school/hostel/assign-fee', label: 'Hostel Fee Allocation' },
        ],
    },

    // Library Module
    {
        label: 'Library Management', icon: LocalLibraryIcon,
        children: [
            { link: '/school/library/book-list', label: 'Library Catalogue' },
            { link: '/school/library/issue-logs', label: 'Book Issue History' },
        ],
    },

    // Online Classes Module
    {
        label: 'Virtual Classroom', icon: ComputerIcon,
        children: [
            { link: '/school/online-classes/course', label: 'Course Management' },
            { link: '/school/online-classes/lesson-report', label: 'Lesson Analytics' },
            { link: '/school/online-classes/live-class', label: 'Live Classroom' },
            { link: '/school/online-classes/live-dashboard', label: 'Live Class Overview' },
            { link: '/school/online-classes/my-classrooms', label: 'My Learning Rooms' },
        ],
    },

    // Academic Content Module
    {
        label: 'Learning Resources', icon: AutoStoriesIcon,
        children: [
            { link: '/school/content/content-types', label: 'Resource Categories' },
            { link: '/school/study-material/upload', label: 'Learning Material Upload' },
        ],
    },

    // Import Export Module
    {
        label: 'Data Import & Export', icon: DownloadIcon,
        children: [
            { link: '/school/import/student-data', label: 'Student Data Import' },
            { link: '/school/import/student-biometric', label: 'Biometric Data Import' },
        ],
    },

    // Access Control Module
    {
        label: 'Roles & Permissions', icon: SettingsIcon,
        children: [
            { link: '/school/access/control', label: 'Role & Permission Management' },
        ],
    },

    // Parent Accounts Module
    {
        label: 'Parent Portal', icon: GroupsIcon,
        children: [
            { link: '/school/parent-accounts', label: 'Parent Account Management' },
        ],
    },

    // Website Configuration Module
    {
        label: 'Website Management', icon: WebIcon,
        children: [
            { link: '/school/website/gallery', label: 'Website Gallery' },
            { link: '/school/website/bulletin-board', label: 'Digital Bulletin Board' },
            { link: '/school/website/public-disclosure', label: 'Mandatory Disclosures' },
        ],
    },

    // Behaviour Module
    {
        label: 'Student Behaviour', icon: AssignmentIcon,
        children: [
            { link: '/school/behaviour/dashboard', label: 'Behaviour Overview' },
            { link: '/school/behaviour/quick-log', label: 'Quick Incident Entry' },
            { link: '/school/behaviour/escalation-tickets', label: 'Behaviour Cases' },
            { link: '/school/behaviour/reports', label: 'Behaviour Analytics' },
            { link: '/school/behaviour/class-roster', label: 'Class Directory' },
            { link: '/school/behaviour/categories', label: 'Behaviour Categories' },
            { link: '/school/behaviour/escalation-levels', label: 'Case Escalation Levels' },
            { link: '/school/behaviour/my-escalations', label: 'My Assigned Cases' },
            { link: '/school/behaviour/staff-student', label: 'Staff-Student Mapping' },
            // { link: '/school/behaviour/my-students', label: 'My Students' },
        ],
    },

    { link: '/logout', label: 'Sign Out', icon: LogoutIcon },
];

// ─── Route helpers ────────────────────────────────────────────────────────────
// Exact match or child path only, so '/school/leave/apply' no longer lights up '/school/leave/apply-staff'
const matchLink = (pathname, link) => {
    if (!link || link === '/logout') return false;
    if (link === '/school') return pathname === '/school';
    return pathname === link || pathname.startsWith(`${link}/`);
};
const groupHasActive = (item, pathname) =>
    !!item.children?.some((c) => matchLink(pathname, c.link));

// Scrolls the active sidebar item into view (picks the visible sidebar, desktop or mobile)
const scrollActiveNavIntoView = () => {
    const nodes = Array.from(document.querySelectorAll('[data-nav-active="true"]'));
    const visible = nodes.find((n) => n.offsetParent !== null);
    visible?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
};

// ─── Shared Sidebar Content ───────────────────────────────────────────────────
const SidebarContent = React.memo(function SidebarContent({
    open, query, setQuery, searching, filteredNav, resultCount, expandedLabel,
    handleToggleExpand, handleNavigation, handleClose, pathname, theme,
    schoolName, userName, userRole,
}) {
    return (
        <>
            {/* Header */}
            <DrawerHeader sx={{
                justifyContent: 'space-between',
                px: 1.5,
                minHeight: `${APPBAR_HEIGHT}px !important`,
                borderBottom: `1px solid ${SB_BORDER}`,
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, overflow: 'hidden', minWidth: 0 }}>
                    <Box sx={{
                        p: '2px', borderRadius: R, background: 'linear-gradient(135deg,#818cf8,#38bdf8,#34d399)', flexShrink: 0,
                        transition: `transform .25s ${EASE}`,
                        '&:hover': { transform: 'scale(1.05)' },
                    }}>
                        <Box
                            component="img"
                            src={LOGO_URL}
                            alt={`${schoolName} logo`}
                            sx={{ width: 29, height: 29, borderRadius: '3px', display: 'block', bgcolor: '#fff', objectFit: 'contain' }}
                        />
                    </Box>
                    {open && (
                        <Box sx={{ overflow: 'hidden', minWidth: 0 }}>
                            <Typography
                                title={schoolName}
                                sx={{
                                    fontWeight: 800, fontSize: '0.82rem',
                                    letterSpacing: '-0.01em', lineHeight: 1.2,
                                    color: '#ffffff', whiteSpace: 'nowrap',
                                    overflow: 'hidden', textOverflow: 'ellipsis',
                                }}
                            >
                                SMS
                            </Typography>
                            <Typography sx={{
                                fontWeight: 600, fontSize: '0.62rem',
                                color: '#94a3b8', letterSpacing: '0.04em',
                                textTransform: 'uppercase', whiteSpace: 'nowrap',
                            }}>
                                School Admin
                            </Typography>
                        </Box>
                    )}
                </Box>
                <IconButton
                    onClick={handleClose}
                    size="small"
                    aria-label="Collapse sidebar"
                    sx={{
                        border: `1px solid ${SB_BORDER}`,
                        borderRadius: R, p: 0.45,
                        color: SB_ICON, flexShrink: 0,
                        transition: `background-color .2s ${EASE}, color .2s ${EASE}`,
                        '&:hover': { bgcolor: SB_HOVER, color: '#fff' },
                        '&.Mui-focusVisible': { outline: `2px solid ${SB_ACCENT}`, outlineOffset: 1 },
                    }}
                >
                    {theme.direction === 'rtl'
                        ? <ChevronRightIcon sx={{ fontSize: 18 }} />
                        : <ChevronLeftIcon sx={{ fontSize: 18 }} />}
                </IconButton>
            </DrawerHeader>

            {/* Search — only when expanded */}
            {open && (
                <Box sx={{ px: 1.4, py: 1, borderBottom: `1px solid ${SB_BORDER}` }}>
                    <TextField
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Escape') setQuery(''); }}
                        size="small"
                        placeholder="Search menu..."
                        fullWidth
                        inputProps={{ 'aria-label': 'Search menu', 'data-nav-search': 'true', autoComplete: 'off' }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon sx={{ fontSize: 15, color: SB_ICON }} />
                                </InputAdornment>
                            ),
                            endAdornment: query ? (
                                <InputAdornment position="end">
                                    <IconButton
                                        size="small"
                                        aria-label="Clear search"
                                        onClick={() => setQuery('')}
                                        sx={{ p: 0.3, color: SB_ICON, '&:hover': { color: '#fff' } }}
                                    >
                                        <CloseIcon sx={{ fontSize: 14 }} />
                                    </IconButton>
                                </InputAdornment>
                            ) : (
                                <InputAdornment position="end">
                                    <Box
                                        component="kbd"
                                        sx={{
                                            display: { xs: 'none', md: 'inline-block' },
                                            fontFamily: FONT, fontSize: '0.58rem', fontWeight: 700,
                                            color: SB_ICON, px: 0.6, py: '1px',
                                            border: `1px solid ${SB_BORDER}`, borderRadius: '3px',
                                            bgcolor: 'rgba(255,255,255,0.04)',
                                        }}
                                    >
                                        {SHORTCUT_LABEL}
                                    </Box>
                                </InputAdornment>
                            ),
                        }}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                borderRadius: R,
                                fontSize: '0.76rem',
                                fontFamily: FONT,
                                bgcolor: 'rgba(255,255,255,0.04)',
                                color: '#fff',
                                transition: `background-color .2s ${EASE}, box-shadow .2s ${EASE}`,
                                '& fieldset': { borderColor: SB_BORDER, transition: `border-color .2s ${EASE}` },
                                '&:hover fieldset': { borderColor: alpha(SB_ACCENT, 0.5) },
                                '&.Mui-focused': {
                                    bgcolor: 'rgba(255,255,255,0.07)',
                                    boxShadow: `0 0 0 2px ${alpha(SB_ACCENT, 0.2)}`,
                                },
                                '&.Mui-focused fieldset': { borderColor: SB_ACCENT, borderWidth: 1 },
                                '& input': { py: 0.8 },
                                '& input::placeholder': { color: SB_ICON, opacity: 1 },
                            },
                        }}
                    />
                    {searching && (
                        <Typography
                            role="status"
                            aria-live="polite"
                            sx={{ mt: 0.6, px: 0.25, fontSize: '0.64rem', color: SB_ICON, fontFamily: FONT }}
                        >
                            {resultCount === 0 ? 'No results' : `${resultCount} result${resultCount > 1 ? 's' : ''}`}
                        </Typography>
                    )}
                </Box>
            )}

            {/* Nav List */}
            <List
                component="nav"
                aria-label="Main navigation"
                sx={{
                    flexGrow: 1, overflowY: 'auto', overflowX: 'hidden',
                    scrollBehavior: 'smooth',
                    overscrollBehavior: 'contain',
                    px: open ? 1 : 0.75, py: 1,
                    '&::-webkit-scrollbar': { width: 4 },
                    '&::-webkit-scrollbar-thumb': { borderRadius: 4, bgcolor: 'rgba(255,255,255,0.14)' },
                    '&::-webkit-scrollbar-thumb:hover': { bgcolor: 'rgba(255,255,255,0.24)' },
                    '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
                }}
            >
                {open && filteredNav.length === 0 && (
                    <Box sx={{ textAlign: 'center', py: 3, px: 1 }}>
                        <Typography sx={{ color: SB_TEXT, fontSize: '0.76rem', fontWeight: 600, mb: 0.5 }}>
                            No menu found
                        </Typography>
                        <Typography sx={{ color: SB_ICON, fontSize: '0.68rem' }}>
                            Try a different keyword
                        </Typography>
                    </Box>
                )}

                {filteredNav.map((navItem) => {
                    const isLogout    = navItem.link === '/logout';
                    const hasChildren = !!navItem.children?.length;
                    const groupActive = groupHasActive(navItem, pathname);
                    const active      = !hasChildren && matchLink(pathname, navItem.link);
                    const highlighted = active || groupActive;
                    const expanded    = searching || expandedLabel === navItem.label;
                    const Icon        = navItem.icon;
                    const color       = getColor(navItem.label);

                    const parentBtn = (
                        <ListItemButton
                            selected={highlighted}
                            aria-expanded={hasChildren ? expanded : undefined}
                            aria-current={active ? 'page' : undefined}
                            data-nav-active={active ? 'true' : undefined}
                            onClick={() =>
                                hasChildren
                                    ? handleToggleExpand(navItem.label)
                                    : handleNavigation(navItem.link)
                            }
                            sx={{
                                position: 'relative',
                                minHeight: 38,
                                px: open ? 1.1 : 0,
                                mb: 0.35,
                                borderRadius: R,
                                justifyContent: open ? 'initial' : 'center',
                                color: highlighted || expanded ? '#ffffff' : SB_TEXT,
                                transition: `background-color .2s ${EASE}, color .2s ${EASE}`,
                                '&::before': {
                                    content: '""',
                                    position: 'absolute',
                                    left: 0, top: '20%', bottom: '20%',
                                    width: 3, borderRadius: '0 3px 3px 0',
                                    bgcolor: color,
                                    transform: highlighted ? 'scaleY(1)' : 'scaleY(0)',
                                    transition: `transform .24s ${EASE}`,
                                },
                                '&.Mui-selected': {
                                    bgcolor: alpha(color, 0.14),
                                    '&:hover': { bgcolor: alpha(color, 0.2) },
                                },
                                '&:hover': {
                                    bgcolor: highlighted ? alpha(color, 0.2) : SB_HOVER,
                                    color: '#ffffff',
                                },
                                '&.Mui-focusVisible': { outline: `2px solid ${alpha(color, 0.9)}`, outlineOffset: -2 },
                            }}
                        >
                            <ListItemIcon sx={{ minWidth: 0, mr: open ? 1.2 : 0, justifyContent: 'center' }}>
                                <Box
                                    sx={{
                                        width: 28, height: 28, borderRadius: R,
                                        display: 'grid', placeItems: 'center',
                                        color: highlighted ? '#fff' : color,
                                        bgcolor: highlighted ? color : alpha(color, 0.12),
                                        transition: `background-color .2s ${EASE}, color .2s ${EASE}`,
                                    }}
                                >
                                    <Icon sx={{ fontSize: 16 }} />
                                </Box>
                            </ListItemIcon>
                            <ListItemText
                                primary={<Highlight text={navItem.label} query={searching ? query : ''} color={color} />}
                                primaryTypographyProps={{
                                    fontSize: '0.78rem',
                                    fontFamily: FONT,
                                    fontWeight: highlighted || expanded ? 700 : 500,
                                    letterSpacing: '-0.005em',
                                    color: 'inherit',
                                    noWrap: true,
                                }}
                                sx={{ m: 0, opacity: open ? 1 : 0, transition: `opacity .18s ${EASE}` }}
                            />
                            {open && hasChildren && (
                                <ExpandMore sx={{
                                    fontSize: 17,
                                    color: expanded ? color : SB_ICON,
                                    ml: 0.5, flexShrink: 0,
                                    transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                                    transition: `transform .26s ${EASE}, color .2s ${EASE}`,
                                }} />
                            )}
                        </ListItemButton>
                    );

                    return (
                        <React.Fragment key={navItem.label}>
                            {isLogout && <Divider sx={{ my: 1, borderColor: SB_BORDER }} />}
                            <ListItem disablePadding sx={{ display: 'block' }}>
                                {open ? parentBtn : (
                                    <Tooltip
                                        title={navItem.label}
                                        placement="right"
                                        arrow
                                        slotProps={{
                                            tooltip: {
                                                sx: {
                                                    bgcolor: '#0f1324',
                                                    color: '#fff',
                                                    fontFamily: FONT,
                                                    fontSize: '0.72rem',
                                                    fontWeight: 600,
                                                    borderRadius: R,
                                                    border: `1px solid ${alpha(color, 0.45)}`,
                                                    boxShadow: '0 6px 20px rgba(0,0,0,0.35)',
                                                },
                                            },
                                            arrow: { sx: { color: '#0f1324' } },
                                        }}
                                    >
                                        {parentBtn}
                                    </Tooltip>
                                )}
                            </ListItem>

                            {hasChildren && open && (
                                <Collapse
                                    in={expanded}
                                    timeout={{ enter: 240, exit: 200 }}
                                    easing={EASE}
                                    unmountOnExit
                                >
                                    <List disablePadding sx={{
                                        ml: 2.2, pl: 0.85, my: 0.35, mb: 0.7,
                                        borderLeft: `1.5px solid ${alpha(color, 0.28)}`,
                                    }}>
                                        {navItem.children.map((child, ci) => {
                                            const childActive = matchLink(pathname, child.link);
                                            return (
                                                <ListItem key={child.link + ci} disablePadding sx={{ display: 'block' }}>
                                                    <ListItemButton
                                                        selected={childActive}
                                                        aria-current={childActive ? 'page' : undefined}
                                                        data-nav-active={childActive ? 'true' : undefined}
                                                        onClick={() => handleNavigation(child.link)}
                                                        sx={{
                                                            minHeight: 31,
                                                            pl: 1.1, pr: 1, my: '1.5px',
                                                            borderRadius: R,
                                                            transition: `background-color .18s ${EASE}, padding-left .18s ${EASE}, color .18s ${EASE}`,
                                                            '&.Mui-selected': {
                                                                bgcolor: alpha(color, 0.16),
                                                                '&:hover': { bgcolor: alpha(color, 0.22) },
                                                            },
                                                            '&:hover': {
                                                                bgcolor: 'rgba(255,255,255,0.06)',
                                                                pl: 1.4,
                                                                '& .child-dot': { bgcolor: color, transform: 'scale(1.35)' },
                                                            },
                                                            '&.Mui-focusVisible': { outline: `2px solid ${alpha(color, 0.9)}`, outlineOffset: -2 },
                                                        }}
                                                    >
                                                        <Box
                                                            className="child-dot"
                                                            sx={{
                                                                width: 5, height: 5, borderRadius: '1px',
                                                                mr: 1.2, flexShrink: 0,
                                                                bgcolor: childActive ? color : 'rgba(255,255,255,0.25)',
                                                                transform: childActive ? 'scale(1.35) rotate(45deg)' : 'scale(1) rotate(45deg)',
                                                                transition: `background-color .2s ${EASE}, transform .2s ${EASE}`,
                                                            }}
                                                        />
                                                        <ListItemText
                                                            primary={<Highlight text={child.label} query={searching ? query : ''} color={color} />}
                                                            primaryTypographyProps={{
                                                                fontSize: '0.73rem',
                                                                fontFamily: FONT,
                                                                fontWeight: childActive ? 700 : 400,
                                                                color: childActive ? '#ffffff' : SB_TEXT,
                                                                letterSpacing: '-0.003em',
                                                                noWrap: true,
                                                                title: child.label,
                                                            }}
                                                            sx={{ m: 0 }}
                                                        />
                                                    </ListItemButton>
                                                </ListItem>
                                            );
                                        })}
                                    </List>
                                </Collapse>
                            )}
                        </React.Fragment>
                    );
                })}
            </List>

            {/* Sidebar footer: signed-in user */}
            <Divider sx={{ borderColor: SB_BORDER }} />
            <Box
                sx={{
                    px: open ? 1.5 : 0, py: 1.1,
                    display: 'flex', alignItems: 'center', gap: 1.1,
                    justifyContent: open ? 'flex-start' : 'center',
                    overflow: 'hidden',
                }}
            >
                <Avatar
                    variant="rounded"
                    sx={{
                        width: 28, height: 28, borderRadius: R, flexShrink: 0,
                        fontSize: '0.74rem', fontWeight: 800, color: '#fff',
                        background: 'linear-gradient(135deg,#6366f1,#ec4899)',
                    }}
                >
                    {(userName?.[0] || 'S').toUpperCase()}
                </Avatar>
                {open && (
                    <Box sx={{ minWidth: 0 }}>
                        <Typography noWrap sx={{ fontFamily: FONT, fontSize: '0.72rem', fontWeight: 700, color: '#fff', lineHeight: 1.25 }}>
                            {userName}
                        </Typography>
                        <Typography noWrap sx={{ fontFamily: FONT, fontSize: '0.62rem', color: SB_ICON, textTransform: 'capitalize' }}>
                            {userRole}
                        </Typography>
                    </Box>
                )}
            </Box>
        </>
    );
});
SidebarContent.propTypes = {
    open: PropTypes.bool.isRequired,
    query: PropTypes.string.isRequired,
    setQuery: PropTypes.func.isRequired,
    searching: PropTypes.bool.isRequired,
    filteredNav: PropTypes.array.isRequired,
    resultCount: PropTypes.number.isRequired,
    expandedLabel: PropTypes.string,
    handleToggleExpand: PropTypes.func.isRequired,
    handleNavigation: PropTypes.func.isRequired,
    handleClose: PropTypes.func.isRequired,
    pathname: PropTypes.string.isRequired,
    theme: PropTypes.object.isRequired,
    schoolName: PropTypes.string.isRequired,
    userName: PropTypes.string.isRequired,
    userRole: PropTypes.string.isRequired,
};

// ─── Shared style snippets ────────────────────────────────────────────────────
const barBtnSx = {
    mr: 1.5,
    color: '#475569',
    border: '1px solid #e8eaf3',
    borderRadius: R,
    p: 0.7,
    transition: `all .3s ${EASE}`,
    '&:hover': {
        color: '#fff',
        background: 'linear-gradient(135deg,#7c8ffc,#f472b6)',
        borderColor: 'transparent',
        transform: 'translateY(-1px)',
        boxShadow: '0 6px 16px rgba(124,143,252,0.35)',
    },
    '&.Mui-focusVisible': { outline: '2px solid #6366f1', outlineOffset: 2 },
};

const drawerPaperSx = {
    background: SB_BG,
    borderRight: 'none',
    fontFamily: FONT,
};

const FOOTER_LINKS = [
    { to: '/school/help',    label: 'Help Center',      color: '#3b82f6' },
    { to: '/school/privacy', label: 'Privacy Policy',   color: '#10b981' },
    { to: '/school/terms',   label: 'Terms of Service', color: '#f97316' },
];

const progressSx = {
    height: 3,
    bgcolor: 'rgba(99,102,241,0.14)',
    '& .MuiLinearProgress-bar': {
        background: 'linear-gradient(90deg,#4f46e5,#0d9488,#38bdf8)',
    },
};

const loadingPillSx = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 0.9,
    px: 1.4,
    py: 0.55,
    borderRadius: R,
    bgcolor: 'rgba(255,255,255,0.96)',
    border: '1px solid #c7d2fe',
    boxShadow: '0 6px 18px rgba(79,70,229,0.16)',
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function School() {
    const theme = useTheme();
    const { user } = React.useContext(AuthContext);
    useDocumentTitle('School', SCHOOL_DOC_TITLE_MAP);

    const location = useLocation();
    const navigate = useNavigate();
    const online = useOnlineStatus();

    // mobileOpen  → controls the temporary mobile drawer (open/close)
    // desktopOpen → controls the permanent desktop drawer (expanded/collapsed)
    const [mobileOpen,  setMobileOpen]  = React.useState(false);
    const [desktopOpen, setDesktopOpen] = React.useState(readSidebarPref);
    const [query,         setQuery]         = React.useState('');
    const [confirmLogout, setConfirmLogout] = React.useState(false);
    const [expandedLabel, setExpandedLabel] = React.useState(
        () => NAV_ITEMS.find((n) => groupHasActive(n, location.pathname))?.label || null,
    );
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [isRoutePending, startRouteTransition] = React.useTransition();
    const [navLoading, setNavLoading] = React.useState(false);

    const pageRef = React.useRef(null);
    const mainRef = React.useRef(null);
    const navTimerRef = React.useRef(null);
    const lastGroupRef = React.useRef(
        NAV_ITEMS.find((n) => groupHasActive(n, location.pathname))?.label || null,
    );
    const dispatch = useDispatch();
    const schoolData = useSelector((state) => state.school?.data || state.school?.schoolData);
    const allMasterSettings = useSelector((state) => state.masterConfiguration?.allSettings);
    const rbac = useSelector((state) => state.rbac);
    const { myPermissions, myPermissionsLoaded, catalog } = rbac || {};
    const isSchoolAccount = String(user?.role || '').toUpperCase() === 'SCHOOL';
    const userSchoolId = user?.schoolId || (isSchoolAccount ? user?.id : null);
    const schoolDataMatchesUser =
        !userSchoolId || String(schoolData?._id || '') === String(userSchoolId);
    const currentSchoolData = schoolDataMatchesUser ? schoolData : null;

    const isTeacherOnlyRbac = React.useMemo(() => {
        if (!myPermissions || myPermissions.isSuperAdmin) return false;
        const keys = myPermissions.roleKeys || [];
        return keys.length > 0 && keys.every((k) => k === 'teacher' || k === 'subject_teacher');
    }, [myPermissions]);

    React.useEffect(() => {
        dispatch(fetchSchoolData());
        if (isSchoolAccount) dispatch(fetchAllMasterSettings());
        dispatch(fetchMyPermissions());
    }, [dispatch, isSchoolAccount]);

    const schoolDisplayName =
        currentSchoolData?.school_name ||
        (isSchoolAccount ? allMasterSettings?.schoolInfo?.school_name : null) ||
        user?.school_name ||
        APP_NAME;
    const activeSessionLabel =
        (isSchoolAccount ? allMasterSettings?.defaultSession?.name : null) ||
        (isSchoolAccount ? allMasterSettings?.defaultSession?.data?.session : null) ||
        (isSchoolAccount ? allMasterSettings?.defaultSession?.data?.name : null) ||
        '';
    const userDisplayName = user?.owner_name || user?.name || user?.school_name || 'School Admin';
    const firstRbacRole = Array.isArray(user?.rbacRoleKeys)
        ? user.rbacRoleKeys.find((k) => k && k !== 'super_admin')
        : null;
    const resolvedUserRole =
        user?.portalRole ||
        user?.staffRole ||
        firstRbacRole ||
        user?.role;
    const userRoleLabel = resolvedUserRole ? String(resolvedUserRole).toLowerCase().replace(/_/g, ' ') : 'School Owner';
    const profileMenuOpen = Boolean(anchorEl);
    const showRightLoading = isRoutePending || navLoading;

    // Load the UI font once
    React.useEffect(() => {
        if (document.getElementById('school-ui-font')) return;
        const link = document.createElement('link');
        link.id = 'school-ui-font';
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
        document.head.appendChild(link);
    }, []);

    // Smooth fade-up on every route change (no remounting of the page)
    React.useEffect(() => {
        const el = pageRef.current;
        if (!el || !el.animate) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        el.animate(
            [
                { opacity: 0.7, transform: 'translateY(6px)' },
                { opacity: 1, transform: 'translateY(0)' },
            ],
            { duration: 220, easing: EASE },
        );
    }, [location.pathname]);

    // Auto-open the matching module ONLY when route actually moves to a different module
    // (never fights manual collapse/expand on the same module!)
    React.useEffect(() => {
        const group = NAV_ITEMS.find((n) => groupHasActive(n, location.pathname))?.label || null;
        if (group && group !== lastGroupRef.current) {
            setExpandedLabel(group);
        }
        lastGroupRef.current = group;
        setMobileOpen(false);
    }, [location.pathname]);

    // Keep the active menu item visible in the sidebar after route changes / sidebar expand
    React.useEffect(() => {
        const t = setTimeout(scrollActiveNavIntoView, 320);
        return () => clearTimeout(t);
    }, [location.pathname, desktopOpen]);

    // Turn off right-side route loading indicator smoothly once navigation settles
    React.useEffect(() => {
        if (!navLoading || isRoutePending) return undefined;
        navTimerRef.current = setTimeout(() => setNavLoading(false), 260);
        return () => {
            if (navTimerRef.current) clearTimeout(navTimerRef.current);
        };
    }, [location.pathname, isRoutePending, navLoading]);

    const handleProfileMenuOpen  = React.useCallback((event) => setAnchorEl(event.currentTarget), []);
    const handleProfileMenuClose = React.useCallback(() => setAnchorEl(null), []);
    const handleProfileClick = React.useCallback(() => {
        handleProfileMenuClose();
        navigate('/school/myprofile');
    }, [navigate, handleProfileMenuClose]);
    const handleLogout = React.useCallback(() => {
        handleProfileMenuClose();
        navigate('/logout');
    }, [navigate, handleProfileMenuClose]);

    const handleMobileToggle = React.useCallback(() => setMobileOpen((prev) => !prev), []);
    const handleDesktopOpen  = React.useCallback(() => {
        setDesktopOpen(true);
        writeSidebarPref(true);
    }, []);
    const handleDesktopClose = React.useCallback(() => {
        setDesktopOpen(false);
        setExpandedLabel(null);
        writeSidebarPref(false);
    }, []);

    // Ctrl/⌘ + K → open the sidebar and focus the menu search
    React.useEffect(() => {
        const onKeyDown = (e) => {
            if (!((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) return;
            e.preventDefault();
            const isMobile = window.innerWidth < theme.breakpoints.values.md;
            if (isMobile) setMobileOpen(true);
            else if (!desktopOpen) handleDesktopOpen();
            setTimeout(() => {
                const inputs = Array.from(document.querySelectorAll('[data-nav-search]'));
                const visible = inputs.find((i) => i.offsetParent !== null);
                visible?.focus();
                visible?.select?.();
            }, 160);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [desktopOpen, handleDesktopOpen, theme.breakpoints.values.md]);

    const handleNavigation = React.useCallback((link) => {
        if (!link) return;
        setMobileOpen(false);
        if (link === '/logout') { setConfirmLogout(true); return; }
        if (link === location.pathname) return;
        if (navTimerRef.current) clearTimeout(navTimerRef.current);
        setNavLoading(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        startRouteTransition(() => {
            navigate(link);
        });
    }, [navigate, location.pathname, startRouteTransition]);

    const handleToggleExpand = React.useCallback((label) => {
        if (!desktopOpen && !mobileOpen) {
            setDesktopOpen(true);
            writeSidebarPref(true);
            setExpandedLabel(label);
            return;
        }
        setExpandedLabel((prev) => (prev === label ? null : label));
    }, [desktopOpen, mobileOpen]);

    const handleSkipToContent = React.useCallback((e) => {
        e.preventDefault();
        mainRef.current?.focus();
        mainRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, []);

    // Search: group label match → show all children; otherwise show only matching children
    const permittedNav = React.useMemo(
        () => {
            const filtered = filterNavItemsByPermissions(NAV_ITEMS, myPermissions, catalog);
            if (!isTeacherOnlyRbac) return filtered;
            return filtered
                .map((item) => {
                    if (item.label !== 'Dashboard Center' || !item.children) return item;
                    const children = item.children.filter((c) => c.link === '/school/dashboard/staff');
                    return children.length ? { ...item, children } : null;
                })
                .filter(Boolean);
        },
        [myPermissions, catalog, isTeacherOnlyRbac],
    );

    React.useEffect(() => {
        if (!myPermissionsLoaded || !myPermissions || myPermissions.isSuperAdmin) return;
        const onIndex = location.pathname === '/school' || location.pathname === '/school/';
        if (!onIndex) return;
        const canViewOverview = Boolean(myPermissions.permissions?.['dashboards.dashboard']?.view);
        const canViewStaff = Boolean(myPermissions.permissions?.['dashboards.staff']?.view);
        if ((isTeacherOnlyRbac || !canViewOverview) && canViewStaff) {
            navigate('/school/dashboard/staff', { replace: true });
            return;
        }
        if (!canViewOverview) {
            const firstPermitted = permittedNav
                .flatMap((item) => (item.children?.length ? item.children : item.link ? [item] : []))
                .find((entry) => entry.link && entry.link !== '/school' && entry.link !== '/logout');
            if (firstPermitted?.link) {
                navigate(firstPermitted.link, { replace: true });
            }
        }
    }, [myPermissionsLoaded, myPermissions, isTeacherOnlyRbac, location.pathname, navigate, permittedNav]);
    const searching = query.trim().length > 0;
    const filteredNav = React.useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return permittedNav;
        return permittedNav.reduce((acc, n) => {
            if ((n.label || '').toLowerCase().includes(q)) { acc.push(n); return acc; }
            const kids = n.children?.filter((c) => c.label.toLowerCase().includes(q));
            if (kids?.length) acc.push({ ...n, children: kids });
            return acc;
        }, []);
    }, [query, permittedNav]);
    const resultCount = React.useMemo(
        () => filteredNav.reduce((sum, n) => sum + (n.children?.length || 1), 0),
        [filteredNav],
    );

    const sharedProps = React.useMemo(() => ({
        query, setQuery, searching,
        filteredNav,
        resultCount,
        expandedLabel,
        handleToggleExpand,
        handleNavigation,
        pathname: location.pathname,
        theme,
        schoolName: schoolDisplayName,
        userName: userDisplayName,
        userRole: userRoleLabel,
    }), [
        query, searching, filteredNav, resultCount, expandedLabel,
        handleToggleExpand, handleNavigation, location.pathname, theme,
        schoolDisplayName, userDisplayName, userRoleLabel,
    ]);

    return (
        <Box sx={{ display: 'flex', fontFamily: FONT }}>
            <CssBaseline />

            {/* Accessibility: skip link */}
            <Box
                component="a"
                href="#main-content"
                onClick={handleSkipToContent}
                sx={{
                    position: 'absolute', left: -9999, top: 8, zIndex: 2000,
                    px: 1.5, py: 0.75, borderRadius: R,
                    bgcolor: '#4f46e5', color: '#fff',
                    fontFamily: FONT, fontSize: '0.76rem', fontWeight: 700, textDecoration: 'none',
                    '&:focus': { left: 12 },
                }}
            >
                Skip to content
            </Box>

            {/* ── AppBar ── */}
            <AppBar position="fixed" open={desktopOpen}>
                <Toolbar sx={{ minHeight: `${APPBAR_HEIGHT}px !important` }}>
                    {/* Mobile menu icon */}
                    <IconButton
                        aria-label="Open navigation menu"
                        onClick={handleMobileToggle}
                        edge="start"
                        sx={{ ...barBtnSx, display: { xs: 'inline-flex', md: 'none' } }}
                    >
                        <MenuIcon fontSize="small" />
                    </IconButton>

                    {/* Desktop menu icon */}
                    <IconButton
                        aria-label={desktopOpen ? 'Collapse sidebar' : 'Expand sidebar'}
                        aria-expanded={desktopOpen}
                        onClick={desktopOpen ? handleDesktopClose : handleDesktopOpen}
                        edge="start"
                        sx={{ ...barBtnSx, display: { xs: 'none', md: 'inline-flex' } }}
                    >
                        <MenuIcon fontSize="small" />
                    </IconButton>

                    <Typography
                        variant="h6"
                        component="h1"
                        noWrap
                        title={schoolDisplayName}
                        sx={{
                            fontFamily: FONT, fontWeight: 800, fontSize: '0.92rem',
                            letterSpacing: '-0.01em', flex: 1, minWidth: 0,
                            background: 'linear-gradient(90deg,#1a1a2e 0%,#3b3f8f 60%,#a855f7 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}
                    >
                        {schoolDisplayName}
                    </Typography>

                    {/* Active academic session */}
                    {activeSessionLabel && (
                        <Chip
                            icon={<EventNoteIcon sx={{ fontSize: '14px !important' }} />}
                            label={activeSessionLabel}
                            size="small"
                            sx={{
                                display: { xs: 'none', sm: 'inline-flex' },
                                mr: 1.5, height: 24, borderRadius: R,
                                fontFamily: FONT, fontSize: '0.68rem', fontWeight: 700,
                                color: '#4338ca', bgcolor: alpha('#6366f1', 0.1),
                                border: `1px solid ${alpha('#6366f1', 0.25)}`,
                                '& .MuiChip-icon': { color: '#6366f1' },
                            }}
                        />
                    )}

                    {/* Profile */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box sx={{ display: { xs: 'none', sm: 'flex' }, flexDirection: 'column', alignItems: 'flex-end' }}>
                            <Typography sx={{ fontFamily: FONT, fontWeight: 700, color: '#1a1a2e', lineHeight: 1.2, fontSize: '0.76rem' }}>
                                {userDisplayName}
                            </Typography>
                            <Typography sx={{ fontFamily: FONT, color: '#64748b', fontSize: '0.64rem', textTransform: 'capitalize' }}>
                                {user?.school_name ? `${user.school_name}` : userRoleLabel}
                            </Typography>
                        </Box>
                        <Tooltip title="Account">
                            <IconButton
                                onClick={handleProfileMenuOpen}
                                size="small"
                                aria-label="Open account menu"
                                aria-haspopup="menu"
                                aria-expanded={profileMenuOpen}
                                sx={{
                                    p: '2px',
                                    borderRadius: R,
                                    background: CONIC,
                                    transition: `transform .35s ${EASE}, box-shadow .35s`,
                                    '&:hover': {
                                        transform: 'scale(1.06)',
                                        boxShadow: '0 6px 18px rgba(168,85,247,0.35)',
                                    },
                                    '&.Mui-focusVisible': { outline: '2px solid #6366f1', outlineOffset: 2 },
                                }}
                            >
                                <Avatar
                                    variant="rounded"
                                    sx={{
                                        width: 34, height: 34,
                                        borderRadius: '3px',
                                        border: '2px solid #fff',
                                        bgcolor: '#1a3c6e',
                                        fontWeight: 800,
                                        fontSize: '0.85rem',
                                    }}
                                    src={currentSchoolData?.school_image || (isSchoolAccount ? allMasterSettings?.schoolInfo?.school_image : null) || user?.image_url}
                                >
                                    {(user?.owner_name?.[0] || schoolDisplayName?.[0] || 'S').toUpperCase()}
                                </Avatar>
                            </IconButton>
                        </Tooltip>
                    </Box>

                    {/* Profile Dropdown */}
                    <Menu
                        anchorEl={anchorEl}
                        open={profileMenuOpen}
                        onClose={handleProfileMenuClose}
                        onClick={handleProfileMenuClose}
                        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                        slotProps={{
                            paper: {
                                elevation: 0,
                                sx: {
                                    minWidth: 240,
                                    mt: 1.5,
                                    borderRadius: R,
                                    overflow: 'hidden',
                                    fontFamily: FONT,
                                    boxShadow: '0 16px 48px rgba(79,70,229,0.18)',
                                    border: '1px solid #eef0fb',
                                    '& .MuiMenuItem-root': {
                                        px: 1.5, py: 1, borderRadius: R, mx: 1, my: 0.4,
                                        fontSize: '0.78rem',
                                        transition: `all .25s ${EASE}`,
                                        '&:hover': { transform: 'translateX(3px)' },
                                    },
                                },
                            },
                        }}
                    >
                        <Box sx={{
                            px: 2, py: 1.5, mb: 0.5,
                            borderBottom: '3px solid transparent',
                            borderImage: 'linear-gradient(90deg,#6366f1,#ec4899,#f59e0b,#10b981) 1',
                            background: 'linear-gradient(135deg, rgba(124,143,252,0.16), rgba(244,114,182,0.14))',
                        }}>
                            <Typography sx={{ fontFamily: FONT, fontSize: '0.82rem', fontWeight: 800, color: 'text.primary' }}>
                                {user?.owner_name || user?.name || 'School Admin'}
                            </Typography>
                            <Typography sx={{ fontFamily: FONT, fontSize: '0.68rem', color: 'text.secondary', wordBreak: 'break-all' }}>
                                {user?.email || ''}
                            </Typography>
                            <Chip
                                label={user?.school_name || 'School Owner'}
                                size="small"
                                sx={{
                                    mt: 0.8, height: 20, borderRadius: R,
                                    fontSize: '0.64rem', fontWeight: 800,
                                    color: '#fff',
                                    background: 'linear-gradient(90deg,#4f46e5,#a855f7)',
                                }}
                            />
                        </Box>

                        <MenuItem onClick={handleProfileClick} sx={{ '&:hover': { bgcolor: alpha('#4f46e5', 0.08) } }}>
                            <ListItemIcon sx={{ minWidth: 30, color: '#4f46e5' }}>
                                <PersonIcon sx={{ fontSize: 18 }} />
                            </ListItemIcon>
                            <ListItemText primary="My Profile" primaryTypographyProps={{ fontSize: '0.78rem', fontFamily: FONT, fontWeight: 600 }} />
                        </MenuItem>

                        <MenuItem onClick={handleLogout} sx={{ color: 'error.main', '&:hover': { bgcolor: alpha('#ef4444', 0.08) } }}>
                            <ListItemIcon sx={{ minWidth: 30 }}>
                                <LogoutIcon sx={{ fontSize: 18 }} color="error" />
                            </ListItemIcon>
                            <ListItemText primary="Logout" primaryTypographyProps={{ fontSize: '0.78rem', fontFamily: FONT, fontWeight: 600 }} />
                        </MenuItem>
                    </Menu>
                </Toolbar>

                {/* Animated rainbow accent line */}
                <Box sx={{
                    position: 'absolute', left: 0, right: 0, bottom: 0, height: 2,
                    background: RAINBOW, backgroundSize: '200% 100%',
                    animation: `${flow} 9s linear infinite`,
                    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
                }} />
            </AppBar>

            {/* ── Mobile Drawer (temporary overlay, xs/sm only) ──
                 Not kept mounted, so the big menu is only rendered while it is open. */}
            <MuiDrawer
                variant="temporary"
                open={mobileOpen}
                onClose={handleMobileToggle}
                transitionDuration={{ enter: 220, exit: 180 }}
                sx={{
                    display: { xs: 'block', md: 'none' },
                    '& .MuiBackdrop-root': { bgcolor: 'rgba(15,18,40,0.5)', backdropFilter: 'blur(2px)' },
                    '& .MuiDrawer-paper': {
                        ...drawerPaperSx,
                        width: DRAWER_WIDTH,
                        maxWidth: '86vw',
                        boxShadow: '8px 0 40px rgba(0,0,0,0.45)',
                        boxSizing: 'border-box',
                    },
                }}
            >
                <SidebarContent {...sharedProps} open handleClose={handleMobileToggle} />
            </MuiDrawer>

            {/* ── Desktop Drawer (permanent collapsible, md+ only) ── */}
            <DesktopDrawer
                variant="permanent"
                open={desktopOpen}
                sx={{
                    display: { xs: 'none', md: 'block' },
                    '& .MuiDrawer-paper': {
                        ...drawerPaperSx,
                        boxShadow: '4px 0 24px rgba(20,24,60,0.18)',
                    },
                }}
            >
                <SidebarContent {...sharedProps} open={desktopOpen} handleClose={handleDesktopClose} />
            </DesktopDrawer>

            {/* ── Main Content ── */}
            <Box
                component="main"
                id="main-content"
                ref={mainRef}
                tabIndex={-1}
                sx={{
                    flexGrow: 1, minWidth: 0,
                    display: 'flex', flexDirection: 'column', minHeight: '100vh',
                    fontFamily: FONT,
                    outline: 'none',
                    backgroundColor: '#f6f7fc',
                    backgroundImage: `
                        radial-gradient(760px 380px at 100% 0%, ${alpha('#f472b6', 0.10)}, transparent 65%),
                        radial-gradient(700px 380px at 0% 8%, ${alpha('#7c8ffc', 0.12)}, transparent 65%),
                        radial-gradient(600px 360px at 60% 100%, ${alpha('#34d399', 0.08)}, transparent 65%)`,
                    backgroundAttachment: 'fixed',
                }}
            >
                <DrawerHeader />

                {/* Offline banner */}
                {!online && (
                    <Box
                        role="status"
                        aria-live="polite"
                        sx={{
                            position: 'sticky', top: APPBAR_HEIGHT, zIndex: 25,
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1,
                            px: 2, py: 0.7,
                            bgcolor: '#fef3c7', color: '#92400e',
                            borderBottom: '1px solid #fcd34d',
                            fontFamily: FONT, fontSize: '0.74rem', fontWeight: 600,
                        }}
                    >
                        <WifiOffIcon sx={{ fontSize: 16 }} />
                        You are offline. Changes may not be saved until the connection is back.
                    </Box>
                )}

                <Breadcrumb />
                <Box ref={pageRef} sx={{ flex: 1, position: 'relative' }}>
                    {/* Right-side content-only loading bar & compact badge (sidebar stays completely untouched) */}
                    {showRightLoading && (
                        <>
                            <LinearProgress
                                aria-label="Loading page"
                                sx={{
                                    ...progressSx,
                                    position: 'sticky',
                                    top: APPBAR_HEIGHT,
                                    left: 0,
                                    right: 0,
                                    zIndex: 30,
                                }}
                            />
                            <Box
                                role="status"
                                sx={{
                                    ...loadingPillSx,
                                    position: 'absolute',
                                    top: 12,
                                    right: 18,
                                    zIndex: 31,
                                    backdropFilter: 'blur(8px)',
                                    pointerEvents: 'none',
                                }}
                            >
                                <CircularProgress size={13} thickness={5} sx={{ color: '#4f46e5' }} />
                                <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: '#3730a3', fontFamily: FONT }}>
                                    Loading…
                                </Typography>
                            </Box>
                        </>
                    )}
                    <PageErrorBoundary key={location.pathname}>
                        <React.Suspense
                            fallback={
                                <Box sx={{ width: '100%' }} role="status" aria-live="polite">
                                    <LinearProgress sx={progressSx} />
                                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 2 }}>
                                        <Box sx={{ ...loadingPillSx, bgcolor: '#fff' }}>
                                            <CircularProgress size={14} thickness={5} sx={{ color: '#4f46e5' }} />
                                            <Typography sx={{ fontSize: '0.74rem', fontWeight: 700, color: '#3730a3', fontFamily: FONT }}>
                                                Loading page…
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Box>
                            }
                        >
                            <Outlet />
                        </React.Suspense>
                    </PageErrorBoundary>
                </Box>

                {/* Footer */}
                <Box
                    component="footer"
                    sx={{
                        position: 'relative',
                        mt: 'auto', py: 2.25, px: { xs: 2, md: 3 },
                        bgcolor: alpha('#ffffff', 0.92),
                        backdropFilter: 'blur(8px)',
                        '&::before': {
                            content: '""', position: 'absolute', top: 0, left: 0, right: 0, height: 2,
                            background: RAINBOW, opacity: 0.75,
                        },
                    }}
                >
                    <Box
                        sx={{
                            maxWidth: '1400px', mx: 'auto',
                            display: 'flex',
                            flexDirection: { xs: 'column', md: 'row' },
                            justifyContent: 'space-between',
                            alignItems: { xs: 'flex-start', md: 'center' },
                            gap: 1.5,
                        }}
                    >
                        <Typography sx={{ fontFamily: FONT, color: '#6b7280', fontSize: '0.74rem', display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
                            © {new Date().getFullYear()}
                            <Box component="span" sx={{
                                fontWeight: 800,
                                background: 'linear-gradient(90deg,#1a3c6e,#7c3aed)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}>
                                {schoolDisplayName}{activeSessionLabel ? ` • ${activeSessionLabel}` : ''}
                            </Box>
                            . All rights reserved.
                        </Typography>

                        <Box component="nav" aria-label="Footer links" sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 1.5, md: 3 }, order: { xs: 3, md: 2 } }}>
                            {FOOTER_LINKS.map((l) => (
                                <Typography
                                    key={l.to}
                                    component={RouterLink}
                                    to={l.to}
                                    sx={{
                                        fontFamily: FONT, color: '#6b7280', fontSize: '0.74rem',
                                        textDecoration: 'none', position: 'relative',
                                        transition: 'color .25s',
                                        '&::after': {
                                            content: '""', position: 'absolute', left: 0, bottom: -2,
                                            height: 2, width: '100%', bgcolor: l.color, borderRadius: '1px',
                                            transform: 'scaleX(0)', transformOrigin: 'left',
                                            transition: `transform .3s ${EASE}`,
                                        },
                                        '&:hover, &:focus-visible': { color: l.color, '&::after': { transform: 'scaleX(1)' } },
                                    }}
                                >
                                    {l.label}
                                </Typography>
                            ))}
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, order: { xs: 2, md: 3 } }}>
                            <Chip
                                label={`v${new Date().getFullYear()}.1.0`}
                                size="small"
                                sx={{
                                    height: 20, fontSize: '0.64rem', fontWeight: 700, borderRadius: R,
                                    color: '#fff',
                                    background: 'linear-gradient(90deg,#10b981,#3b82f6)',
                                }}
                            />
                            <Typography sx={{ color: '#9ca3af', fontSize: '0.68rem', display: { xs: 'none', sm: 'block' } }}>
                                Powered by {APP_NAME}
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            </Box>

            {/* ── Logout Confirm Dialog ── */}
            <Dialog
                open={confirmLogout}
                onClose={() => setConfirmLogout(false)}
                maxWidth="xs"
                fullWidth
                aria-labelledby="logout-dialog-title"
                slotProps={{
                    paper: {
                        sx: {
                            borderRadius: R, fontFamily: FONT,
                            borderTop: '4px solid #ef4444',
                            boxShadow: '0 24px 64px rgba(239,68,68,0.18)',
                            ...motion(pop, '0.3s'),
                        },
                    },
                }}
            >
                <DialogTitle id="logout-dialog-title" sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.95rem', pb: 1, display: 'flex', alignItems: 'center', gap: 1.25 }}>
                    <Box sx={{
                        width: 34, height: 34, borderRadius: R, display: 'grid', placeItems: 'center',
                        color: '#ef4444', bgcolor: alpha('#ef4444', 0.12),
                    }}>
                        <LogoutIcon sx={{ fontSize: 18 }} />
                    </Box>
                    Confirm logout
                </DialogTitle>
                <DialogContent>
                    <Typography sx={{ fontFamily: FONT, color: 'text.secondary', fontSize: '0.8rem' }}>
                        You will be signed out from your account. Any unsaved changes may be lost.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ p: 2, pt: 1, gap: 1 }}>
                    <Button
                        onClick={() => setConfirmLogout(false)}
                        variant="outlined"
                        autoFocus
                        sx={{
                            borderRadius: R, textTransform: 'none', fontWeight: 700,
                            fontFamily: FONT, fontSize: '0.78rem', borderColor: '#ddd', color: '#555',
                            transition: `all .25s ${EASE}`,
                            '&:hover': { borderColor: '#7c8ffc', bgcolor: alpha('#7c8ffc', 0.08), color: '#4f46e5' },
                        }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={() => { setConfirmLogout(false); navigate('/logout'); }}
                        variant="contained"
                        color="error"
                        sx={{
                            borderRadius: R, textTransform: 'none', fontWeight: 800,
                            fontFamily: FONT, fontSize: '0.78rem', boxShadow: 'none',
                            background: 'linear-gradient(135deg,#f43f5e,#ef4444)',
                            transition: `all .25s ${EASE}`,
                            '&:hover': { boxShadow: '0 8px 20px rgba(239,68,68,0.4)', transform: 'translateY(-1px)' },
                        }}
                    >
                        Logout
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}