import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "HOUSE NAME",
  fields: [
    field("name", "House Name", { required: true }),
    field("active", "Active", { boolean: true }),
  ],
  columns: [
    field("name", "House Name"),
  ],
};

export default function HouseName() { return <MasterConfiguration fixedModule="house-name" config={config} />; }
