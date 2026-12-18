// Exam hub groups — mapped to live backend resources for dynamic stats, readiness & quick actions
export const EXAM_HUBS = [
  {
    id: "config",
    title: "Exam Configuration",
    subtitle: "Terms, types, systems, schedules & grading setup",
    items: [
      { label: "Exam Terms", link: "/school/exam/terms", desc: "Term master per academic session", resource: "terms", icon: "terms", step: 1, required: true, quickAdd: "terms" },
      { label: "Exam Common Type", link: "/school/exam/common-type", desc: "Common exam types & default weightage", resource: "common-type", icon: "commonType", step: 2 },
      { label: "Exam Type", link: "/school/exam/type", desc: "Exam type master linked to common types", resource: "type", icon: "examType", step: 3, required: true, quickAdd: "type" },
      { label: "Grading System", link: "/school/exam/grading-system", desc: "Grade bands, grade points & remarks", resource: "grading-system", icon: "grading", step: 4, required: true },
      { label: "Exam System", link: "/school/exam/system", desc: "Class-wise subjects, terms & grading setup", resource: "system", icon: "system", step: 5, required: true },
      { label: "Exam Schedule", link: "/school/exam/schedule", desc: "Subject-wise exam timetable & seating", resource: "schedule", icon: "schedule", step: 6, required: true },
      { label: "System Config", link: "/school/exam/system-config", desc: "Global exam flags & pass parameters", resource: "system-config", icon: "sysConfig", step: 7, quickAdd: "system-config" },
      { label: "Promote Exam Structure", link: "/school/exam/promote-structure", desc: "Carry exam structures to next session", resource: "promote-structure", icon: "promote", step: 8 },
    ],
  },
  {
    id: "conduct",
    title: "Exam Conduct",
    subtitle: "Hall tickets, assignments, attendance & online exams",
    items: [
      { label: "Hall Ticket", link: "/school/exam/hall-ticket", desc: "Generate & print admit cards & seating list", resource: "hall-ticket", icon: "hallTicket", required: true },
      { label: "Test Assignment", link: "/school/exam/test-assignment", desc: "Assign tests & exams to classes", resource: "test-assignment", icon: "assignment" },
      { label: "Bulk Attendance Update", link: "/school/exam/bulk-attendance-update", desc: "Mark exam attendance in bulk", resource: "bulk-attendance-update", icon: "attendance" },
      { label: "Online Exam", link: "/school/exam/online-exam", desc: "Online exam setup & schedule", resource: "online-exam", icon: "onlineExam" },
      { label: "Upload Questions", link: "/school/exam/questions", desc: "Question bank for online exams", resource: "questions", icon: "questions" },
    ],
  },
  {
    id: "marks",
    title: "Marks & Reports",
    subtitle: "Marks entry, subject remarks, register & report cards",
    items: [
      { label: "Exam Marks", link: "/school/exam/marks", desc: "Single subject marks entry", resource: "marks", icon: "marks", required: true },
      { label: "Marks Multi Subject", link: "/school/exam/marks-multi-subject", desc: "Bulk multi-subject marks entry", resource: "marks-multi-subject", icon: "multiMarks" },
      { label: "Co-Scholastic Marks", link: "/school/exam/co-scholastic-marks", desc: "Co-scholastic activity grading", resource: "co-scholastic-marks", icon: "coMarks" },
      { label: "Subject Remarks", link: "/school/exam/subject-remarks", desc: "Single-subject student remarks", resource: "subject-remarks", icon: "remarks" },
      { label: "Subject Remarks (All)", link: "/school/exam/subject-remarks-all", desc: "All-subjects grid & Excel remarks", resource: "subject-remarks-all", icon: "remarksAll" },
      { label: "Marks Report", link: "/school/exam/marks-report", desc: "Consolidated marks register & PDF", resource: "marks-report", icon: "marksReport" },
      { label: "Report Card", link: "/school/exam/report-card", desc: "Student report cards & live settings", resource: "report-card", icon: "reportCard", required: true },
      { label: "Report Card Settings", link: "/school/exam/report-card-settings", desc: "Fields, formats, weightage & colors", resource: "report-card-config", icon: "rcSettings" },
      { label: "Report Card Generator", link: "/school/exam/report-card-generator", desc: "Bulk generate & download PDF", resource: "report-card-generation", icon: "rcGen" },
    ],
  },
  {
    id: "co-scholastic",
    title: "Co-Scholastic",
    subtitle: "Activity areas, grade scales & student evaluation",
    items: [
      { label: "Co-Scholastic Areas", link: "/school/exam/co-scholastic-area", desc: "Activity areas master", resource: "co-scholastic-area", icon: "coArea", required: true },
      { label: "Co-Scholastic Grade", link: "/school/exam/co-scholastic-grade", desc: "Co-scholastic grade point system", resource: "co-scholastic-grade", icon: "coGrade", required: true },
      { label: "Co-Scholastic Marks", link: "/school/exam/co-scholastic-marks", desc: "Student co-scholastic marks entry", resource: "co-scholastic-marks", icon: "coMarks", required: true },
    ],
  },
];

export const getExamHub = (id) => EXAM_HUBS.find((h) => h.id === id);
export default EXAM_HUBS;
