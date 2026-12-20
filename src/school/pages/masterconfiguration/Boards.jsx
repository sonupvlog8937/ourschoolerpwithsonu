import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "BOARDS",
  defaultKey: "isDefault",
  fields: [
    field("shortCode", "Short Code", { required: true }),
    field("name", "Name", { required: true }),
    field("description", "Description", { multiline: true }),
    field("active", "Active", { boolean: true }),
  ],
  columns: [field("shortCode", "Short Code"), field("name", "Name"), field("description", "Description")],
};

export default function Boards() { return <MasterConfiguration fixedModule="boards" config={config} />; }
