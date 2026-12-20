import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "LIBRARY SETTING",
  fields: [
    field("returnWithDays", "Return Within Days", { type: "number", required: true }),
    field("noOfDays", "No. of Days", { type: "number", required: true }),
    field("amountCharged", "Amount Charged", { type: "number", required: true }),
    field("description", "Description", { multiline: true }),
  ],
  columns: [
    field("returnWithDays", "Return Days"),
    field("noOfDays", "No. of Days"),
    field("amountCharged", "Amount Charged"),
  ],
};

export default function LibrarySetting() { return <MasterConfiguration fixedModule="library-setting" config={config} />; }
