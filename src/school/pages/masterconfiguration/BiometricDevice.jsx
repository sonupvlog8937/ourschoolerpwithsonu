import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "BIOMETRIC DEVICE",
  fields: [
    field("sn", "SN", { required: true }),
    field("ip", "IP", { required: true }),
    field("active", "Active", { boolean: true }),
    field("description", "Description", { multiline: true }),
  ],
  columns: [
    field("sn", "SN"),
    field("ip", "IP"),
  ],
};

export default function BiometricDevice() { return <MasterConfiguration fixedModule="biometric-device" config={config} />; }
