import LegalLayout from '../../components/LegalLayout';
import { CONTACT_EMAIL, COMPANY } from '../../config/legal';

export default function Refund() {
  return (
    <LegalLayout title="Refund Policy" path="/refund" lastUpdated="June 21, 2026" description={`${COMPANY} refund policy for premium templates and the Pro AI subscription.`}>
      <p>This policy explains refunds for {COMPANY} purchases. It is a general template and not legal advice.</p>

      <h2>Premium templates (one-time)</h2>
      <p>Premium templates are digital goods unlocked immediately, so purchases are generally non-refundable once unlocked. If you were charged in error or hit a technical problem that prevented use, contact us within 7 days and we'll review it.</p>

      <h2>Pro AI subscription (monthly)</h2>
      <ul>
        <li>You can cancel anytime; access continues until the end of the current paid period.</li>
        <li>We do not provide partial-month or prorated refunds for the current period.</li>
        <li>Refunds, where granted, are at our discretion.</li>
      </ul>

      <h2>How to request a refund</h2>
      <p>Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with your account email and order details. Approved refunds are issued to the original payment method via the original gateway (Razorpay or PayPal); processing times vary by provider and bank.</p>
    </LegalLayout>
  );
}
