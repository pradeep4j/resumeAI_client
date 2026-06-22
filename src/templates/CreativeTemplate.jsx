const CreativeTemplate = ({ data }) => {
  return (
    <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-12 font-sans">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-8 rounded-3xl mb-6 shadow-xl flex items-center gap-6">
        {data.personalInfo.photo && (
          <img src={data.personalInfo.photo} crossOrigin="anonymous" alt="" className="w-24 h-24 rounded-full object-cover ring-4 ring-white/40 shrink-0" />
        )}
        <div>
          <h1 className="text-5xl font-bold mb-3">
            {data.personalInfo.fullName || 'Your Name'}
          </h1>
          <div className="flex flex-wrap gap-4 text-sm">
            {data.personalInfo.email && <span>✉ {data.personalInfo.email}</span>}
            {data.personalInfo.phone && <span>📱 {data.personalInfo.phone}</span>}
            {data.personalInfo.location && <span>📍 {data.personalInfo.location}</span>}
          </div>
        </div>
      </div>

      {/* Summary */}
      {data.personalInfo.summary && (
        <div className="mb-6 bg-white p-6 rounded-2xl shadow-lg">
          <h2 className="text-2xl font-bold text-purple-600 mb-3 flex items-center gap-2">
            <span className="text-3xl">✨</span> About Me
          </h2>
          <p className="text-gray-700 leading-relaxed">{data.personalInfo.summary}</p>
        </div>
      )}

      {/* Experience */}
      {data.experience && data.experience.length > 0 && (
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-purple-600 mb-4 flex items-center gap-2">
            <span className="text-3xl">💼</span> Experience
          </h2>
          {data.experience.map((exp, index) => (
            <div key={index} className="mb-4 bg-white p-6 rounded-2xl shadow-lg">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{exp.position}</h3>
                  <p className="text-purple-600 font-semibold">{exp.company}</p>
                </div>
                <span className="px-4 py-1 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 rounded-full text-sm font-medium">
                  {exp.startDate} - {exp.current ? 'Now' : exp.endDate}
                </span>
              </div>
              {exp.description && (
                <p className="text-gray-600 mt-3">{exp.description}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {data.skills && data.skills.length > 0 && (
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-purple-600 mb-4 flex items-center gap-2">
            <span className="text-3xl">🎯</span> Skills
          </h2>
          <div className="bg-white p-6 rounded-2xl shadow-lg space-y-3">
            {data.skills.map((skill, index) => (
              <div key={index}>
                {skill.category && (
                  <p className="font-bold text-purple-600 mb-2">{skill.category}</p>
                )}
                <div className="flex flex-wrap gap-3">
                  {(skill.items || []).filter(Boolean).map((item, i) => (
                    <span
                      key={i}
                      className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full font-medium shadow-lg"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {data.education && data.education.length > 0 && (
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-purple-600 mb-4 flex items-center gap-2">
            <span className="text-3xl">🎓</span> Education
          </h2>
          {data.education.map((edu, index) => (
            <div key={index} className="mb-3 bg-white p-6 rounded-2xl shadow-lg">
              <h3 className="text-lg font-bold text-gray-900">{edu.degree} in {edu.field}</h3>
              <p className="text-purple-600">{edu.institution}</p>
              <span className="text-sm text-gray-600">{edu.endDate}</span>
            </div>
          ))}
        </div>
      )}

      {/* Projects */}
      {data.projects && data.projects.length > 0 && (
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-purple-600 mb-4 flex items-center gap-2">
            <span className="text-3xl">🚀</span> Projects
          </h2>
          {data.projects.map((project, index) => (
            <div key={index} className="mb-3 bg-white p-6 rounded-2xl shadow-lg">
              <h3 className="text-lg font-bold text-gray-900">{project.name}</h3>
              <p className="text-gray-600 mt-2">{project.description}</p>
              {project.technologies && project.technologies.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {project.technologies.map((tech, i) => (
                    <span key={i} className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CreativeTemplate;
