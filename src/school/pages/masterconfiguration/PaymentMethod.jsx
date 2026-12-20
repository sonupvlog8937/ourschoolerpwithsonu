import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "PAYMENT METHOD",
  defaultKey: "isDefault",
  fields: [
    field("name", "Method Name", { required: true }),
    field("active", "Active", { boolean: true }),
  ],
  columns: [
    field("name", "Method"),
  ],
};

export default function PaymentMethod() { return <MasterConfiguration fixedModule="payment-method" config={config} />; }
