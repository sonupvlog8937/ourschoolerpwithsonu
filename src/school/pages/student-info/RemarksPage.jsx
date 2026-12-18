import React from "react";
import { ResourcePage, fmtDate } from "./studentInfoShared";
export default function RemarksPage() {
  return <ResourcePage resource="remarks" title="Student Remarks"
    subtitle="Teacher / staff remarks for students"
    fields={[
      { key: "remarkType", label: "Remark Type", options: ["Academic", "Behaviour", "Attendance", "General", "Achievement"] },
      { key: "remarkDate", label: "Date", type: "date" },
      { key: "remark", label: "Remark", multiline: true, wide: true },
    ]}
    columns={[
      { key: "remarkType", render: (v) => v },
      { key: "remarkDate", render: fmtDate },
      { key: "remark", render: (v) => String(v || "").slice(0, 60) },
    ]} />;
}
