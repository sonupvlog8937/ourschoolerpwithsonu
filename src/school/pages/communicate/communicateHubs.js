// Communicate hub groups — grs /communicate/* jaisa
export const COMMUNICATE_HUBS = [
  {
    id: "messaging",
    title: "Messaging",
    subtitle: "SMS, email & group communication",
    items: [
      { label: "Group Message", link: "/school/communicate/group-message", desc: "Bulk SMS/email to groups" },
      { label: "Particular Student", link: "/school/communicate/particular-student", desc: "Message a student/guardian" },
      { label: "Particular Staff", link: "/school/communicate/particular-staff", desc: "Message a staff member" },
      { label: "Particular Number SMS", link: "/school/communicate/particular-number-sms", desc: "SMS to any number" },
      { label: "Particular Email", link: "/school/communicate/particular-email", desc: "Email to any address" },
    ],
  },
  {
    id: "notices",
    title: "Notices & Circulars",
    subtitle: "Circulars, popups, notices & home content",
    items: [
      { label: "Circular", link: "/school/communicate/circular", desc: "Circular notices (add/edit)" },
      { label: "Popups", link: "/school/communicate/popups", desc: "Website/app popups" },
      { label: "Home Content", link: "/school/communicate/home-content", desc: "Homepage content blocks" },
      { label: "Notices", link: "/school/notice", desc: "School notice board" },
      { label: "Homework", link: "/school/communicate/homework", desc: "Homework notices & assignments" },
    ],
  },
  {
    id: "calendar",
    title: "Events & Calendar",
    subtitle: "Events, holidays, birthdays & academic calendar",
    items: [
      { label: "Events", link: "/school/communicate/events", desc: "School events (add/edit)" },
      { label: "Academic Calendar", link: "/school/communicate/academic-calendar", desc: "Academic session calendar" },
      { label: "Holidays", link: "/school/communicate/holidays", desc: "Holiday list" },
      { label: "Birthday", link: "/school/communicate/birthday", desc: "Birthday wishes & lists" },
    ],
  },
  {
    id: "media",
    title: "Media & Groups",
    subtitle: "Gallery, hobby groups & members",
    items: [
      { label: "Gallery", link: "/school/communicate/gallery", desc: "Photo gallery categories" },
      { label: "Hobby Group Members", link: "/school/communicate/hobby-group-members", desc: "Hobby group member lists" },
    ],
  },
  {
    id: "sms-config",
    title: "SMS & Email Config",
    subtitle: "Sender IDs, templates & gateway settings",
    items: [
      { label: "SMS Student Username", link: "/school/communicate/sms-student-username", desc: "Student SMS sender ID" },
      { label: "SMS Staff Username", link: "/school/communicate/sms-staff-username", desc: "Staff SMS sender ID" },
      { label: "SMS Settings", link: "/school/master/sms-settings", desc: "SMS triggers & admin numbers" },
      { label: "SMS Templates", link: "/school/communicate/sms-templates", desc: "System messages and custom templates" },
      { label: "Mail Settings", link: "/school/master/mail-settings", desc: "SMTP / email config" },
    ],
  },
];

export const getCommunicateHub = (id) => COMMUNICATE_HUBS.find((h) => h.id === id);
export default COMMUNICATE_HUBS;
