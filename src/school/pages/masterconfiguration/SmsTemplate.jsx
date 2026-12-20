import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "SMS TEMPLATE",
  fields: [
    field("smsName", "SMS Name", { required: true }),
    field("smsContent", "SMS Content", { required: true, multiline: true }),
    field("dltTemplateId", "DLT Template ID"),
  ],
  columns: [
    field("smsName", "SMS Name"),
    field("smsContent", "SMS Content"),
    field("dltTemplateId", "DLT Template ID"),
  ],
};

export default function SmsTemplate() {
  return <MasterConfiguration fixedModule="sms-template" config={config} />;
}
