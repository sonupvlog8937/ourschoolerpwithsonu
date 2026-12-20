import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "ADMISSION QUERY STATUSES",
  defaultKey: "isDefault",
  fields: [
    field("name", "Name", { required: true }),
    field("order", "Order", { type: "number", required: true }),
    field("colour", "Colour", { placeholder: "e.g. #1890ff" }),
    field("isDefault", "Default", { boolean: true }),
    field("active", "Active", { boolean: true }),
  ],
  columns: [field("order", "Order"), field("name", "Name"), field("colour", "Colour")],
};

export default function EnquiryStatuses() { return <MasterConfiguration fixedModule="enquiry-statuses" config={config} />; }
