import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "GENERAL SETTINGS",
  fields: [
    field("printReceipt", "Print Receipt", { boolean: true }),
    field("showBalance", "Show Balance", { boolean: true }),
    field("applyFine", "Apply Fine", { boolean: true }),
    field("showDiscount", "Show Discount", { boolean: true }),
    field("noOfDays", "No. of Days"),
    field("amountCharged", "Amount Charged"),
    field("description", "Description", { multiline: true }),
  ],
  columns: [field("printReceipt", "Print Receipt"), field("applyFine", "Apply Fine"), field("showDiscount", "Show Discount")],
};

export default function GeneralSettings() { return <MasterConfiguration fixedModule="general-settings" config={config} />; }
