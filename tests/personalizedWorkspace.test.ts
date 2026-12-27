import assert from 'node:assert/strict';
import { test } from 'node:test';
import { forEducation } from '../features/home/educationFit.ts';
import { suggestedPlans } from '../features/learning/suggestedPlans.ts';

test('curated matches separate school scholarships and postgraduate fellowships without hiding general awards', () => {
  const items = [
    { title: 'High-school scholarship for science' },
    { title: 'Postgraduate fellowships in science' },
    { title: 'Open science challenge' },
  ];
  assert.deepEqual(forEducation(items, 'higher_secondary'), [
    items[0],
    items[2],
  ]);
  assert.deepEqual(forEducation(items, 'graduate'), [items[1], items[2]]);
  assert.deepEqual(forEducation(items, undefined), []);
});
test('minimum education and inclusive audiences differ from school-only programmes', () => {
  const items = [
    {
      title: 'Assistant',
      required_education: ['high school diploma or equivalent'],
    },
    { title: 'Research position', required_education: ['master degree'] },
    { title: 'Workshop for high school students and postgraduate students' },
  ];
  assert.deepEqual(forEducation(items, 'graduate'), items);
  assert.deepEqual(forEducation(items, 'secondary_school'), [
    items[0],
    items[2],
  ]);
});
test('suggestions follow chosen roles and interests, deduplicate and change activities with education', () => {
  const profile = {
    education_level: 'higher_secondary',
    preferred_roles: [' Design '],
    career_interests: ['design', 'Data', 'Medicine', 'Engineering'],
    career_goals: [],
  };
  const plans = suggestedPlans(profile, false);
  assert.deepEqual(
    plans.map((p) => p.goal),
    ['Design', 'Data', 'Medicine'],
  );
  assert.notDeepEqual(
    plans[0]?.steps,
    suggestedPlans({ ...profile, education_level: 'graduate' }, false)[0]
      ?.steps,
  );
  assert.deepEqual(
    suggestedPlans(
      { ...profile, career_interests: [], preferred_roles: [] },
      false,
    ),
    [],
  );
});
