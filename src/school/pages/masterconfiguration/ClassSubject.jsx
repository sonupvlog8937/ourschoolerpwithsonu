import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "CLASS SUBJECT MAP",
  fields: [
    field("className", "Class", { required: true, type: "select", dynamicSource: "classes" }),
    field("section", "Section", { type: "select", dynamicSource: "sections" }),
    field("subjectName", "Subject", { required: true, type: "select", dynamicSource: "subjects" }),
    field("subjectCode", "Subject Code"),
    field("academicSession", "Academic Session", { type: "select", required: true, dynamicSource: "sessions" }),
    field("subjectType", "Subject Type", { type: "select", required: true, options: ["Core", "Elective", "Additional", "Optional"] }),
    field("displayOrder", "Display Order", { type: "number" }),
    field("weeklyPeriods", "Weekly Periods", { type: "number", required: true }),
    field("theoryPeriods", "Theory Periods", { type: "number" }),
    field("practicalPeriods", "Practical Periods", { type: "number" }),
    field("maxMarks", "Max Marks", { type: "number" }),
    field("passMarks", "Pass Marks", { type: "number" }),
    field("effectiveFrom", "Effective From", { type: "date" }),
    field("effectiveTo", "Effective To", { type: "date" }),
    field("teacherName", "Subject Teacher", { type: "select", dynamicSource: "teachers" }),
    field("isElective", "Elective / Optional", { boolean: true }),
    field("isPractical", "Practical Subject", { boolean: true }),
    field("active", "Active", { boolean: true }),
  ],
  columns: [
    field("className", "Class"),
    field("section", "Section"),
    field("subjectName", "Subject"),
    field("weeklyPeriods", "Periods/Wk"),
    field("teacherName", "Teacher"),
  ],
};

export default function ClassSubject() { return <MasterConfiguration fixedModule="class-subject" config={config} />; }
