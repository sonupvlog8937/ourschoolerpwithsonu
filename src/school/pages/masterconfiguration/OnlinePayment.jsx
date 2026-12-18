import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "ONLINE PAYMENT",
  defaultKey: "isActive",
  fields: [
    field("name", "Gateway Name", { required: true }),
    field("gateway", "Payment Gateway", {
      type: "select",
      options: ["Razorpay", "PayU", "CCAvenue", "PhonePe", "Stripe", "Paytm", "Manual / UPI"],
    }),
    field("upiId", "UPI Id"),
    field("upiHolderName", "UPI Holder Name"),
    field("accountNo", "Account No."),
    field("bankName", "Bank Name"),
    field("ifscCode", "IFSC Code"),
    field("accountHolderName", "Account Holder Name"),
    field("merchantId", "Merchant ID"),
    field("keyId", "Key ID / Public Key"),
    field("secretKey", "Secret Key / Salt", { type: "password" }),
    field("currency", "Currency", { type: "select", options: ["INR", "USD", "EUR"] }),
    field("isActive", "Active", { boolean: true }),
  ],
  columns: [
    field("name", "Gateway"),
    field("gateway", "Provider"),
    field("upiId", "UPI Id"),
    field("isActive", "Active"),
  ],
};

export default function OnlinePayment() { return <MasterConfiguration fixedModule="online-payment" config={config} />; }
