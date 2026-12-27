type Opportunity = {
  title: string;
  required_education?: readonly string[];
  required_qualifications?: readonly string[];
  required_graduation_status?: readonly string[];
};
type Group = 'school' | 'undergrad' | 'postgrad' | 'technical';
const audience: Record<Group, RegExp> = {
  school:
    /(?:high school|secondary school|grade 12|school leaver)(?: students?| pupils?| seniors?| graduates?| scholarships?| programmes?| programs?|s\b)|(?:students? in (?:high|secondary) school)|طلاب (?:الثانوية|المدارس)|منح(?:ة)? الثانوية/iu,
  undergrad:
    /\bundergraduate (?:students?|scholarships?|internships?)\b|طلاب البكالوريوس/iu,
  postgrad:
    /\b(?:postgraduate|graduate|master'?s?|doctoral|phd) (?:students?|scholarships?|fellowships?)\b|طلاب الدراسات العليا/iu,
  technical:
    /\b(?:vocational|technical college|diploma) students?\b|طلاب التعليم المهني/iu,
};
function group(level: string): Group | undefined {
  if (['secondary_school', 'higher_secondary'].includes(level)) return 'school';
  if (level === 'undergraduate') return 'undergrad';
  if (level === 'graduate') return 'postgrad';
  if (['diploma', 'vocational'].includes(level)) return 'technical';
}
export function forEducation<T extends Opportunity>(
  items: readonly T[],
  level: string | undefined,
): readonly T[] {
  if (!level) return [];
  const current = group(level);
  if (!current) return items;
  return items.filter((item) => {
    const normalize = (v: string) => v.toLowerCase().replace(/[-_]/g, ' ');
    const text = normalize(
      [
        item.title,
        ...(item.required_qualifications ?? []),
        ...(item.required_graduation_status ?? []),
        ...(item.required_education ?? []),
      ].join(' / '),
    );
    if (/all (?:education )?levels|جميع المراحل/.test(text)) return true;
    const applicantText = normalize(
      [
        ...(item.required_qualifications ?? []),
        ...(item.required_graduation_status ?? []),
        ...(item.required_education ?? []),
      ].join(' / '),
    );
    const categories = Object.keys(audience) as Group[];
    // An undergraduate award may explicitly invite graduating school pupils.
    const explicit = categories.filter((g) => audience[g].test(applicantText));
    const groups = explicit.length
      ? explicit
      : categories.filter((g) => audience[g].test(text));
    if (
      !explicit.length &&
      current === 'school' &&
      /undergraduate scholarship/.test(text) &&
      !/current(?:ly)? (?:enrolled|undergraduate)|enrolled undergraduate/.test(
        text,
      )
    )
      return true;
    if (groups.length) return groups.includes(current);
    // A minimum school credential is not the same as a school-only audience.
    const rules = (item.required_education ?? []).map(normalize);
    if (
      current === 'school' &&
      rules.length &&
      rules.every(
        (r) =>
          /bachelor|undergrad|postgrad|university degree|master|doctor|phd|بكالوريوس|ماجستير|دكتوراه/.test(
            r,
          ) && !/school|secondary|ثانوية/.test(r),
      )
    )
      return false;
    return true;
  });
}
