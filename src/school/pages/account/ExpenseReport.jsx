import React from "react";
import AccountReportView from "./AccountReportView";

export default function ExpenseReport() {
  return (
    <AccountReportView
      resource="expense-report"
      title="EXPENSE REPORT"
      breadcrumbLabel="Expense Report"
      groupLabel="Group By Expense Category"
    />
  );
}
