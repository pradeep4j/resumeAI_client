import LandingPage from '../components/LandingPage';

// /features — a whole-application overview. Reuses the LandingPage layout so it also gets
// <Seo> + FAQPage/BreadcrumbList JSON-LD.
export default function Features() {
  return (
    <LandingPage
      slug="features"
      title="Features"
      description="Everything ResumeAI does — an AI resume editor, JD tailoring, interview prep, ATS check, hosted links, premium templates, and an optional Pro AI subscription."
      h1="Everything you need to land the interview"
      subtitle="ResumeAI combines a polished editor, grounded AI, and recruiter-ready output — from first draft to hosted link."
      features={[
        { title: 'Smart editor', body: 'A complete editor for every section, with a live preview and one-click PDF export.' },
        { title: 'Improve with AI', body: 'Rewrite any field into concise, achievement-oriented, ATS-friendly lines — grounded in your real experience.' },
        { title: 'Tailor to a job', body: 'Paste a job description and get a tailored resume plus an explainable keyword match report.' },
        { title: 'Interview prep', body: 'Generate likely questions with STAR-format answers drawn straight from your resume.' },
        { title: 'ATS check', body: 'See exactly what applicant tracking systems extract, with a score and concrete fixes.' },
        { title: 'Hosted resume link', body: 'Publish a shareable public resume page and track recruiter views.' },
        { title: 'Templates', body: 'Three free designs, plus one-time premium unlocks ($9.99/$14.99, yours forever) with custom colors, fonts, and perks.' },
        { title: 'Career Memory', body: 'Keep a fact base of your achievements and generate resumes from it.' },
        { title: 'Pro AI', body: 'An optional monthly subscription for unlimited AI across every feature.' },
      ]}
      faqs={[
        { q: 'Is ResumeAI free?', a: 'Yes — three templates, the full editor, PDF export, and limited AI are free forever.' },
        { q: 'One-time template vs Pro AI — what\'s the difference?', a: 'A premium template is a one-time purchase of a design ($9.99/$14.99, yours forever). Pro AI is a separate monthly subscription ($9/mo) for unlimited AI. They\'re independent — buy either, both, or neither; a template purchase is not a subscription.' },
        { q: 'Does the AI make things up?', a: 'No — it only rephrases facts already in your resume; it never invents employers, dates, or metrics.' },
        { q: 'What does Pro AI add?', a: 'Unlimited Improve-with-AI, JD tailoring, and interview prep for a low monthly price.' },
      ]}
    />
  );
}
