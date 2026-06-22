// Generic, realistic resume used to render live template preview thumbnails on the
// Templates and Pricing pages (so cards show the actual design, not a placeholder letter).
export const sampleResume = {
  personalInfo: {
    fullName: 'Alex Carter',
    email: 'alex.carter@email.com',
    phone: '(555) 123-4567',
    location: 'San Francisco, CA',
    website: 'alexcarter.dev',
    linkedin: 'in/alexcarter',
    github: 'alexcarter',
    summary: 'Results-driven professional with 7+ years delivering high-impact products. Skilled in leadership, strategy, and execution across fast-paced, cross-functional teams.',
    photo: '',
  },
  experience: [
    { company: 'Acme Corp', position: 'Senior Manager', location: 'San Francisco, CA', startDate: 'Jan 2021', endDate: '', current: true, description: 'Led a cross-functional team of 12; grew revenue 35% and improved delivery speed 40%.' },
    { company: 'Globex', position: 'Project Lead', location: 'Austin, TX', startDate: 'Jun 2017', endDate: 'Dec 2020', current: false, description: 'Owned end-to-end delivery of 20+ projects with consistently high client satisfaction.' },
  ],
  education: [{ institution: 'Stanford University', degree: 'B.S.', field: 'Business', location: 'Stanford, CA', startDate: '2013', endDate: '2017', gpa: '3.8' }],
  skills: [
    { category: 'Core', items: ['Leadership', 'Strategy', 'Communication', 'Analytics'] },
    { category: 'Tools', items: ['Figma', 'Jira', 'SQL', 'Notion'] },
  ],
  projects: [{ name: 'Launch Platform', description: 'Built a go-to-market platform adopted by 5 teams.', technologies: ['React', 'Node'], link: '', startDate: '', endDate: '' }],
  certifications: [{ name: 'PMP', issuer: 'PMI', date: '2020', credentialId: '' }],
  languages: [{ language: 'English', proficiency: 'Native' }, { language: 'Spanish', proficiency: 'Fluent' }],
};
