// Academics hub groups — grs /academics/*-hub jaisa
export const ACADEMICS_HUBS = [
  {
    id: "core",
    title: "Core Setup",
    subtitle: "Classes, sections, subjects, teachers & timing",
    items: [
      { label: "Classes", link: "/school/academics/classes", desc: "Class list & configuration" },
      { label: "Sections", link: "/school/academics/sections", desc: "Sections per class" },
      { label: "Subjects", link: "/school/academics/subject", desc: "Subject master" },
      { label: "Class Subject Map", link: "/school/master/class-subject", desc: "Subjects per class with periods" },
      { label: "Student Subject Map", link: "/school/master/student-subject", desc: "Per-student subject allocation" },
      { label: "Assign Class Teacher", link: "/school/academics/assign-class-teacher", desc: "Class teacher allocation" },
      { label: "Timing Configuration", link: "/school/academics/timing-configuration", desc: "Period timings & slots" },
    ],
  },
  {
    id: "timetable",
    title: "Timetable",
    subtitle: "Routine generation, viewing & arrangements",
    items: [
      { label: "Configurations", link: "/school/timetable/configurations", desc: "Timetable settings" },
      { label: "Subject Requirements", link: "/school/timetable/subject-requirements", desc: "Periods needed per subject" },
      { label: "Teacher Workload", link: "/school/timetable/teacher-workload", desc: "Periods per teacher" },
      { label: "Generate Timetable", link: "/school/timetable/generate", desc: "Auto timetable generation" },
      { label: "View Active Timetable", link: "/school/timetable/view-active-timetable", desc: "Current routine" },
      { label: "Student Timetable", link: "/school/academics/student-timetable", desc: "Class-wise student routine" },
      { label: "Teachers Timetable", link: "/school/academics/teachers-timetable", desc: "Teacher-wise routine" },
      { label: "Change Time Arrangement", link: "/school/academics/change-time-arrangement", desc: "Swap periods/slots" },
      { label: "Mark Absent User Status", link: "/school/academics/mark-absent-user-status", desc: "Absent marking statuses" },
    ],
  },
  {
    id: "content",
    title: "Content & Curriculum",
    subtitle: "Study material, content types & curriculum planning",
    items: [
      { label: "Content Types", link: "/school/content/content-types", desc: "Content categories" },
      { label: "Upload Content", link: "/school/study-material/upload", desc: "Upload study material" },
      { label: "Study Material", link: "/school/study-material/upload", desc: "Browse materials" },
      { label: "Frameworks", link: "/school/curriculum/frameworks", desc: "Curriculum frameworks" },
      { label: "Curriculum Maps", link: "/school/curriculum/curriculum-maps", desc: "Topic mappings" },
      { label: "Resource Library", link: "/school/curriculum/resource-library", desc: "Learning resources" },
      { label: "Review Dashboard", link: "/school/curriculum/review-dashboard", desc: "Curriculum reviews" },
    ],
  },
  {
    id: "online",
    title: "Online Classes",
    subtitle: "Courses, live classes & classrooms",
    items: [
      { label: "Course", link: "/school/online-classes/course", desc: "Course management" },
      { label: "Live Class", link: "/school/online-classes/live-class", desc: "Schedule live classes" },
      { label: "Live Dashboard", link: "/school/online-classes/live-dashboard", desc: "Live class monitoring" },
      { label: "My Classrooms", link: "/school/online-classes/my-classrooms", desc: "Teacher classrooms" },
      { label: "Lesson Report", link: "/school/online-classes/lesson-report", desc: "Lesson analytics" },
    ],
  },
  {
    id: "assessment",
    title: "Assessment & Homework",
    subtitle: "Exams, marks, homework & results",
    items: [
      { label: "Exam Terms", link: "/school/exam/terms", desc: "Exam terms" },
      { label: "Exam Types", link: "/school/exam/type", desc: "Exam categories" },
      { label: "Exam System", link: "/school/exam/system", desc: "Exam setup" },
      { label: "Grading System", link: "/school/exam/grading-system", desc: "Grade patterns" },
      { label: "Exam Marks", link: "/school/exam/marks", desc: "Marks entry" },
      { label: "Report Card", link: "/school/exam/report-card", desc: "Generate report cards" },
      { label: "Hall Ticket", link: "/school/exam/hall-ticket", desc: "Admit cards" },
      { label: "Homework", link: "/school/communicate/homework", desc: "Assign & review homework" },
      { label: "Online Exam", link: "/school/exam/online-exam", desc: "Online tests" },
    ],
  },
];

export const getAcademicsHub = (id) => ACADEMICS_HUBS.find((h) => h.id === id);
export default ACADEMICS_HUBS;
