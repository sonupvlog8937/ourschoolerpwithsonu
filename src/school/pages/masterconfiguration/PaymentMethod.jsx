import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "PAYMENT METHOD",
  defaultKey: "isDefault",
  fields: [
    field("name", "Method Name", { required: true }),
    field("type", "Payment Type", {
      type: "select",
      required: true,
      options: ["Cash", "Card", "UPI", "Wallet", "Cheque", "Net Banking", "Online", "Other"],
    }),
    field("accountNo", "Account / Wallet No."),
    field("ifscCode", "IFSC / Code"),
    field("charges", "Charges (%)", { type: "number" }),
    field("isDefault", "Default Method", { boolean: true }),
    field("active", "Active", { boolean: true }),
    field("description", "Description", { multiline: true }),
  ],
  columns: [
    field("name", "Method"),
    field("type", "Type"),
    field("accountNo", "Account No."),
    field("isDefault", "Default"),
  ],
};

export default function PaymentMethod() { return <MasterConfiguration fixedModule="payment-method" config={config} />; }
