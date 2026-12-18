// Student Info hub groups — grs /student/* jaisa
export const STUDENT_INFO_HUBS = [
  {
    id: "records",
    title: "Student Records",
    subtitle: "Admission, current, passout & details",
    items: [
      { label: "Admission", link: "/school/students/admission", desc: "New student admission form" },
      { label: "Manage Current Student", link: "/school/students/current", desc: "Active student list & edit" },
      { label: "All Student Details", link: "/school/students/all-details", desc: "Complete student records" },
      { label: "Disabled Students", link: "/school/students/disabled", desc: "Disabled/inactive students" },
      { label: "Multi-Class Students", link: "/school/students/multi-class", desc: "Students in multiple classes" },
    ],
  },
  {
    id: "lifecycle",
    title: "Lifecycle",
    subtitle: "Promote, passout, dropout & TC",
    items: [
      { label: "Promote Student", link: "/school/students/promote", desc: "Class promotion" },
      { label: "Manage Passout Student", link: "/school/students/passout", desc: "Passout records" },
      { label: "Manage Dropout Student", link: "/school/students/dropout", desc: "Dropout records" },
      { label: "Dropout/Passout", link: "/school/students/dropout-passout", desc: "Combined view" },
      { label: "Leaving Certificate", link: "/school/students/leaving-certificate", desc: "TC report" },
    ],
  },
  {
    id: "academics-info",
    title: "Academics Info",
    subtitle: "Subjects, performance & remarks",
    items: [
      { label: "Additional / Optional Subjects", link: "/school/students/additional-subjects", desc: "Per-student subjects" },
      { label: "Student Performance", link: "/school/students/performance", desc: "Performance summary" },
      { label: "Student Remarks", link: "/school/students/remarks", desc: "Teacher remarks" },
      { label: "Student Attendance Message", link: "/school/students/attendance-message", desc: "Absence SMS to parents" },
    ],
  },
  {
    id: "master-info",
    title: "Categories & Settings",
    subtitle: "Student categories, houses & settings",
    items: [
      { label: "Online Admission", link: "/school/students/online-admission", desc: "Public admission form entries" },
      { label: "Student Categories", link: "/school/students/category", desc: "Category master" },
      { label: "Student House", link: "/school/students/house", desc: "House assignment" },
      { label: "Disable Reasons", link: "/school/students/disable", desc: "Disable reason master" },
      { label: "Bulk Delete", link: "/school/students/bulk-delete", desc: "Bulk student removal" },
    ],
  },
];

export const getStudentInfoHub = (id) => STUDENT_INFO_HUBS.find((h) => h.id === id);
export default STUDENT_INFO_HUBS;
