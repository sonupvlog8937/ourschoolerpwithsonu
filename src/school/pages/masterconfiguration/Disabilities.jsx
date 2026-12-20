import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "DISABILITIES",
  fields: [
    field("name", "Disability", { required: true }),
    field("description", "Description", { multiline: true }),
    field("active", "Active", { boolean: true }),
  ],
  columns: [
    field("name", "Disability"),
  ],
};

export default function Disabilities() { return <MasterConfiguration fixedModule="disabilities" config={config} />; }
