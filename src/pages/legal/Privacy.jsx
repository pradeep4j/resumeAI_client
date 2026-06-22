import { Link } from 'react-router-dom';
import LegalLayout from '../../components/LegalLayout';
import { CONTACT_EMAIL, COMPANY } from '../../config/legal';

export default function Privacy() {
  return (
    <LegalLayout title="Privacy Policy" path="/privacy" lastUpdated="June 21, 2026" description={`How ${COMPANY} collects, uses, and protects your data, aligned to the India DPDP Act 2023 and GDPR.`}>
      <p>{COMPANY} respects your privacy. This policy explains what we collect and your rights, aligned to the India DPDP Act 2023 and the GDPR. Resumes are personal-data-heavy, so we keep data handling tight. This is a general template and not legal advice.</p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>Account</strong> — your name, email, and a securely hashed password.</li>
        <li><strong>Resume content</strong> — the information you enter (work history, education, contact details, photo). This is personal data you provide.</li>
        <li><strong>Usage &amp; analytics</strong> — basic product analytics, off by default and only enabled with your consent (cookieless/modeled until you accept).</li>
        <li><strong>Payments</strong> — handled by Razorpay and PayPal. We never see or store your full card details.</li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To provide and improve the Service.</li>
        <li>To power AI features — text you submit is sent to our AI provider (Google Gemini) to generate suggestions at your request.</li>
        <li>To send transactional emails (e.g. welcome, subscription confirmation) via our email provider.</li>
      </ul>

      <h2>Legal bases (GDPR)</h2>
      <p>Performance of our contract with you, your consent (analytics), and our legitimate interests in operating and improving the Service.</p>

      <h2>Sharing</h2>
      <p>We share data only with processors that run the Service — AI (Google Gemini), payments (Razorpay, PayPal), email, analytics, and hosting. We do not sell your personal data.</p>

      <h2>Retention &amp; deletion</h2>
      <p>We keep your data while your account is active. You can delete individual resumes at any time, and you can request deletion of your account and associated personal data by contacting us.</p>

      <h2>Your rights</h2>
      <p>Under the DPDP Act and GDPR you may request access, correction, deletion, or portability of your data, and you may withdraw consent. To exercise these or raise a grievance, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> (see <Link to="/contact">Contact</Link>).</p>

      <h2>Cookies &amp; security</h2>
      <p>We use essential cookies to run the Service and optional analytics cookies only with your consent. Data is encrypted in transit (HTTPS) and passwords are hashed. Some processors may handle data outside your country.</p>

      <h2>Children</h2>
      <p>The Service is not directed to children under 16. We do not knowingly collect their data.</p>

      <h2>Changes</h2>
      <p>We may update this policy; material changes will be reflected by the "last updated" date above.</p>
    </LegalLayout>
  );
}
