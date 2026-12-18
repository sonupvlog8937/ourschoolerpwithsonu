import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "DEPARTMENT",
  fields: [
    field("name", "Department Name", { required: true }),
    field("hod", "Head of Department"),
    field("email", "Email", { type: "email" }),
    field("phone", "Phone"),
    field("active", "Active", { boolean: true }),
    field("description", "Description", { multiline: true }),
  ],
  columns: [
    field("name", "Department"),
    field("hod", "HOD"),
    field("email", "Email"),
    field("active", "Active"),
  ],
};

export default function Department() { return <MasterConfiguration fixedModule="department" config={config} />; }
