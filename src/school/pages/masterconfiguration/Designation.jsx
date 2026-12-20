import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "DESIGNATION",
  fields: [
    field("name", "Designation Name", { required: true }),
    field("active", "Active", { boolean: true }),
  ],
  columns: [
    field("name", "Designation"),
  ],
};

export default function Designation() { return <MasterConfiguration fixedModule="designation" config={config} />; }
