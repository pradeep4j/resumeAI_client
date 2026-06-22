import LandingPage from '../../components/LandingPage';

export default function AtsFriendlyTemplates() {
  return (
    <LandingPage
      slug="ats-friendly-resume-templates"
      title="ATS-Friendly Resume Templates"
      description="Clean, recruiter-tested resume templates that pass ATS scans — free to use, with a built-in ATS checker."
      h1="ATS-friendly resume templates that get parsed correctly"
      subtitle="Every template is built to pass applicant tracking systems — then check your score with our built-in ATS analyzer."
      features={[
        { title: 'Parseable layouts', body: 'Single- and two-column designs that ATS software reads cleanly — no lost sections.' },
        { title: 'Built-in ATS check', body: 'Scan your resume and see exactly what an ATS extracts, with a score and concrete fixes.' },
        { title: 'Free templates', body: 'Three professionally designed free templates, plus premium designs you can unlock once.' },
      ]}
      faqs={[
        { q: 'What makes a template ATS-friendly?', a: 'A simple structure, standard section headings, selectable text, and no content trapped in images or complex tables.' },
        { q: 'Can I check my own resume?', a: 'Yes — the built-in ATS Check shows the parsed view, a score, and keyword coverage.' },
        { q: 'Do premium templates still pass ATS?', a: 'Yes — premium designs keep the same parseable structure with richer styling.' },
      ]}
    />
  );
}
