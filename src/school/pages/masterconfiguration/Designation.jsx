import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "DESIGNATION",
  fields: [
    field("name", "Designation Name", { required: true }),
    field("department", "Department", { type: "select", dynamicSource: "departments" }),
    field("level", "Level", { type: "select", options: ["Junior", "Middle", "Senior", "Management", "Teaching", "Non-Teaching"] }),
    field("active", "Active", { boolean: true }),
    field("description", "Description", { multiline: true }),
  ],
  columns: [
    field("name", "Designation"),
    field("department", "Department"),
    field("level", "Level"),
    field("active", "Active"),
  ],
};

export default function Designation() { return <MasterConfiguration fixedModule="designation" config={config} />; }
