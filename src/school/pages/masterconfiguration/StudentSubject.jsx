import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "STUDENT SUBJECT MAP",
  fields: [
    field("studentName", "Student Name / Admission No.", { required: true, type: "select", dynamicSource: "students" }),
    field("className", "Class", { required: true, type: "select", dynamicSource: "classes" }),
    field("section", "Section", { type: "select", dynamicSource: "sections" }),
    field("subjectName", "Subject", { required: true, type: "select", dynamicSource: "subjects" }),
    field("subjectCode", "Subject Code"),
    field("subjectType", "Subject Type", {
      type: "select",
      required: true,
      options: ["Compulsory", "Elective", "Additional", "Optional"],
    }),
    field("teacherName", "Teacher", { type: "select", dynamicSource: "teachers" }),
    field("academicSession", "Academic Session", { type: "select", required: true, dynamicSource: "sessions" }),
    field("effectiveFrom", "Effective From", { type: "date" }),
    field("effectiveTo", "Effective To", { type: "date" }),
    field("isMandatory", "Mandatory Subject", { boolean: true }),
    field("active", "Active", { boolean: true }),
    field("remarks", "Remarks", { multiline: true }),
  ],
  columns: [
    field("studentName", "Student"),
    field("className", "Class"),
    field("subjectName", "Subject"),
    field("subjectType", "Type"),
    field("teacherName", "Teacher"),
  ],
};

export default function StudentSubject() { return <MasterConfiguration fixedModule="student-subject" config={config} />; }
