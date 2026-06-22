import { Link } from 'react-router-dom';
import LegalLayout from '../../components/LegalLayout';
import { COMPANY } from '../../config/legal';

export default function Terms() {
  return (
    <LegalLayout title="Terms of Service" path="/terms" lastUpdated="June 21, 2026" description={`The terms governing your use of ${COMPANY}.`}>
      <p>These Terms govern your use of {COMPANY} (the "Service"). By creating an account or using the Service, you agree to them. This is a general template and not legal advice.</p>

      <h2>1. Accounts</h2>
      <p>You must provide accurate information and keep your password secure. You are responsible for activity under your account.</p>

      <h2>2. Acceptable use</h2>
      <ul>
        <li>Do not upload unlawful, infringing, or knowingly false content.</li>
        <li>Do not abuse, disrupt, or attempt to breach the Service or other users.</li>
      </ul>

      <h2>3. Your content</h2>
      <p>You own the resume content you create. You grant us a limited license to store and process it solely to provide the Service — including sending text to our AI provider to generate suggestions at your request. You are responsible for the accuracy of your resume.</p>

      <h2>4. Payments</h2>
      <ul>
        <li><strong>Free</strong> — three templates, full editor, PDF export, and limited AI.</li>
        <li><strong>Premium templates</strong> — one-time purchases that unlock a template forever.</li>
        <li><strong>Pro AI</strong> — an optional monthly subscription for unlimited AI; it auto-renews until you cancel, and you can cancel anytime.</li>
      </ul>
      <p>Payments are processed by Razorpay and PayPal. See our <Link to="/refund">Refund Policy</Link>.</p>

      <h2>5. AI disclaimer</h2>
      <p>AI features assist you but do not guarantee accuracy, interviews, or job offers. Always review AI output before use.</p>

      <h2>6. Intellectual property</h2>
      <p>The Service, its software, and templates are owned by {COMPANY}. These Terms do not transfer our IP to you.</p>

      <h2>7. Disclaimers &amp; liability</h2>
      <p>The Service is provided "as is" without warranties. To the maximum extent permitted by law, {COMPANY} is not liable for indirect or consequential damages.</p>

      <h2>8. Termination</h2>
      <p>You may stop using the Service at any time. We may suspend accounts that violate these Terms.</p>

      <h2>9. Governing law</h2>
      <p>These Terms are governed by the laws of India. We may update them; continued use means you accept the changes.</p>
    </LegalLayout>
  );
}
