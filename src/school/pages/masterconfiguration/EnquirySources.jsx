import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "ENQUIRY SOURCES",
  defaultKey: "isDefault",
  fields: [
    field("name", "Name", { required: true }),
    field("order", "Order", { type: "number", required: true }),
    field("isDefault", "Default", { boolean: true }),
    field("active", "Active", { boolean: true }),
  ],
  columns: [field("order", "Order"), field("name", "Source")],
};

export default function EnquirySources() { return <MasterConfiguration fixedModule="enquiry-sources" config={config} />; }
