import type { CvFormValues } from '../types/cv';

function toHref(value: string): string {
  const trimmed = value.trim();
  if (/^(https?|mailto|tel):/i.test(trimmed)) return trimmed;
  if (trimmed.includes('@')) return `mailto:${trimmed}`;
  return `https://${trimmed}`;
}

function displayUrl(value: string): string {
  return value.trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '');
}

function LinkText({ display, href }: { display: string; href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-[#2563eb] no-underline hover:underline">
      {display}
    </a>
  );
}

function dateRange(start?: string, end?: string, current?: boolean) {
  if (!start) return '';
  const endLabel = current ? 'Present' : end || '';
  return endLabel ? `${start} - ${endLabel}` : start;
}

function groupSkills(skills: CvFormValues['skills']) {
  const groups: Record<string, string[]> = {};
  for (const skill of skills) {
    if (!skill.name) continue;
    const key = skill.category?.trim() || 'Skills';
    (groups[key] ??= []).push(skill.name);
  }
  return groups;
}

export function CvPreview({ data }: { data: CvFormValues }) {
  const contactParts: React.ReactNode[] = [];
  if (data.email?.trim())
    contactParts.push(<LinkText key="email" display={data.email} href={`mailto:${data.email.trim()}`} />);
  if (data.phone?.trim())
    contactParts.push(<LinkText key="phone" display={data.phone} href={`tel:${data.phone.replace(/[^+\d]/g, '')}`} />);
  if (data.location?.trim()) contactParts.push(<span key="location">{data.location}</span>);
  if (data.linkedin?.trim())
    contactParts.push(<LinkText key="linkedin" display={displayUrl(data.linkedin)} href={toHref(data.linkedin)} />);
  if (data.github?.trim())
    contactParts.push(<LinkText key="github" display={displayUrl(data.github)} href={toHref(data.github)} />);
  if (data.website?.trim())
    contactParts.push(<LinkText key="website" display={displayUrl(data.website)} href={toHref(data.website)} />);

  const skillGroups = groupSkills(data.skills);
  const experiences = data.experiences.filter((e) => e.position || e.company);
  const educations = data.educations.filter((e) => e.institution || e.degree);
  const projects = data.projects.filter((p) => p.name);
  const certifications = data.certifications.filter((c) => c.name);
  const languages = data.languages.filter((l) => l.name);

  return (
    <div className="bg-white text-[#1a1a1a] text-[11px] leading-snug p-9 font-sans" style={{ aspectRatio: '210/297' }}>
      <h1 className="text-2xl font-bold tracking-wide">{data.fullName || 'Nama Lengkap'}</h1>
      {contactParts.length > 0 && (
        <div className="mt-1 text-[10px] text-gray-700">
          {contactParts.map((part, i) => (
            <span key={i}>
              {i > 0 && <span className="text-gray-400"> | </span>}
              {part}
            </span>
          ))}
        </div>
      )}

      {data.summary && (
        <section className="mt-4">
          <h2 className="text-xs font-bold uppercase tracking-wide border-b border-[#1a1a1a] pb-1 mb-2">
            Summary
          </h2>
          <p>{data.summary}</p>
        </section>
      )}

      {experiences.length > 0 && (
        <section className="mt-4">
          <h2 className="text-xs font-bold uppercase tracking-wide border-b border-[#1a1a1a] pb-1 mb-2">
            Experience
          </h2>
          <div className="space-y-2">
            {experiences.map((exp, i) => (
              <div key={i}>
                <div className="flex justify-between items-baseline">
                  <div>
                    <div className="font-bold">{exp.position}</div>
                    <div className="italic">
                      {exp.company}
                      {exp.location ? ` — ${exp.location}` : ''}
                    </div>
                  </div>
                  <div className="text-[10px] text-gray-700 whitespace-nowrap ml-3">
                    {dateRange(exp.startDate, exp.endDate, exp.current)}
                  </div>
                </div>
                {exp.bullets.filter(Boolean).length > 0 && (
                  <ul className="list-disc ml-4 mt-1">
                    {exp.bullets.filter(Boolean).map((b, bi) => (
                      <li key={bi}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section className="mt-4">
          <h2 className="text-xs font-bold uppercase tracking-wide border-b border-[#1a1a1a] pb-1 mb-2">
            Projects
          </h2>
          <div className="space-y-2">
            {projects.map((p, i) => (
              <div key={i}>
                <div className="font-bold">
                  {p.name}
                  {p.link ? (
                    <>
                      {' — '}
                      <LinkText display={displayUrl(p.link)} href={toHref(p.link)} />
                    </>
                  ) : ''}
                </div>
                {p.description && <div>{p.description}</div>}
                {p.techStack && <div className="italic">Tech Stack: {p.techStack}</div>}
                {p.bullets.filter(Boolean).length > 0 && (
                  <ul className="list-disc ml-4 mt-1">
                    {p.bullets.filter(Boolean).map((b, bi) => (
                      <li key={bi}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {educations.length > 0 && (
        <section className="mt-4">
          <h2 className="text-xs font-bold uppercase tracking-wide border-b border-[#1a1a1a] pb-1 mb-2">
            Education
          </h2>
          <div className="space-y-2">
            {educations.map((edu, i) => (
              <div key={i} className="flex justify-between items-baseline">
                <div>
                  <div className="font-bold">
                    {edu.degree}
                    {edu.fieldOfStudy ? `, ${edu.fieldOfStudy}` : ''}
                  </div>
                  <div className="italic">
                    {edu.institution}
                    {edu.gpa ? ` — GPA: ${edu.gpa}` : ''}
                  </div>
                </div>
                <div className="text-[10px] text-gray-700 whitespace-nowrap ml-3">
                  {dateRange(edu.startDate, edu.endDate)}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {Object.keys(skillGroups).length > 0 && (
        <section className="mt-4">
          <h2 className="text-xs font-bold uppercase tracking-wide border-b border-[#1a1a1a] pb-1 mb-2">
            Skills
          </h2>
          {Object.entries(skillGroups).map(([category, names]) => (
            <div key={category}>
              <span className="font-bold">{category}:</span> {names.join(', ')}
            </div>
          ))}
        </section>
      )}

      {languages.length > 0 && (
        <section className="mt-4">
          <h2 className="text-xs font-bold uppercase tracking-wide border-b border-[#1a1a1a] pb-1 mb-2">
            Languages
          </h2>
          {languages.map((lang, i) => (
            <div key={i}>
              {lang.name}
              {lang.proficiency ? ` — ${lang.proficiency}` : ''}
            </div>
          ))}
        </section>
      )}

      {certifications.length > 0 && (
        <section className="mt-4">
          <h2 className="text-xs font-bold uppercase tracking-wide border-b border-[#1a1a1a] pb-1 mb-2">
            Certifications
          </h2>
          {certifications.map((cert, i) => (
            <div key={i} className="flex justify-between">
              <div className="font-bold">
                {cert.name}
                {cert.issuer ? ` — ${cert.issuer}` : ''}
              </div>
              {cert.date && <div className="text-[10px] text-gray-700">{cert.date}</div>}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
