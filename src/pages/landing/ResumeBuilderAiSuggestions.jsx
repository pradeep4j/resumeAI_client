import LandingPage from '../../components/LandingPage';

export default function ResumeBuilderAiSuggestions() {
  return (
    <LandingPage
      slug="resume-builder-with-ai-suggestions"
      title="Resume Builder with AI Suggestions"
      description="Get real-time AI suggestions as you write — stronger bullets, better summaries, and the keywords each job wants."
      h1="A resume builder with smart AI suggestions"
      subtitle="Improve any field with one click. The AI suggests stronger, truthful phrasing and the keywords each job is looking for."
      features={[
        { title: 'One-click improve', body: 'Rewrite summaries, experience and projects into concise, impactful lines instantly.' },
        { title: 'Keyword suggestions', body: 'See which job-description keywords you are missing and exactly where to add them.' },
        { title: 'Truthful by design', body: 'Suggestions stay grounded in what you actually did — never fabricated.' },
      ]}
      faqs={[
        { q: 'How do AI suggestions work?', a: 'Click "Improve with AI" on any field and the AI rewrites it using only the facts you provided.' },
        { q: 'Is there a free tier?', a: 'Yes — Free includes limited AI actions each month; Pro AI unlocks unlimited suggestions.' },
        { q: 'Will it match a specific job?', a: 'Yes — paste a job description to tailor your resume and get an explainable match report.' },
      ]}
    />
  );
}
