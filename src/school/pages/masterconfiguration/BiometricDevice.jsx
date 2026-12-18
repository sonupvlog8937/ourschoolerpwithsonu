import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "BIOMETRIC DEVICE",
  fields: [
    field("name", "Device Name", { required: true }),
    field("sn", "Serial Number (SN)", { required: true }),
    field("ip", "IP Address", { required: true }),
    field("port", "Port", { type: "number" }),
    field("location", "Location / Gate"),
    field("machineId", "Machine ID / Com Key"),
    field("active", "Active", { boolean: true }),
    field("description", "Description", { multiline: true }),
  ],
  columns: [
    field("name", "Device"),
    field("sn", "SN"),
    field("ip", "IP"),
    field("location", "Location"),
    field("active", "Active"),
  ],
};

export default function BiometricDevice() { return <MasterConfiguration fixedModule="biometric-device" config={config} />; }
