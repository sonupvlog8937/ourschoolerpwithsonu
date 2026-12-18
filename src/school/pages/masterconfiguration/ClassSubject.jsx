import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "CLASS SUBJECT MAP",
  fields: [
    field("className", "Class", { required: true, type: "select", dynamicSource: "classes" }),
    field("section", "Section", { type: "select", dynamicSource: "sections" }),
    field("subjectName", "Subject", { required: true, type: "select", dynamicSource: "subjects" }),
    field("subjectCode", "Subject Code"),
    field("weeklyPeriods", "Weekly Periods", { type: "number", required: true }),
    field("maxMarks", "Max Marks", { type: "number" }),
    field("passMarks", "Pass Marks", { type: "number" }),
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
