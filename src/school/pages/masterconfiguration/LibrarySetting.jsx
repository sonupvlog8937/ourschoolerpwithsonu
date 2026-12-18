import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "LIBRARY SETTING",
  fields: [
    field("issueDays", "Issue Days", { type: "number", required: true }),
    field("returnWithDays", "Return Within Days", { type: "number", required: true }),
    field("noOfDays", "Grace Days", { type: "number", required: true }),
    field("amountCharged", "Fine Per Day", { type: "number", required: true }),
    field("maxBooks", "Max Books Per Member", { type: "number" }),
    field("memberTypes", "Member Types (one per line)", { multiline: true }),
    field("depositAmount", "Security Deposit", { type: "number" }),
    field("description", "Description", { multiline: true }),
  ],
  columns: [
    field("issueDays", "Issue Days"),
    field("returnWithDays", "Return Days"),
    field("amountCharged", "Fine/Day"),
    field("maxBooks", "Max Books"),
  ],
};

export default function LibrarySetting() { return <MasterConfiguration fixedModule="library-setting" config={config} />; }
