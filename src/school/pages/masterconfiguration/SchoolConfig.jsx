import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "SCHOOL CONFIGURATIONS",
  fields: [field("key", "Key", { required: true }), field("value", "Value", { required: true }), field("defaultValue", "Default?")],
  columns: [field("key", "Key"), field("value", "Value"), field("defaultValue", "Default?")],
};

export default function SchoolConfig() { return <MasterConfiguration fixedModule="school-config" config={config} />; }
