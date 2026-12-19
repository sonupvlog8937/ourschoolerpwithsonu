import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "WORKING DAYS TEMPLATE",
  defaultKey: "isDefault",
  fields: [
    field("name", "Template Name", { required: true }),
    field("className", "Select Class", { required: true, type: "select", dynamicSource: "classes" }),
    field("effectiveFrom", "Effective From", { type: "date" }),
    field("effectiveTo", "Effective To", { type: "date" }),
    field("monday", "Monday", { boolean: true }),
    field("tuesday", "Tuesday", { boolean: true }),
    field("wednesday", "Wednesday", { boolean: true }),
    field("thursday", "Thursday", { boolean: true }),
    field("friday", "Friday", { boolean: true }),
    field("saturday", "Saturday", { boolean: true }),
    field("sunday", "Sunday", { boolean: true }),
    field("isDefault", "Default Template", { boolean: true }),
  ],
  columns: [
    field("name", "Template"),
    field("className", "Class"),
    field("effectiveFrom", "From"),
    field("effectiveTo", "To"),
  ],
};

export default function WorkingDaysTemplate() { return <MasterConfiguration fixedModule="working-days-template" config={config} />; }
