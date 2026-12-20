import MasterConfiguration from "./MasterConfiguration";
import { field } from "./configHelpers";

const config = {
  title: "ONLINE PAYMENT",
  defaultKey: "isActive",
  fields: [
    field("upiId", "UPI Id", { required: true }),
    field("upiHolderName", "UPI Holder Name", { required: true }),
    field("accountNo", "Account No.", { required: true }),
    field("bankName", "Bank Name"),
    field("ifscCode", "IFSC Code"),
    field("accountHolderName", "Account Holder Name"),
    field("razorpayKeyId", "Razorpay Key Id"),
    field("razorpaySecretKey", "Razorpay Secret Key", { type: "password" }),
    field("qrCode", "QR Code", { type: "file", accept: "image/*" }),
    field("promoImage", "Promo Image", { type: "file", accept: "image/*" }),
    field("welcomeCard", "Welcome Card", { type: "file", accept: "image/*" }),
  ],
  columns: [
    field("upiId", "UPI Id"),
    field("upiHolderName", "UPI Holder Name"),
    field("accountNo", "Account No."),
  ],
};

export default function OnlinePayment() { return <MasterConfiguration fixedModule="online-payment" config={config} />; }
