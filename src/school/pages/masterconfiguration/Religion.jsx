import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "RELIGION NAME",
  fields: [
    field("name", "Religion Name", { required: true }),
    field("active", "Active", { boolean: true }),
  ],
  columns: [
    field("name", "Religion Name"),
  ],
};

export default function Religion() { return <MasterConfiguration fixedModule="religion" config={config} />; }
