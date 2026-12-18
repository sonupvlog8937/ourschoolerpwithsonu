import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "ID CARD SETTINGS",
  defaultKey: "isDefault",
  fields: [
    field("name", "Template Name", { required: true }),
    field("frontTemplate", "Front Template / Layout", { multiline: true }),
    field("backTemplate", "Back Template / Layout", { multiline: true }),
    field("fieldsToShow", "Fields to Show (one per line)", { multiline: true }),
    field("primaryColor", "Primary Color (hex)"),
    field("secondaryColor", "Secondary Color (hex)"),
    field("showPhoto", "Show Photo", { boolean: true }),
    field("showQr", "Show QR Code", { boolean: true }),
    field("isDefault", "Default Template", { boolean: true }),
  ],
  columns: [
    field("name", "Template"),
    field("primaryColor", "Primary"),
    field("isDefault", "Default"),
    field("showQr", "QR"),
  ],
};

export default function IdCardSettings() { return <MasterConfiguration fixedModule="id-card-settings" config={config} />; }
