import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "MAIL SETTINGS",
  defaultKey: "isDefault",
  fields: [
    field("name", "Configuration Name", { required: true }),
    field("provider", "Provider", {
      type: "select",
      required: true,
      options: ["Gmail", "Outlook / Office365", "Custom SMTP", "SendGrid", "Mailgun", "Other"],
    }),
    field("host", "SMTP Host", { required: true }),
    field("port", "SMTP Port", { type: "number", required: true }),
    field("username", "Username / Email", { required: true }),
    field("password", "Password / App Password", { type: "password", required: true }),
    field("fromEmail", "From Email"),
    field("fromName", "From Name"),
    field("replyToEmail", "Reply-To Email"),
    field("testEmail", "Test Recipient Email"),
    field("timeoutSeconds", "Connection Timeout (seconds)", { type: "number" }),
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
