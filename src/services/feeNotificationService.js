import { httpsCallable } from "firebase/functions";
import functions from "../firebase/functions";

const sendPaymentConfirmationCallable = httpsCallable(
  functions,
  "sendPaymentConfirmation"
);

export async function sendPaymentConfirmation(payload) {
  const result = await sendPaymentConfirmationCallable(payload);
  return result.data;
}
