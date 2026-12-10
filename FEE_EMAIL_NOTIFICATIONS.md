# Fee email notifications

## Behavior
- Monthly fee due date: the 5th.
- Upcoming reminder: 1st of the month.
- Overdue reminder: from the 6th onward while a fee balance remains.
- Payment confirmation: one email per successful admin payment submission, with month-wise allocation.
- Recipients: `students/{studentId}.parentEmail`. A missing parent email is skipped.
- Schedule timezone: `Asia/Kolkata`; daily scheduled run at 09:00.

Reminder sends are tracked in `feeEmailNotifications`; payment confirmation sends are tracked in `paymentEmailNotifications`. Successfully sent messages are not sent again. Failed scheduled reminders can be retried by a later scheduled run.

## Email provider setup
The Cloud Functions use Resend from the backend. No email API key is placed in the frontend or committed to the repository.

1. Create/verify a sending domain in Resend and obtain an API key.
2. From the repository root, set the Firebase secret:
   `firebase functions:secrets:set RESEND_API_KEY`
3. Set the non-secret sender parameter in `functions/.env`:
   `EMAIL_FROM="Manthan Nova <fees@your-verified-domain.example>"`
   Replace the address with a sender verified in Resend. Do not commit the real `.env` file.
4. Deploy functions from the repository root:
   `firebase deploy --only functions`

The Firebase project must have billing enabled for scheduled Cloud Functions / Cloud Scheduler. Confirm the Firebase project selected by the CLI before deploying.

## Operational notes
- Existing student documents must contain a valid `parentEmail` field for fee emails to be delivered.
- Existing fee records are used by the reminder job. Ensure the current month's fee record has been generated before the 1st for an upcoming reminder to be sent.
- Payment recording remains successful even if sending its confirmation email fails. Check Cloud Functions logs and `paymentEmailNotifications` to diagnose delivery failures.
- Test with an internal parent email and a verified sender before enabling this for all families.
