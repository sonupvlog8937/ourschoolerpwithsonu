import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "SCHOOL SHIFT",
  defaultKey: "isDefault",
  fields: [
    field("shiftName", "Shift Name", { required: true }),
    field("checkinStart", "Check-in Window Start", { required: true }),
    field("checkinEnd", "Check-in Window End", { required: true }),
    field("checkinTime", "Check-in Time", { required: true }),
    field("checkoutStart", "Check-out Window Start", { required: true }),
    field("checkoutEnd", "Check-out Window End", { required: true }),
    field("checkoutTime", "Check-out Time", { required: true }),
    field("timeDuration", "Time Duration (mins)", { required: true }),
    field("isDefault", "Default Shift", { boolean: true }),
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
