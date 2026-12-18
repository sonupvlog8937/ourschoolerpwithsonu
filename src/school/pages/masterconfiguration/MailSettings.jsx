import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "MAIL SETTINGS",
  defaultKey: "isDefault",
  fields: [
    field("name", "Configuration Name", { required: true }),
    field("provider", "Provider", {
      type: "select",
      options: ["Gmail", "Outlook / Office365", "Custom SMTP", "SendGrid", "Mailgun", "Other"],
    }),
    field("host", "SMTP Host"),
    field("port", "SMTP Port", { type: "number" }),
    field("username", "Username / Email"),
    field("password", "Password / App Password", { type: "password" }),
    field("fromEmail", "From Email"),
    field("fromName", "From Name"),
    field("secure", "Secure (TLS)", { boolean: true }),
    field("isDefault", "Default Mail Account", { boolean: true }),
  ],
  columns: [
    field("name", "Name"),
    field("provider", "Provider"),
    field("host", "Host"),
    field("isDefault", "Default"),
  ],
};

export default function MailSettings() { return <MasterConfiguration fixedModule="mail-settings" config={config} />; }
