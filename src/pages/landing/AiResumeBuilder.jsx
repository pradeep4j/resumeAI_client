import LandingPage from '../../components/LandingPage';

export default function AiResumeBuilder() {
  return (
    <LandingPage
      slug="ai-resume-builder"
      title="AI Resume Builder"
      description="Build a professional, ATS-friendly resume in minutes with AI — free templates, AI rewrites, JD tailoring and interview prep."
      h1="The AI resume builder that gets you hired"
      subtitle="Write a stronger resume in minutes. AI rewrites your bullets, tailors them to any job, and preps you for the interview."
      features={[
        { title: 'AI rewrites', body: 'Turn plain bullets into achievement-oriented, ATS-friendly lines — grounded in your real experience.' },
        { title: 'Job-description tailoring', body: 'Paste a job description and tailor your resume with an explainable keyword match report.' },
        { title: 'Interview prep', body: 'Generate likely questions with STAR-format answers drawn straight from your resume.' },
      ]}
      faqs={[
        { q: 'Is ResumeAI free?', a: 'Yes — three free templates, full editing, PDF export and limited AI are free forever.' },
        { q: 'Does the AI make things up?', a: 'No. The AI only rephrases facts already in your resume — it never invents employers, dates or metrics.' },
        { q: 'Are the resumes ATS-friendly?', a: 'Yes — clean, parseable layouts plus a built-in ATS check show you exactly what recruiters’ software sees.' },
      ]}
    />
  );
}
