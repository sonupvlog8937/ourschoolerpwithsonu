import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "CERTIFICATE SETTINGS",
  defaultKey: "isDefault",
  fields: [
    field("name", "Certificate Name", { required: true }),
    field("certificateType", "Certificate Type", {
      type: "select",
      required: true,
      options: ["Bonafide", "Transfer Certificate (TC)", "Leaving Certificate", "Character Certificate", "Migration Certificate", "Other"],
    }),
    field("headerText", "Header Text", { multiline: true }),
    field("bodyTemplate", "Body Template", { multiline: true }),
    field("footerText", "Footer Text", { multiline: true }),
    field("signatoryName", "Signatory Name"),
    field("signatoryDesignation", "Signatory Designation"),
    field("paperSize", "Paper Size", { type: "select", required: true, options: ["A4", "Letter"] }),
    field("orientation", "Orientation", { type: "select", required: true, options: ["Portrait", "Landscape"] }),
    field("placeholders", "Available Placeholders", { multiline: true }),
    field("showLogo", "Show School Logo", { boolean: true }),
    field("showQr", "Show QR Code", { boolean: true }),
    field("isDefault", "Default Template", { boolean: true }),
    field("active", "Active", { boolean: true }),
  ],
  columns: [
    field("name", "Certificate"),
    field("certificateType", "Type"),
    field("signatoryName", "Signatory"),
    field("showQr", "QR"),
  ],
};

export default function CertificateSettings() { return <MasterConfiguration fixedModule="certificate-settings" config={config} />; }
