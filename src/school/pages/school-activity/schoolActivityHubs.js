// School Activity hub groups — grs /schoolactivity/* jaisa
export const SCHOOL_ACTIVITY_HUBS = [
  {
    id: "front-desk",
    title: "Front Desk",
    subtitle: "Visitors, gate pass & complaints",
    items: [
      { label: "Visitors Books", link: "/school/activity/visitors-books", desc: "Visitor register & check-in" },
      { label: "Visitor QR Code", link: "/school/activity/visitor-qr-code", desc: "Visitor self check-in QR" },
      { label: "Visitor Purposes", link: "/school/activity/vistor-purposes", desc: "Purpose categories" },
      { label: "Gate Pass", link: "/school/activity/gate-pass", desc: "Student gate passes" },
      { label: "Complaint Books", link: "/school/activity/complaint-books", desc: "Complaint register" },
      { label: "Complaint Type", link: "/school/activity/complaint-type", desc: "Complaint categories" },
    ],
  },
  {
    id: "admissions",
    title: "Admissions & Enquiries",
    subtitle: "Queries, registration & seat matrix",
    items: [
      { label: "Admission Query", link: "/school/activity/admission-query", desc: "Enquiry tracking" },
      { label: "Enquiry QR Code", link: "/school/activity/enquiry-qr-code", desc: "Enquiry form QR" },
      { label: "Student Registration", link: "/school/activity/student-registration", desc: "Online registration forms" },
      { label: "Seat Matrix", link: "/school/activity/seat-matrix", desc: "Class-wise seat matrix" },
    ],
  },
  {
    id: "records",
    title: "Records & Documents",
    subtitle: "Postal, ID cards & achievements",
    items: [
      { label: "Postal", link: "/school/activity/postal", desc: "Incoming/outgoing postal" },
      { label: "Student ID Card", link: "/school/activity/student-id-card", desc: "ID card generation" },
      { label: "Achievements", link: "/school/activity/achievements", desc: "Student achievements" },
    ],
  },
];

export const getSchoolActivityHub = (id) => SCHOOL_ACTIVITY_HUBS.find((h) => h.id === id);
export default SCHOOL_ACTIVITY_HUBS;
