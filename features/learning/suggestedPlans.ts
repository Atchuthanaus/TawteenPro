type Choices = {
  education_level: string;
  preferred_roles?: readonly string[];
  career_interests: readonly string[];
  career_goals: readonly string[];
  field_of_study?: string;
};
export function suggestedPlans(profile: Choices | null, arabic: boolean) {
  if (!profile?.education_level) return [];
  const school = ['secondary_school', 'higher_secondary'].includes(
    profile.education_level,
  );
  const seen = new Set<string>();
  return [
    ...(profile.preferred_roles ?? []),
    ...profile.career_interests,
    ...profile.career_goals,
    profile.field_of_study ?? '',
  ]
    .flatMap((raw) => {
      const goal = raw.trim().replace(/\s+/g, ' ').slice(0, 120);
      const key = goal.toLowerCase();
      if (goal.length < 2 || seen.has(key)) return [];
      seen.add(key);
      const steps = arabic
        ? school
          ? [
              `اكتشف أساسيات ${goal}`,
              'جرّب نشاطاً موجهاً',
              'اشرح ما تعلمته بمثال',
            ]
          : [
              `اختر مشكلة عملية في ${goal}`,
              'أنجز مشروعاً تطبيقياً',
              'قيّم النتيجة وأضف مثالاً إلى ملف أعمالك',
            ]
        : school
          ? [
              `Explore the foundations of ${goal}`,
              'Try a guided activity',
              'Explain what you learned with an example',
            ]
          : [
              `Choose a practical problem in ${goal}`,
              'Build a small project',
              'Evaluate the result and document it for your portfolio',
            ];
      return [{ key, goal, steps }];
    })
    .slice(0, 3);
}
