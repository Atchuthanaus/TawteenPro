import type { MasariStudentProfile } from '../../types/onboarding';

// Use the same allowlist as the preview; never serialize the underlying private profile.
export function portfolioText(profile: MasariStudentProfile, labels: { education: string; skills: string; experience: string; projects: string }): string {
  const section = (label: string, lines: readonly string[]) => lines.length ? [label, ...lines.map(s => `• ${s}`)].join('\n') : '';
  return [profile.full_name, profile.education_level || profile.institution ? [labels.education, profile.institution, profile.field_of_study].filter(Boolean).join(' · ') : '',
    profile.additional_information, section(labels.skills, profile.skills),
    section(labels.experience, profile.employment_experience.map(e => [e.role_title, e.organization].filter(Boolean).join(' · '))),
    section(labels.projects, profile.projects)].filter(Boolean).join('\n\n');
}
