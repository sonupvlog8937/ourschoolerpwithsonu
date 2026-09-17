import * as React from 'react';
import { styled, useTheme } from '@mui/material/styles';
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
import TextField from '@mui/material/TextField';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import { alpha } from '@mui/material/styles';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import InputAdornment from '@mui/material/InputAdornment';

import { Outlet, useLocation, useNavigate } from 'react-router-dom';

import DashboardIcon from '@mui/icons-material/Dashboard';
import GradingIcon from '@mui/icons-material/Grading';
import RecentActorsIcon from '@mui/icons-material/RecentActors';
import LogoutIcon from '@mui/icons-material/Logout';
import SearchIcon from '@mui/icons-material/Search';
import FrontDeskIcon from '@mui/icons-material/SupportAgent';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';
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
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import WebIcon from '@mui/icons-material/Web';
import GroupsIcon from '@mui/icons-material/Groups';
import BarChartIcon from '@mui/icons-material/BarChart';
import SettingsIcon from '@mui/icons-material/Settings';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';

import { APP_NAME, LOGO_URL } from '../branding';
import { AuthContext } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

// ─── Constants ────────────────────────────────────────────────────────────────
const DRAWER_WIDTH = 264;

const SB_BG     = '#1e2130';
const SB_HOVER  = '#2a2f47';
const SB_ACTIVE = '#2d3350';
const SB_BORDER = '#2e3348';
const SB_ICON   = '#7b82a8';
const SB_TEXT   = '#b8bdd8';
const SB_ACCENT = '#7c8ffc';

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

// ─── Styled Components ────────────────────────────────────────────────────────
const openedMixin = (theme) => ({
    width: DRAWER_WIDTH,
    transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
    }),
    overflowX: 'hidden',
});

