import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "SCHOOL SHIFT",
  defaultKey: "isDefault",
  fields: [
    field("shiftName", "Shift Name", { required: true }),
    field("checkinStart", "Checkin Start", { type: "time", required: true }),
    field("checkinEnd", "Checkin End", { type: "time", required: true }),
    field("checkinTime", "Checkin Time", { type: "time", required: true }),
    field("checkoutStart", "Checkout Start", { type: "time", required: true }),
    field("checkoutEnd", "Checkout End", { type: "time", required: true }),
    field("checkoutTime", "Checkout Time", { type: "time", required: true }),
    field("timeDuration", "Time Duration", { type: "number", required: true }),
    field("active", "Active", { boolean: true }),
    field("description", "Description", { multiline: true }),
  ],
  columns: [
    field("shiftName", "Shift"),
    field("checkinTime", "Check-in"),
    field("checkoutTime", "Check-out"),
    field("isDefault", "Default"),
  ],
};

export default function SchoolShifts() { return <MasterConfiguration fixedModule="school-shifts" config={config} />; }
