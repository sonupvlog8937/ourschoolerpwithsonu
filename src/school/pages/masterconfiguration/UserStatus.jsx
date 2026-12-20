import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "USER STATUS (MARK ABSENT)",
  defaultKey: "isDefault",
  fields: [
    field("name", "Status Name", { required: true }),
    field("statusLabel", "Display Label"),
    field("color", "Color (hex)", { placeholder: "#ef4444" }),
    field("icon", "Icon / Symbol"),
    field("order", "Order", { type: "number" }),
    field("countAsPresent", "Count as Present", { boolean: true }),
    field("isDefault", "Default Status", { boolean: true }),
    field("active", "Active", { boolean: true }),
  ],
  columns: [
    field("name", "Status"),
    field("statusLabel", "Label"),
    field("color", "Color"),
    field("countAsPresent", "Counts Present"),
  ],
};

export default function UserStatus() { return <MasterConfiguration fixedModule="user-status" config={config} />; }
