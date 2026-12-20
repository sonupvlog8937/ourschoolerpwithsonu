import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "GENERAL SETTINGS",
  fields: [
    field("printReceipt", "Print Receipt", { boolean: true }),
    field("showPreviousTermBalance", "Show Previous Term Balance", { boolean: true }),
    field("showFeeGroupRemoveButton", "Show Fee Group Remove Button", { boolean: true }),
    field("applyFine", "Apply Fine", { boolean: true }),
    field("noOfDays", "No. of Days", { type: "number" }),
    field("amountCharged", "Amount Charged", { type: "number" }),
    field("showFeeAdjustment", "Show Fee Adjustment", { boolean: true }),
    field("showInventoryDuringPayment", "Show Inventory During Payment", { boolean: true }),
    field("showFullDashboardToAccountant", "Show Full Dashboard To Accountant", { boolean: true }),
    field("showDropoutPassout", "Show Dropout / Passout", { boolean: true }),
    field("showDiscount", "Show Discount", { boolean: true }),
    field("showPartiallyLateFee", "Show Partially Late Fee", { boolean: true }),
    field("additionalPaymentDetailsRequired", "Additional Payment Details Required", { boolean: true }),
    field("showPurgeTransportHostelIncharge", "Student-wise Purge Fee Buttons", { boolean: true }),
    field("allowAccountantEditPayments", "Accountant Payment Edit", { boolean: true }),
    field("description", "Description", { multiline: true }),
  ],
  columns: [field("printReceipt", "Print Receipt"), field("applyFine", "Apply Fine"), field("showDiscount", "Show Discount")],
};

export default function GeneralSettings() { return <MasterConfiguration fixedModule="general-settings" config={config} />; }
