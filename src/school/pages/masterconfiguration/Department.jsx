import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "DEPARTMENT",
  fields: [
    field("name", "Department Name", { required: true }),
    field("active", "Active", { boolean: true }),
  ],
  columns: [
    field("name", "Department"),
  ],
};

export default function Department() { return <MasterConfiguration fixedModule="department" config={config} />; }
