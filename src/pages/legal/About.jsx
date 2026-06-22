import { Link } from 'react-router-dom';
import LegalLayout from '../../components/LegalLayout';
import { COMPANY } from '../../config/legal';

export default function About() {
  return (
    <LegalLayout title="About" path="/about" description={`About ${COMPANY} — an AI resume builder that helps you create ATS-friendly resumes in minutes.`}>
      <p>{COMPANY} is an AI-powered resume builder. We help job seekers create clean, ATS-friendly resumes in minutes — with AI that sharpens your bullet points, tailors your resume to a job description, and preps you for interviews, all grounded in your real experience.</p>

      <h2>What we believe</h2>
      <p>A great resume should be easy to build, truthful, and recruiter-ready. Our AI only rephrases what you provide — it never invents employers, dates, or metrics.</p>

      <h2>What you get</h2>
      <ul>
        <li>Free templates, a full editor, and PDF export — free forever.</li>
        <li>One-time premium template unlocks and an optional Pro AI subscription for unlimited AI.</li>
        <li>A hosted resume link, an ATS check, JD tailoring, and interview prep.</li>
      </ul>

      <h2>Who runs it</h2>
      <p>{COMPANY} is operated as a sole proprietorship. Questions or feedback? Visit our <Link to="/contact">Contact</Link> page.</p>
    </LegalLayout>
  );
}
