import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "SMS SETTINGS",
  fields: [
    field("feeSms", "Fee SMS", { boolean: true }),
    field("birthdaySms", "Birthday SMS", { boolean: true }),
    field("admissionSms", "Admission SMS", { boolean: true }),
    field("registrationSms", "Registration SMS", { boolean: true }),
    field("visitorSms", "Visitor SMS", { boolean: true }),
    field("admissionQuerySms", "Admission Query SMS", { boolean: true }),
    field("biometricCheckinStudents", "Biometric Check-in SMS to Students", { boolean: true }),
    field("biometricCheckoutStudents", "Biometric Check-out SMS to Students", { boolean: true }),
    field("biometricCheckinStaff", "Biometric Check-in SMS to Staff", { boolean: true }),
    field("biometricCheckoutStaff", "Biometric Check-out SMS to Staff", { boolean: true }),
    field("sendAllStaffAttendanceSms", "Send All Staff Attendance SMS to Selected Nos.", { boolean: true }),
    field("administrationNumbers", "Administration Numbers", { multiline: true }),
  ],
  columns: [field("feeSms", "Fee SMS"), field("admissionSms", "Admission SMS"), field("visitorSms", "Visitor SMS")],
};

export default function SmsSettings() { return <MasterConfiguration fixedModule="sms-settings" config={config} />; }
