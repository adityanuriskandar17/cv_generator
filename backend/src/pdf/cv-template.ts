type CvData = {
  fullName: string;
  email: string;
  phone?: string | null;
  location?: string | null;
  linkedin?: string | null;
  github?: string | null;
  website?: string | null;
  summary?: string | null;
  experiences: Array<{
    company: string;
    position: string;
    location?: string | null;
    startDate: string;
    endDate?: string | null;
    current: boolean;
    bullets: string[];
  }>;
  educations: Array<{
    institution: string;
    degree: string;
    fieldOfStudy?: string | null;
    startDate?: string | null;
    endDate?: string | null;
    gpa?: string | null;
  }>;
  skills: Array<{ name: string; category?: string | null }>;
  certifications: Array<{ name: string; issuer?: string | null; date?: string | null }>;
  languages: Array<{ name: string; proficiency?: string | null }>;
  projects: Array<{
    name: string;
    description?: string | null;
    link?: string | null;
    techStack?: string | null;
    bullets: string[];
  }>;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toHref(value: string): string {
  const trimmed = value.trim();
  if (/^(https?|mailto|tel):/i.test(trimmed)) return trimmed;
  if (trimmed.includes('@')) return `mailto:${trimmed}`;
  return `https://${trimmed}`;
}

function displayUrl(value: string): string {
  return value.trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '');
}

function linkTag(displayValue: string, href: string): string {
  return `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(displayValue)}</a>`;
}

function dateRange(start?: string | null, end?: string | null, current?: boolean): string {
  if (!start) return '';
  const endLabel = current ? 'Present' : end || '';
  return endLabel ? `${start} - ${endLabel}` : start;
}

function groupSkillsByCategory(skills: CvData['skills']): Record<string, string[]> {
  const groups: Record<string, string[]> = {};
  for (const skill of skills) {
    const key = skill.category?.trim() || 'Skills';
    if (!groups[key]) groups[key] = [];
    groups[key].push(skill.name);
  }
  return groups;
}

export function renderCvHtml(cv: CvData): string {
  const contactParts: string[] = [];
  if (cv.email?.trim()) contactParts.push(linkTag(cv.email, `mailto:${cv.email.trim()}`));
  if (cv.phone?.trim()) contactParts.push(linkTag(cv.phone, `tel:${cv.phone.replace(/[^+\d]/g, '')}`));
  if (cv.location?.trim()) contactParts.push(escapeHtml(cv.location));
  if (cv.linkedin?.trim()) contactParts.push(linkTag(displayUrl(cv.linkedin), toHref(cv.linkedin)));
  if (cv.github?.trim()) contactParts.push(linkTag(displayUrl(cv.github), toHref(cv.github)));
  if (cv.website?.trim()) contactParts.push(linkTag(displayUrl(cv.website), toHref(cv.website)));

  const skillGroups = groupSkillsByCategory(cv.skills);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(cv.fullName)} - CV</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  body {
    font-family: Arial, Helvetica, sans-serif;
    color: #1a1a1a;
    font-size: 11pt;
    line-height: 1.4;
    margin: 0;
    padding: 36px 42px;
  }
  h1, h2, h3 { margin: 0; }
  h1 {
    font-size: 20pt;
    font-weight: 700;
    letter-spacing: 0.3px;
  }
  .contact {
    margin-top: 4px;
    font-size: 10pt;
    color: #333;
  }
  .contact span:not(:last-child)::after {
    content: " | ";
    color: #999;
  }
  section {
    margin-top: 16px;
  }
  h2 {
    font-size: 12pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    border-bottom: 1.2px solid #1a1a1a;
    padding-bottom: 3px;
    margin-bottom: 8px;
  }
  .summary {
    font-size: 10.5pt;
  }
  .entry {
    margin-bottom: 10px;
  }
  .entry:last-child {
    margin-bottom: 0;
  }
  .entry-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }
  .entry-title {
    font-weight: 700;
    font-size: 11pt;
  }
  .entry-subtitle {
    font-style: italic;
    font-size: 10.5pt;
  }
  .entry-dates {
    font-size: 10pt;
    color: #333;
    white-space: nowrap;
    margin-left: 12px;
  }
  ul {
    margin: 5px 0 0;
    padding-left: 18px;
  }
  li {
    margin-bottom: 2px;
  }
  .skills-group {
    margin-bottom: 4px;
    font-size: 10.5pt;
  }
  .skills-group-name {
    font-weight: 700;
  }
  a {
    color: #2563eb;
    text-decoration: none;
  }
