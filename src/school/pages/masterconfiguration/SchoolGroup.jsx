import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "SCHOOL GROUP",
  defaultKey: "isDefault",
  fields: [
    field("name", "Group Name", { required: true }),
    field("description", "Description", { multiline: true }),
    field("members", "Members (one per line)", { multiline: true }),
    field("isDefault", "Default Group", { boolean: true }),
    field("active", "Active", { boolean: true }),
  ],
  columns: [
    field("name", "Group Name"),
    field("description", "Description"),
    field("isDefault", "Default"),
  ],
};

export default function SchoolGroup() { return <MasterConfiguration fixedModule="school-group" config={config} />; }
