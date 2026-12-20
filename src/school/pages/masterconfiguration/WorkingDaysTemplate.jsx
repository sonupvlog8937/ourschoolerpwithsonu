import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "WORKING DAYS TEMPLATE",
  defaultKey: "isDefault",
  fields: [
    field("name", "Template Name", { required: true }),
    field("className", "Select Class", { required: true, type: "select", dynamicSource: "classes" }),
  ],
  columns: [
    field("name", "Template"),
    field("className", "Class"),
    field("effectiveFrom", "From"),
    field("effectiveTo", "To"),
  ],
};

export default function WorkingDaysTemplate() { return <MasterConfiguration fixedModule="working-days-template" config={config} />; }