</style>
</head>
<body>
  <header>
    <h1>${escapeHtml(cv.fullName)}</h1>
    <div class="contact">${contactParts.map((c) => `<span>${c}</span>`).join('')}</div>
  </header>

  ${cv.summary ? `<section><h2>Summary</h2><p class="summary">${escapeHtml(cv.summary)}</p></section>` : ''}

  ${
    cv.experiences.length
      ? `<section><h2>Experience</h2>${cv.experiences
          .map(
            (exp) => `<div class="entry">
        <div class="entry-header">
          <div>
            <div class="entry-title">${escapeHtml(exp.position)}</div>
            <div class="entry-subtitle">${escapeHtml(exp.company)}${exp.location ? ` &mdash; ${escapeHtml(exp.location)}` : ''}</div>
          </div>
          <div class="entry-dates">${escapeHtml(dateRange(exp.startDate, exp.endDate, exp.current))}</div>
        </div>
        ${exp.bullets.length ? `<ul>${exp.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
      </div>`,
          )
          .join('')}</section>`
      : ''
  }

  ${
    cv.projects.length
      ? `<section><h2>Projects</h2>${cv.projects
          .map(
            (p) => `<div class="entry">
        <div class="entry-header">
          <div class="entry-title">${escapeHtml(p.name)}${p.link ? ` &mdash; ${linkTag(displayUrl(p.link), toHref(p.link))}` : ''}</div>
        </div>
        ${p.description ? `<div>${escapeHtml(p.description)}</div>` : ''}
        ${p.techStack ? `<div class="entry-subtitle">Tech Stack: ${escapeHtml(p.techStack)}</div>` : ''}
        ${p.bullets.length ? `<ul>${p.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
      </div>`,
          )
          .join('')}</section>`
      : ''
  }

  ${
    cv.educations.length
      ? `<section><h2>Education</h2>${cv.educations
          .map(
            (edu) => `<div class="entry">
        <div class="entry-header">
          <div>
            <div class="entry-title">${escapeHtml(edu.degree)}${edu.fieldOfStudy ? `, ${escapeHtml(edu.fieldOfStudy)}` : ''}</div>
            <div class="entry-subtitle">${escapeHtml(edu.institution)}${edu.gpa ? ` &mdash; GPA: ${escapeHtml(edu.gpa)}` : ''}</div>
          </div>
          <div class="entry-dates">${escapeHtml(dateRange(edu.startDate, edu.endDate))}</div>
        </div>
      </div>`,
          )
          .join('')}</section>`
      : ''
  }

  ${
    cv.skills.length
      ? `<section><h2>Skills</h2>${Object.entries(skillGroups)
          .map(
            ([category, names]) =>
              `<div class="skills-group"><span class="skills-group-name">${escapeHtml(category)}:</span> ${names.map(escapeHtml).join(', ')}</div>`,
          )
          .join('')}</section>`
      : ''
  }

  ${
    cv.languages.length
      ? `<section><h2>Languages</h2>${cv.languages
          .map(
            (lang) =>
              `<div class="skills-group">${escapeHtml(lang.name)}${lang.proficiency ? ` &mdash; ${escapeHtml(lang.proficiency)}` : ''}</div>`,
          )
          .join('')}</section>`
      : ''
  }

  ${
    cv.certifications.length
      ? `<section><h2>Certifications</h2>${cv.certifications
          .map(
            (cert) =>
              `<div class="entry"><div class="entry-header"><div class="entry-title">${escapeHtml(cert.name)}${cert.issuer ? ` &mdash; ${escapeHtml(cert.issuer)}` : ''}</div>${cert.date ? `<div class="entry-dates">${escapeHtml(cert.date)}</div>` : ''}</div></div>`,
          )
          .join('')}</section>`
      : ''
  }
</body>
</html>`;
}
