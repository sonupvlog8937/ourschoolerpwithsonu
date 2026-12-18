import React from "react";
import AccountReportView from "./AccountReportView";

export default function IncomeReport() {
  return (
    <AccountReportView
      resource="income-report"
      title="INCOME REPORT"
      breadcrumbLabel="Income Report"
      groupLabel="Group By Income Category"
    />
  );
}
