import emailjs from "@emailjs/browser";

const EMAILJS_SERVICE_ID =
  import.meta.env.VITE_EMAILJS_SERVICE_ID;

const EMAILJS_TEMPLATE_ID =
  import.meta.env.VITE_EMAILJS_TEMPLATE_ID;

const EMAILJS_PUBLIC_KEY =
  import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

const STUDENT_PORTAL_URL =
  "https://manthan-nova.vercel.app/";

export async function sendStudentCredentialsEmail({
  studentName,
  loginEmail,
  temporaryPassword,
  recipientEmail,
}) {
  if (!recipientEmail) {
    throw new Error(
      "Recipient email is required."
    );
  }

  const templateParams = {
    to_email: recipientEmail,
    student_name: studentName,
    login_email: loginEmail,
    temporary_password: temporaryPassword,
    portal_url: STUDENT_PORTAL_URL,
    message:
      "Your Manthan Nova student account has been created. Please use these credentials to log in to the Manthan Nova Student Portal.",
  };

  return await emailjs.send(
    EMAILJS_SERVICE_ID,
    EMAILJS_TEMPLATE_ID,
    templateParams,
    {
      publicKey: EMAILJS_PUBLIC_KEY,
    }
  );
}
/**
 * Generic fee email (reminder / payment confirmation) using the
 * same EmailJS template; the text travels in the `message` variable.
 */
export async function sendFeeMessageEmail({
  recipientEmail,
  studentName,
  message,
}) {
  if (!recipientEmail) {
    throw new Error("Recipient email is required.");
  }
  if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) {
    throw new Error("Email is not configured (EmailJS keys missing).");
  }
  return emailjs.send(
    EMAILJS_SERVICE_ID,
    EMAILJS_TEMPLATE_ID,
    {
      to_email: recipientEmail,
      student_name: studentName,
      message,
      portal_url: STUDENT_PORTAL_URL,
    },
    { publicKey: EMAILJS_PUBLIC_KEY }
  );
}
