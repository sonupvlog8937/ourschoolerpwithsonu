import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "SMS TEMPLATE",
  defaultKey: "isDefault",
  fields: [
    field("smsName", "Template Name", { required: true }),
    field("channel", "Channel", {
      type: "select",
      options: ["SMS", "Email", "WhatsApp", "Notification"],
    }),
    field("smsContent", "Message Content", { multiline: true, required: true }),
    field("variables", "Available Variables (one per line, e.g. {studentName})", { multiline: true }),
    field("isDefault", "Default Template", { boolean: true }),
    field("active", "Active", { boolean: true }),
  ],
  columns: [
    field("smsName", "Template"),
    field("channel", "Channel"),
    field("isDefault", "Default"),
  ],
};

export default function SmsTemplate() { return <MasterConfiguration fixedModule="sms-template" config={config} />; }
