import LegalLayout from '../../components/LegalLayout';
import { CONTACT_EMAIL, COMPANY } from '../../config/legal';

export default function Contact() {
  return (
    <LegalLayout title="Contact" path="/contact" description={`Contact ${COMPANY} — support and grievance contact.`}>
      <p>We'd love to hear from you — questions, feedback, billing, or privacy requests.</p>

      <h2>Support</h2>
      <p>Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We aim to reply within a few business days.</p>

      <h2>Grievance / Data protection</h2>
      <p>For privacy requests or complaints under the India DPDP Act 2023 or GDPR (access, correction, deletion, or withdrawing consent), email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with the subject line "Privacy Request".</p>

      <h2>Business</h2>
      <p>{COMPANY} is operated as a sole proprietorship.</p>
    </LegalLayout>
  );
}