const closedMixin = (theme) => ({
    transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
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
    backgroundColor: '#ffffff',
    color: '#1a1a2e',
    boxShadow: '0 1px 0 rgba(0,0,0,0.08)',
    transition: theme.transitions.create(['width', 'margin'], {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
    }),
    variants: [
        {
            props: ({ open }) => open,
            style: {
                marginLeft: DRAWER_WIDTH,
                width: `calc(100% - ${DRAWER_WIDTH}px)`,
                transition: theme.transitions.create(['width', 'margin'], {
                    easing: theme.transitions.easing.sharp,
                    duration: theme.transitions.duration.enteringScreen,
                }),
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
const NAV_ITEMS = [
    { link: '/school', label: 'Dashboard', icon: DashboardIcon },
    
    // Master Configuration Module
    {
        label: 'Master Configuration', icon: SettingsIcon,
        children: [
            { link: '/school/master/session', label: 'Session' },
            { link: '/school/master/school-info', label: 'School Info' },
            { link: '/school/master/rooms-assign', label: 'Rooms Assign' },
            { link: '/school/master/app-version', label: 'App Version' },
            { link: '/school/master/house-name', label: 'House Name' },
            { link: '/school/master/hobby-group', label: 'Hobby Group' },
            { link: '/school/master/religion', label: 'Religion' },
            { link: '/school/master/disabilities', label: 'Disabilities' },
            { link: '/school/master/designation', label: 'Designation' },
            { link: '/school/master/department', label: 'Department' },
            { link: '/school/master/library-setting', label: 'Library Setting' },
            { link: '/school/master/general-settings', label: 'General Settings' },
            { link: '/school/master/online-payment', label: 'Online Payment' },
            { link: '/school/master/payment-method', label: 'Payment Method' },
            { link: '/school/master/sms-settings', label: 'SMS Settings' },
            { link: '/school/master/sms-template', label: 'SMS Template' },
            { link: '/school/master/biometric-device', label: 'Biometric Device' },
            { link: '/school/master/school-shifts', label: 'School Shifts' },
            { link: '/school/master/working-days-template', label: 'Working Days Template' },
            { link: '/school/master/school-config', label: 'School Config' },
            { link: '/school/master/boards', label: 'Boards' },
            { link: '/school/master/enquiry-statuses', label: 'Enquiry Statuses' },
            { link: '/school/master/enquiry-sources', label: 'Enquiry Sources' },
        ],
    },
    
    // Dashboards Module
    {
        label: 'Dashboards', icon: DashboardIcon,
        children: [
            { link: '/school', label: 'Dashboard' },
            { link: '/school/dashboard/staff', label: 'Staff Dashboard' },
            { link: '/school/dashboard/accounts', label: 'Accounts Dashboard' },
            { link: '/school/dashboard/fee-assignment', label: 'Fee Assignment Dashboard' },
            { link: '/school/dashboard/inventory', label: 'Inventory Dashboard' },
            { link: '/school/dashboard/library', label: 'Library Dashboard' },
            { link: '/school/dashboard/follow-up', label: 'Follow-up Dashboard' },
            { link: '/school/dashboard/complaint', label: 'Complaint Dashboard' },
            { link: '/school/dashboard/visitor', label: 'Visitor Dashboard' },
            { link: '/school/dashboard/chat', label: 'Chat Dashboard' },
            { link: '/school/dashboard/user-activity', label: 'User Activity' },
        ],
    },
    
    // Academics Module
    {
        label: 'Academics', icon: SchoolIcon,
        children: [
            { link: '/school/class', label: 'Sections' },
            { link: '/school/subject', label: 'Classes' },
            { link: '/school/academics/subject', label: 'Subject' },
            { link: '/school/academics/assign-class-teacher', label: 'Assign Class Teacher' },
            { link: '/school/academics/timing-configuration', label: 'Timing Configuration' },
            { link: '/school/periods', label: 'Student Time Table' },
            { link: '/school/academics/teachers-timetable', label: 'Teachers TimeTable' },
            { link: '/school/assign-period', label: 'Change Time Arrangement' },
            { link: '/school/academics/mark-absent-user-status', label: 'Mark Absent User Status' },
        ],
    },
    
    // Communicate Module
    {
        label: 'Communicate', icon: CampaignIcon,
        children: [
            { link: '/school/communicate/group-message', label: 'Group Message' },
            { link: '/school/communicate/particular-student', label: 'Particular Student Message' },
            { link: '/school/communicate/particular-staff', label: 'Particular Staff Message' },
            { link: '/school/communicate/particular-number-sms', label: 'Particular Number SMS' },
            { link: '/school/communicate/particular-email', label: 'Particular Email Address' },
            { link: '/school/homework/list', label: 'Homework' },
            { link: '/school/communicate/holidays', label: 'Holidays' },
            { link: '/school/communicate/events', label: 'Events' },
            { link: '/school/communicate/academic-calendar', label: 'Academic Calendar' },
            { link: '/school/communicate/birthday', label: 'Birthday' },
            { link: '/school/communicate/gallery', label: 'Gallery' },
            { link: '/school/communicate/hobby-group-members', label: 'Hobby Group Members' },
            { link: '/school/communicate/circular', label: 'Circular' },
            { link: '/school/communicate/popups', label: 'Popups' },
            { link: '/school/communicate/home-content', label: 'Home Content' },
            { link: '/school/communicate/sms-student-username', label: 'SMS Student User Name' },
            { link: '/school/communicate/sms-staff-username', label: 'SMS Staff User Name' },
        ],
    },
    
    // Campus Feed Module
    {
        label: 'Campus Feed', icon: WebIcon,
        children: [
            { link: '/school/campus-feed', label: 'Campus Feed' },
        ],
    },
    
    // Student Profile Module
    {
        label: 'Student Profile', icon: GroupAddIcon,
        children: [
            { link: '/school/student-profile/hub', label: 'Profile Hub' },
            { link: '/school/student-profile/pillars', label: 'Pillars' },
            { link: '/school/student-profile/event-types', label: 'Event Types' },
            { link: '/school/student-profile/event-master', label: 'Event Master' },
            { link: '/school/student-profile/all-entries', label: 'All Entries' },
            { link: '/school/student-profile/verification', label: 'Verification' },
            { link: '/school/student-profile/sports-profile', label: 'Sports Profile' },
            { link: '/school/student-profile/sports-setup', label: 'Sports Profile Setup' },
        ],
    },
    
    // School Activity Module
    {
        label: 'School Activity', icon: AssignmentIcon,
        children: [
            { link: '/school/activity/complaint-type', label: 'Complaint Type' },
            { link: '/school/activity/complaint-books', label: 'Complaint Books' },
            { link: '/school/activity/postal', label: 'Postal' },
            { link: '/school/activity/vistor-purposes', label: 'Vistor Purposes' },
            { link: '/school/activity/visitors-books', label: 'Visitors Books' },
            { link: '/school/activity/visitor-qr-code', label: 'Visitor QR Code' },
            { link: '/school/activity/gate-pass', label: 'Gate Pass' },
            { link: '/school/activity/admission-query', label: 'Admission Query' },
            { link: '/school/activity/seat-matrix', label: 'Seat Matrix' },
            { link: '/school/activity/enquiry-qr-code', label: 'Enquiry QR Code' },
            { link: '/school/activity/student-registration', label: 'Student Registration' },
            { link: '/school/activity/student-id-card', label: 'Student Id Card' },
            { link: '/school/activity/achievements', label: 'Achievements' },
        ],
    },
    
    // Student Info Module
    {
        label: 'Student Info', icon: PeopleAltIcon,
        children: [
            { link: '/school/students/admission', label: 'Admission' },
            { link: '/school/students/admission', label: 'Manage Current Student' },
            { link: '/school/students/admission', label: 'Manage Student All Details' },
            { link: '/school/students/passout', label: 'Manage Passout Student' },
            { link: '/school/students/leaving-certificate', label: 'Leaving Certificate Report' },
            { link: '/school/students/dropout', label: 'Manage Dropout Student' },
            { link: '/school/students/dropout-passout', label: 'Dropout/Passout Student' },
            { link: '/school/students/promote', label: 'Promote Student' },
            { link: '/school/attendance', label: 'Student Attendance' },
            { link: '/school/students/attendance-message', label: 'Student Attendance Message' },
            { link: '/school/leave/apply', label: 'Apply Student Leave' },
            { link: '/school/leave/records', label: 'Student Leave Records' },
            { link: '/school/leave/quota', label: 'Student Leave Quota' },
            { link: '/school/students/remarks', label: 'Student Remarks' },
            { link: '/school/students/performance', label: 'Student Performance' },
        ],
    },
    
    // Student Fee Module
    {
        label: 'Student Fee', icon: PaymentIcon,
        children: [
            { link: '/school/fees/schedule-class-wise', label: 'Fee Schedule (Class-wise)' },
            { link: '/school/fees/term', label: 'Fee Term' },
            { link: '/school/fees/type', label: 'Fee Type' },
            { link: '/school/fees/rebate-rules', label: 'Fee Rebate Rules' },
            { link: '/school/fees/group', label: 'Fee Group' },
            { link: '/school/fees/multi-group-assign', label: 'Multi Group Assign' },
            { link: '/school/fees/back-dues', label: 'Student Back Dues' },
            { link: '/school/fee-collection', label: 'Fee Payment' },
            { link: '/school/fees/adjustment-approvals', label: 'Fee Adjustment Approvals' },
            { link: '/school/fees/reminder', label: 'Fee Reminder' },
            { link: '/school/fees/demand-notice', label: 'Fee Demand Notice' },
            { link: '/school/fees/demand-notice-termwise', label: 'Fee Demand Notice Termwise' },
            { link: '/school/fees/promote-structure', label: 'Promote Fee Structure' },
            { link: '/school/fees/promote-back-dues', label: 'Promote Back Dues' },
        ],
    },
    
    // Exam Module
    {
        label: 'Exam', icon: GradingIcon,
        children: [
            { link: '/school/exam/terms', label: 'Exam Terms' },
            { link: '/school/exam/common-type', label: 'Exam Common Type' },
            { link: '/school/exam/type', label: 'Exam Type' },
            { link: '/school/exam/grading-system', label: 'Grading System' },
            { link: '/school/exam/system', label: 'Exam System' },
            { link: '/school/exam/co-scholastic-grade', label: 'Co-Scholastic Grade System' },
            { link: '/school/exam/co-scholastic-area', label: 'Co-Scholastic Area' },
            { link: '/school/exam/schedule', label: 'Exam Schedule' },
            { link: '/school/exam/online-exam', label: 'Online Exam' },
            { link: '/school/examinations', label: 'Hall Ticket' },
            { link: '/school/exam/marks-multi-subject', label: 'Exam Marks Multi Subject' },
            { link: '/school/exam/subject-remarks-all', label: 'Subject Remarks (All Subjects)' },
            { link: '/school/exam/subject-remarks', label: 'Subject Remarks' },
            { link: '/school/examinations/marks', label: 'Exam Marks' },
            { link: '/school/exam/co-scholastic-marks', label: 'Co-Scholastic Marks' },
            { link: '/school/exam/marks-report', label: 'Exam Marks Report' },
            { link: '/school/exam/report-card', label: 'Report Card' },
            { link: '/school/exam/promote-structure', label: 'Promote Exam Structure' },
            { link: '/school/exam/test-assignment', label: 'Test Assignment' },
            { link: '/school/exam/bulk-attendance-update', label: 'Bulk Attendance Update' },
            { link: '/school/exam/system-config', label: 'Exam System Config' },
        ],
    },
    
    // Student Bank Module
    {
        label: 'Student Bank', icon: CreditCardIcon,
        children: [
            { link: '/school/student-bank/wallets', label: 'Wallets' },
            { link: '/school/student-bank/transactions', label: 'Transaction Report' },
        ],
    },
    
    // Accounts Module
    {
        label: 'Accounts', icon: AttachMoneyIcon,
        children: [
            { link: '/school/accounts/payment-requests', label: 'Payment Requests' },
            { link: '/school/accounts/event-collections', label: 'Event Collections' },
            { link: '/school/income/category', label: 'Income Category' },
            { link: '/school/expenses/category', label: 'Expense Category' },
            { link: '/school/accounts/account-head', label: 'Account Head' },
            { link: '/school/income/add', label: 'Income' },
            { link: '/school/expenses/add', label: 'Expenses' },
            { link: '/school/accounts/income-report', label: 'Income Report' },
            { link: '/school/accounts/expense-report', label: 'Expense Report' },
            { link: '/school/accounts/daily-monthly-report', label: 'Daily/Monthly Accounts Report' },
            { link: '/school/accounts/overall-summary', label: 'Overall Accounts Summary' },
            { link: '/school/accounts/group-wise-overall', label: 'Group Wise Overall' },
        ],
    },
    
    // Store Room Module
    {
        label: 'Store Room', icon: InventoryIcon,
        children: [
            { link: '/school/store/dashboard', label: 'Dashboard' },
            { link: '/school/store/rooms', label: 'Rooms' },
            { link: '/school/inventory/items', label: 'Items' },
            { link: '/school/store/current-stock', label: 'Current Stock' },
            { link: '/school/store/transactions', label: 'Transactions' },
        ],
    },
    
    // Human Resource Module
    {
        label: 'Human Resource', icon: PeopleAltIcon,
        children: [
            { link: '/school/hr/add-staff', label: 'Add Staff' },
            { link: '/school/teachers', label: 'Manage Staff' },
            { link: '/school/hr/payroll', label: 'Payroll' },
            { link: '/school/hr/staff-attendance', label: 'Staff Attendance' },
        ],
    },
    
    // Leave Module
    {
        label: 'Leave', icon: AssignmentIcon,
        children: [
            { link: '/school/leave/type', label: 'Leave Type' },
            { link: '/school/leave/define-policy', label: 'Define Leave Policy' },
            { link: '/school/leave/apply-staff', label: 'Apply Staff Leave' },
            { link: '/school/leave/staff-requests', label: 'Staff Leave Requests' },
            { link: '/school/leave/staff-balance', label: 'Staff Leave Balance' },
        ],
    },
    
    // Inventory Module
    {
        label: 'Inventory', icon: InventoryIcon,
        children: [
            { link: '/school/inventory/item-category', label: 'Item Category' },
            { link: '/school/inventory/add-item', label: 'Add Item' },
            { link: '/school/inventory/item-bundle', label: 'Item Bundle' },
            { link: '/school/inventory/supplier-list', label: 'Suplier List' },
            { link: '/school/inventory/purchase', label: 'Purchase' },
            { link: '/school/inventory/sell', label: 'Sell' },
            { link: '/school/inventory/sell-collection', label: 'Sell Collection Report' },
            { link: '/school/inventory/cancelled-invoice', label: 'Cancelled Invoice' },
            { link: '/school/inventory/return-invoice', label: 'Return Invoice Report' },
            { link: '/school/inventory/item-receive-sell', label: 'Item Receive Sell Report' },
        ],
    },
    
    // Curriculum Planning Module
    {
        label: 'Curriculum Planning', icon: AutoStoriesIcon,
        children: [
            { link: '/school/curriculum/frameworks', label: 'Frameworks' },
            { link: '/school/curriculum/curriculum-maps', label: 'Curriculum Maps' },
            { link: '/school/curriculum/resource-library', label: 'Resource Library' },
            { link: '/school/curriculum/review-dashboard', label: 'Review Dashboard' },
        ],
    },
    
    // Report Module
    {
        label: 'Report', icon: BarChartIcon,
        children: [
            { link: '/school/reports/downloads', label: 'Report Downloads' },
            { link: '/school/reports/campus-feed-engagement', label: 'Campus Feed Engagement' },
            { link: '/school/reports/student-leave', label: 'Student Leave Report' },
            { link: '/school/reports/receipt-wise-fee', label: 'Receipt wise Fee collection' },
            { link: '/school/reports/fee-collected', label: 'Fee Collected Report' },
            { link: '/school/reports/fee-discount', label: 'Fee Discount Report' },
            { link: '/school/reports/fee-type-term-wise', label: 'Fee Type/Term Wise Report' },
            { link: '/school/reports/datewise-fee-collected', label: 'Datewise Fee Collected Report' },
            { link: '/school/reports/termwise-fee-collected', label: 'Termwise Fee Collected Report' },
            { link: '/school/reports/fee-balance', label: 'Fee Balance Report' },
            { link: '/school/reports/termwise-balance', label: 'Termwise Balance Report' },
            { link: '/school/reports/fee-type-termwise-balance', label: 'Fee Type/Termwise Balance Report' },
            { link: '/school/reports/fee-adjustment', label: 'Fee Adjustment Report' },
            { link: '/school/reports/classwise-balance-summary', label: 'Classwise Balance Summary' },
            { link: '/school/reports/term-wise-fee', label: 'Term Wise Fee Report' },
            { link: '/school/reports/student-more-balance', label: 'Student with More Balance' },
            { link: '/school/reports/fee-due-date', label: 'Fee Due Date Report' },
            { link: '/school/reports/fee-rebate', label: 'Fee Rebate Report' },
            { link: '/school/reports/deleted-fee-receipt', label: 'Deleted Fee Receipt Report' },
            { link: '/school/reports/sell-summary', label: 'Sell Summary Report' },
            { link: '/school/reports/purchase-summary', label: 'Purchase Summary Report' },
            { link: '/school/reports/inventory-stock', label: 'Inventory Stock Report' },
            { link: '/school/reports/route-student', label: 'Route Student Report' },
            { link: '/school/reports/transport-stoppage-fee', label: 'Transport Stoppage Fee Report' },
        ],
    },
    
    // Timetable Module
    {
        label: 'Timetable', icon: AssignmentIcon,
        children: [
            { link: '/school/timetable/configurations', label: 'Configurations' },
            { link: '/school/timetable/subject-requirements', label: 'Subject Requirements' },
            { link: '/school/timetable/teacher-workload', label: 'Teacher Workload' },
            { link: '/school/timetable/generate', label: 'Generate Timetable' },
            { link: '/school/periods', label: 'View Active Timetable' },
        ],
    },
    
    // Transport Module
    {
        label: 'Transport', icon: DirectionsBusIcon,
        children: [
            { link: '/school/transport/routes', label: 'Route' },
            { link: '/school/transport/stoppage', label: 'Stoppage' },
            { link: '/school/transport/assign-student', label: 'Assign Student' },
            { link: '/school/transport/vehicles', label: 'Vehicles' },
            { link: '/school/transport/route-student-sms', label: 'Route Student SMS' },
        ],
    },
    
    // Hostel Module
    {
        label: 'Hostel', icon: HotelIcon,
        children: [
            { link: '/school/hostel/room-type', label: 'Room Type' },
            { link: '/school/hostel/hostels', label: 'Hostels' },
            { link: '/school/hostel/rooms', label: 'Hostel Rooms' },
            { link: '/school/hostel/assign-fee', label: 'Assign Hostel Fee' },
        ],
    },
    
    // Library Module
    {
        label: 'Library', icon: LocalLibraryIcon,
        children: [
            { link: '/school/library/book-list', label: 'Book List' },
            { link: '/school/library/issue-logs', label: 'Issue logs' },
        ],
    },
    
    // Online Classes Module
    {
        label: 'Online Classes', icon: ComputerIcon,
        children: [
            { link: '/school/online-classes/course', label: 'Course' },
            { link: '/school/online-classes/lesson-report', label: 'Lesson Report' },
            { link: '/school/online-classes/live-class', label: 'Live Class' },
            { link: '/school/online-classes/live-dashboard', label: 'Live Class Dashboard' },
            { link: '/school/online-classes/my-classrooms', label: 'My Classrooms' },
        ],
    },
    
    // Academic Content Module
    {
        label: 'Academic Content', icon: AutoStoriesIcon,
        children: [
            { link: '/school/content/content-types', label: 'Content Types' },
            { link: '/school/study-material/upload', label: 'Upload Content' },
        ],
    },
    
    // Import Export Module
    {
        label: 'Import Export', icon: DownloadIcon,
        children: [
            { link: '/school/import/student-data', label: 'Upload Student Data' },
            { link: '/school/import/student-biometric', label: 'Upload Student Biometric' },
        ],
    },
    
    // Access Control Module
    {
        label: 'Access Control', icon: SettingsIcon,
        children: [
            { link: '/school/access/control', label: 'Access Control' },
        ],
    },
    
    // Parent Accounts Module
    {
        label: 'Parent Accounts', icon: GroupsIcon,
        children: [
            { link: '/school/parent-accounts', label: 'Parent Accounts' },
        ],
    },
    
    // Website Configuration Module
    {
        label: 'Website Configuration', icon: WebIcon,
        children: [
            { link: '/school/website/gallery', label: 'Gallery' },
            { link: '/school/website/bulletin-board', label: 'Bulletin Board' },
            { link: '/school/website/public-disclosure', label: 'Public Disclosure' },
        ],
    },
    
    // Behaviour Module
    {
        label: 'Behaviour', icon: AssignmentIcon,
        children: [
            { link: '/school/behaviour/quick-log', label: 'Quick Log' },
            { link: '/school/behaviour/escalation-tickets', label: 'Escalation Tickets' },
            { link: '/school/behaviour/reports', label: 'Reports' },
            { link: '/school/behaviour/class-roster', label: 'Class Roster' },
            { link: '/school/behaviour/categories', label: 'Categories' },
            { link: '/school/behaviour/escalation-levels', label: 'Escalation Levels' },
            { link: '/school/behaviour/my-escalations', label: 'My Escalations' },
            { link: '/school/behaviour/staff-student', label: 'Staff ↔ Student' },
            { link: '/school/behaviour/my-students', label: 'My Students' },
        ],
    },
    
    { link: '/logout', label: 'Log Out', icon: LogoutIcon },
];

// ─── Shared Sidebar Content ───────────────────────────────────────────────────
function SidebarContent({ open, query, setQuery, filteredNav, expandedLabel, handleToggleExpand, handleNavigation, handleClose, isActive, isGroupActive, theme }) {
    return (
        <>
            {/* Header */}
            <DrawerHeader sx={{
                justifyContent: 'space-between',
                px: 1.5,
                minHeight: '58px !important',
                borderBottom: `1px solid ${SB_BORDER}`,
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, overflow: 'hidden' }}>
                    <Box
                        component="img"
                        src={LOGO_URL}
                        alt={`${APP_NAME} logo`}
                        sx={{ width: 34, height: 34, borderRadius: 2, flexShrink: 0 }}
                    />
                    {open && (
                        <Box sx={{ overflow: 'hidden' }}>
                            <Typography sx={{
                                fontWeight: 900, fontSize: '0.9rem',
                                letterSpacing: '-0.02em', lineHeight: 1.2,
                                color: '#ffffff', whiteSpace: 'nowrap',
                            }}>
                                {APP_NAME}
                            </Typography>
                            <Chip
                                size="small"
                                label="School Admin"
                                sx={{
                                    height: 18, mt: 0.4,
                                    fontWeight: 700, fontSize: '0.65rem',
                                    bgcolor: alpha(SB_ACCENT, 0.18),
                                    color: SB_ACCENT,
                                }}
                            />
                        </Box>
                    )}
                </Box>
                <IconButton
                    onClick={handleClose}
                    size="small"
                    sx={{
                        border: `1px solid ${SB_BORDER}`,
                        borderRadius: 2, p: 0.6,
                        color: SB_ICON, flexShrink: 0,
                        '&:hover': { bgcolor: SB_HOVER, color: '#fff' },
                    }}
                >
                    {theme.direction === 'rtl'
                        ? <ChevronRightIcon fontSize="small" />
                        : <ChevronLeftIcon fontSize="small" />}
                </IconButton>
            </DrawerHeader>

            {/* Search — only when expanded */}
            {open && (
                <Box sx={{ px: 1.5, py: 1.25, borderBottom: `1px solid ${SB_BORDER}` }}>
                    <TextField
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        size="small"
                        placeholder="Search menu..."
                        fullWidth
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon sx={{ fontSize: 16, color: SB_ICON }} />
                                </InputAdornment>
                            ),
                        }}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                borderRadius: 2,
                                fontSize: '0.8125rem',
                                bgcolor: alpha('#ffffff', 0.05),
                                color: '#fff',
                                '& fieldset': { borderColor: SB_BORDER },
                                '&:hover fieldset': { borderColor: alpha(SB_ACCENT, 0.5) },
                                '&.Mui-focused fieldset': { borderColor: SB_ACCENT, borderWidth: 1.5 },
                                '& input::placeholder': { color: SB_ICON, opacity: 1 },
                            },
                        }}
                    />
                </Box>
            )}

            {/* Nav List */}
            <List sx={{
                flexGrow: 1, overflowY: 'auto', overflowX: 'hidden',
                px: open ? 1 : 0.5, py: 1,
                '&::-webkit-scrollbar': { width: 3 },
                '&::-webkit-scrollbar-thumb': { borderRadius: 4, bgcolor: alpha('#fff', 0.10) },
                '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
            }}>
                {filteredNav.map((navItem, index) => {
                    const isLogout    = navItem.link === '/logout';
                    const hasChildren = !!navItem.children?.length;
                    const groupActive = isGroupActive(navItem);
                    const active      = !hasChildren && isActive(navItem.link);
                    const expanded    = expandedLabel === navItem.label;
                    const Icon        = navItem.icon;

                    const parentBtn = (
                        <ListItemButton
                            selected={active || groupActive}
                            onClick={() =>
                                hasChildren
                                    ? handleToggleExpand(navItem.label)
                                    : handleNavigation(navItem.link)
                            }
                            sx={{
                                minHeight: 42,
                                px: open ? 1.5 : 1.25,
                                mb: 0.25,
                                borderRadius: 1.5,
                                justifyContent: open ? 'initial' : 'center',
                                color: isLogout ? '#fc8181' : SB_TEXT,
                                transition: 'all 0.15s ease',
                                '&.Mui-selected': {
                                    bgcolor: SB_ACTIVE,
                                    color: '#ffffff',
                                    '& .MuiListItemIcon-root': { color: SB_ACCENT },
                                    '&:hover': { bgcolor: alpha(SB_ACCENT, 0.22) },
                                },
                                '&:hover': {
                                    bgcolor: isLogout ? alpha('#fc8181', 0.10) : SB_HOVER,
                                    color: isLogout ? '#fc8181' : '#ffffff',
                                    '& .MuiListItemIcon-root': { color: isLogout ? '#fc8181' : SB_ACCENT },
                                },
                            }}
                        >
                            <ListItemIcon sx={{
                                minWidth: 0,
                                mr: open ? 1.5 : 'auto',
                                justifyContent: 'center',
                                color: isLogout ? '#fc8181' : groupActive || active ? SB_ACCENT : SB_ICON,
                                transition: 'color 0.15s',
                            }}>
                                <Icon sx={{ fontSize: 18 }} />
                            </ListItemIcon>
                            <ListItemText
                                primary={navItem.label}
                                primaryTypographyProps={{
                                    fontSize: '0.845rem',
                                    fontWeight: groupActive || active ? 700 : 500,
                                    letterSpacing: '-0.005em',
                                    color: 'inherit',
                                }}
                                sx={{ opacity: open ? 1 : 0, transition: 'opacity 0.2s' }}
                            />
                            {open && hasChildren && (
                                expanded
                                    ? <ExpandLess sx={{ fontSize: 16, color: SB_ICON, ml: 0.5, flexShrink: 0 }} />
                                    : <ExpandMore sx={{ fontSize: 16, color: SB_ICON, ml: 0.5, flexShrink: 0 }} />
                            )}
                        </ListItemButton>
                    );

                    return (
                        <React.Fragment key={index}>
                            {isLogout && <Divider sx={{ my: 1, borderColor: SB_BORDER }} />}
                            <ListItem disablePadding sx={{ display: 'block' }}>
                                {open ? parentBtn : (
                                    <Tooltip
                                        title={navItem.label}
                                        placement="right"
                                        arrow
                                        componentsProps={{
                                            tooltip: {
                                                sx: {
                                                    bgcolor: '#2d3350',
                                                    color: '#fff',
                                                    fontSize: '0.78rem',
                                                    fontWeight: 600,
                                                    borderRadius: 1.5,
                                                    boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
                                                },
                                            },
                                        }}
                                    >
                                        {parentBtn}
                                    </Tooltip>
                                )}
                            </ListItem>
                            {hasChildren && open && (
                                <Collapse in={expanded} timeout="auto" unmountOnExit>
                                    <List disablePadding sx={{ pl: 1, pb: 0.5 }}>
                                        {navItem.children.map((child, ci) => {
                                            const childActive = isActive(child.link);
                                            return (
                                                <ListItem key={ci} disablePadding sx={{ display: 'block' }}>
                                                    <ListItemButton
                                                        selected={childActive}
                                                        onClick={() => handleNavigation(child.link)}
                                                        sx={{
                                                            minHeight: 34,
                                                            px: 1.5, mb: 0.1,
                                                            borderRadius: 1.5,
                                                            transition: 'all 0.13s ease',
                                                            '&.Mui-selected': {
                                                                bgcolor: alpha(SB_ACCENT, 0.12),
                                                                '&:hover': { bgcolor: alpha(SB_ACCENT, 0.18) },
                                                            },
                                                            '&:hover': { bgcolor: SB_HOVER },
                                                        }}
                                                    >
                                                        <ListItemIcon sx={{ minWidth: 0, mr: 1.5, justifyContent: 'center' }}>
                                                            <FiberManualRecordIcon sx={{
                                                                fontSize: childActive ? 7 : 5,
                                                                color: childActive ? SB_ACCENT : alpha('#fff', 0.22),
                                                                transition: 'all 0.15s',
                                                            }} />
                                                        </ListItemIcon>
                                                        <ListItemText
                                                            primary={child.label}
                                                            primaryTypographyProps={{
                                                                fontSize: '0.8rem',
                                                                fontWeight: childActive ? 700 : 400,
                                                                color: childActive ? '#ffffff' : SB_TEXT,
                                                                letterSpacing: '-0.005em',
                                                            }}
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
            <Divider sx={{ borderColor: SB_BORDER }} />
        </>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function School() {
    const theme = useTheme();
    const { user } = React.useContext(AuthContext);
    useDocumentTitle('School', SCHOOL_DOC_TITLE_MAP);

    // mobileOpen  → controls the temporary mobile drawer (open/close)
    // desktopOpen → controls the permanent desktop drawer (expanded/collapsed)
    const [mobileOpen,  setMobileOpen]  = React.useState(false);
    const [desktopOpen, setDesktopOpen] = React.useState(false);
    const [query,        setQuery]       = React.useState('');
    const [confirmLogout, setConfirmLogout] = React.useState(false);
    const [expandedLabel, setExpandedLabel] = React.useState(null);

    const location = useLocation();
    const navigate = useNavigate();
    const schoolDisplayName = user?.school_name || APP_NAME;

    // Mobile: toggle open/close
    const handleMobileToggle = () => setMobileOpen((prev) => !prev);

    // Desktop: expand
    const handleDesktopOpen  = () => setDesktopOpen(true);
    // Desktop: collapse
    const handleDesktopClose = () => { setDesktopOpen(false); setExpandedLabel(null); };

    const handleNavigation = (link) => {
        if (!link) return;
        if (link === '/logout') { setConfirmLogout(true); return; }
        
        // Scroll to top before navigation for smooth transition
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        navigate(link);
        setMobileOpen(false); // auto-close mobile drawer after navigation
    };

    const handleToggleExpand = (label) => {
        if (!desktopOpen && !mobileOpen) { setDesktopOpen(true); setExpandedLabel(label); return; }
        setExpandedLabel((prev) => (prev === label ? null : label));
    };

    const isActive = (link) => {
        if (!link || link === '/logout') return false;
        if (link === '/school') return location.pathname === '/school';
        return location.pathname.startsWith(link);
    };

    const isGroupActive = (item) => {
        if (!item.children) return false;
        return item.children.some((c) => isActive(c.link));
    };

    const filteredNav = React.useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return NAV_ITEMS;
        return NAV_ITEMS.filter((n) => {
            if ((n.label || '').toLowerCase().includes(q)) return true;
            if (n.children) return n.children.some((c) => c.label.toLowerCase().includes(q));
            return false;
        });
    }, [query]);

    const sharedProps = {
        query, setQuery,
        filteredNav,
        expandedLabel,
        handleToggleExpand,
        handleNavigation,
        isActive,
        isGroupActive,
        theme,
    };

    return (
        <Box sx={{ display: 'flex' }}>
            <CssBaseline />

            {/* ── AppBar ── */}
            <AppBar position="fixed" open={desktopOpen}>
                <Toolbar sx={{ minHeight: '58px !important' }}>
                    {/* Mobile menu icon — visible only on small screens */}
                    <IconButton
                        aria-label="open mobile drawer"
                        onClick={handleMobileToggle}
                        edge="start"
                        sx={{
                            mr: 2,
                            color: '#444',
                            border: '1px solid #eee',
                            borderRadius: 2,
                            p: 0.75,
                            display: { xs: 'inline-flex', md: 'none' },
                        }}
                    >
                        <MenuIcon fontSize="small" />
                    </IconButton>

                    {/* Desktop menu icon — visible only on large screens */}
                    <IconButton
                        aria-label="toggle desktop drawer"
                        onClick={desktopOpen ? handleDesktopClose : handleDesktopOpen}
                        edge="start"
                        sx={{
                            mr: 2,
                            color: '#444',
                            border: '1px solid #eee',
                            borderRadius: 2,
                            p: 0.75,
                            display: { xs: 'none', md: 'inline-flex' },
                        }}
                    >
                        <MenuIcon fontSize="small" />
                    </IconButton>

                    <Typography
                        variant="h6"
                        noWrap
                        sx={{ fontWeight: 800, fontSize: '1rem', color: '#1a1a2e', letterSpacing: '-0.01em' }}
                    >
                        {schoolDisplayName}
                    </Typography>
                </Toolbar>
            </AppBar>

            {/* ── Mobile Drawer (temporary overlay, xs/sm only) ── */}
            <MuiDrawer
                variant="temporary"
                open={mobileOpen}
                onClose={handleMobileToggle}
                ModalProps={{ keepMounted: true }}
                sx={{
                    display: { xs: 'block', md: 'none' },
                    '& .MuiDrawer-paper': {
                        width: DRAWER_WIDTH,
                        bgcolor: SB_BG,
                        borderRight: 'none',
                        boxShadow: '4px 0 24px rgba(0,0,0,0.4)',
                        boxSizing: 'border-box',
                    },
                }}
            >
                <SidebarContent
                    {...sharedProps}
                    open={true}
                    handleClose={handleMobileToggle}
                />
            </MuiDrawer>

            {/* ── Desktop Drawer (permanent collapsible, md+ only) ── */}
            <DesktopDrawer
                variant="permanent"
                open={desktopOpen}
                sx={{
                    display: { xs: 'none', md: 'block' },
                    '& .MuiDrawer-paper': {
                        bgcolor: SB_BG,
                        borderRight: 'none',
                        boxShadow: '2px 0 12px rgba(0,0,0,0.15)',
                    },
                }}
            >
                <SidebarContent
                    {...sharedProps}
                    open={desktopOpen}
                    handleClose={handleDesktopClose}
                />
            </DesktopDrawer>

            {/* ── Main Content ── */}
            <Box component="main" sx={{ flexGrow: 1, minHeight: '100vh', bgcolor: '#f7f8fc' }}>
                <DrawerHeader />
                <Outlet />
            </Box>

            {/* ── Logout Confirm Dialog ── */}
            <Dialog
                open={confirmLogout}
                onClose={() => setConfirmLogout(false)}
                maxWidth="xs"
                fullWidth
                PaperProps={{ sx: { borderRadius: 3, boxShadow: '0 8px 32px rgba(0,0,0,0.15)' } }}
            >
                <DialogTitle sx={{ fontWeight: 900, fontSize: '1.05rem', pb: 1 }}>
                    Confirm logout
                </DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                        You will be signed out from your account. Any unsaved changes may be lost.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ p: 2, pt: 1, gap: 1 }}>
                    <Button
                        onClick={() => setConfirmLogout(false)}
                        variant="outlined"
                        sx={{
                            borderRadius: 2, textTransform: 'none', fontWeight: 700,
                            fontSize: '0.875rem', borderColor: '#ddd', color: '#555',
                            '&:hover': { borderColor: '#bbb', bgcolor: '#f5f5f5' },
                        }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={() => { setConfirmLogout(false); navigate('/logout'); }}
                        variant="contained"
                        color="error"
                        sx={{
                            borderRadius: 2, textTransform: 'none', fontWeight: 800,
                            fontSize: '0.875rem', boxShadow: 'none',
                            '&:hover': { boxShadow: 'none' },
                        }}
                    >
                        Logout
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
