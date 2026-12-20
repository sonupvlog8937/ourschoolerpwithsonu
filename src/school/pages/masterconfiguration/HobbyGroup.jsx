import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "HOBBY GROUP",
  fields: [
    field("name", "Hobby Group Name", { required: true }),
    field("description", "Description", { multiline: true }),
    field("active", "Active", { boolean: true }),
  ],
  columns: [
    field("name", "Hobby Group"),
    field("description", "Description"),
  ],
};

export default function HobbyGroup() { return <MasterConfiguration fixedModule="hobby-group" config={config} />; }
