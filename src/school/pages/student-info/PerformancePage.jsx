import React from "react";
import { ResourcePage, fmtDate } from "./studentInfoShared";
export default function PerformancePage() {
  return <ResourcePage resource="performance" title="Student Performance"
    subtitle="Exam-wise performance records per student"
    fields={[
      { key: "examName", label: "Exam Name" },
      { key: "subject", label: "Subject" },
      { key: "marksObtained", label: "Marks Obtained", type: "number" },
      { key: "totalMarks", label: "Total Marks", type: "number" },
      { key: "grade", label: "Grade" },
      { key: "examDate", label: "Exam Date", type: "date" },
    ]}
    columns={[
      "examName", "subject",
      { key: "marksObtained", render: (v, r) => `${v ?? "-"} / ${r.data?.totalMarks ?? "-"}` },
      "grade",
      { key: "examDate", render: fmtDate },
    ]} />;
}
