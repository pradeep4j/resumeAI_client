const ProfessionalTemplate = ({ data }) => {
  return (
    <div className="bg-white p-12 font-serif">
      {/* Header */}
      <div className="text-center border-b-2 border-gray-800 pb-6 mb-6">
        {data.personalInfo.photo && (
          <img src={data.personalInfo.photo} crossOrigin="anonymous" alt="" className="w-24 h-24 rounded-full object-cover mx-auto mb-3" />
        )}
        <h1 className="text-5xl font-bold text-gray-900 mb-3">
          {data.personalInfo.fullName || 'Your Name'}
        </h1>
        <div className="flex justify-center flex-wrap gap-3 text-sm text-gray-700">
          {data.personalInfo.email && <span>{data.personalInfo.email}</span>}
          {data.personalInfo.phone && <span>| {data.personalInfo.phone}</span>}
          {data.personalInfo.location && <span>| {data.personalInfo.location}</span>}
        </div>
      </div>

      {/* Summary */}
      {data.personalInfo.summary && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900 uppercase tracking-wider mb-3 border-b border-gray-300 pb-2">
            Professional Summary
          </h2>
          <p className="text-gray-700 leading-relaxed text-justify">
            {data.personalInfo.summary}
          </p>
        </div>
      )}

      {/* Experience */}
      {data.experience && data.experience.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900 uppercase tracking-wider mb-3 border-b border-gray-300 pb-2">
            Professional Experience
          </h2>
          {data.experience.map((exp, index) => (
            <div key={index} className="mb-4">
              <div className="flex justify-between items-baseline mb-1">
                <h3 className="font-bold text-gray-900 text-lg">{exp.position}</h3>
                <span className="text-sm text-gray-600 italic">
                  {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                </span>
              </div>
              <p className="text-gray-700 italic mb-2">{exp.company} • {exp.location}</p>
              {exp.description && (
                <p className="text-gray-600 leading-relaxed">{exp.description}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Education */}
      {data.education && data.education.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900 uppercase tracking-wider mb-3 border-b border-gray-300 pb-2">
            Education
          </h2>
          {data.education.map((edu, index) => (
            <div key={index} className="mb-3">
              <div className="flex justify-between items-baseline">
                <div>
                  <h3 className="font-bold text-gray-900">{edu.degree} in {edu.field}</h3>
                  <p className="text-gray-700 italic">{edu.institution}</p>
                </div>
                <span className="text-sm text-gray-600">{edu.endDate}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {data.skills && data.skills.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900 uppercase tracking-wider mb-3 border-b border-gray-300 pb-2">
            Core Competencies
          </h2>
          <div className="space-y-2">
            {data.skills.map((skill, index) => (
              <div key={index} className="text-gray-700">
                {skill.category && <span className="font-bold">{skill.category}: </span>}
                {(skill.items || []).filter(Boolean).join(', ')}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Certifications */}
      {data.certifications && data.certifications.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900 uppercase tracking-wider mb-3 border-b border-gray-300 pb-2">
            Certifications
          </h2>
          {data.certifications.map((cert, index) => (
            <div key={index} className="mb-2">
              <span className="font-semibold text-gray-900">{cert.name}</span>
              <span className="text-gray-600"> - {cert.issuer}, {cert.date}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProfessionalTemplate;
