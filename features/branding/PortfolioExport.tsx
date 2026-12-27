import React from 'react';
import { useTranslation } from 'react-i18next';
import { AppText, SecondaryButton } from '@/components/ui';
import { useAppLocale } from '@/hooks/useAppLocale';
import type { MasariStudentProfile } from '@/types/onboarding';
import { brandingCopy } from './copy';
import { portfolioText } from './portfolio';
import { savePrivateFile } from './privateFiles';
import { useBrandingAction } from './useBrandingAction';

export function PortfolioExport({ profile }: { profile: MasariStudentProfile | null }) {
  const { t } = useTranslation('common');
  const c = brandingCopy[useAppLocale().language];
  const action = useBrandingAction(c.fail);
  return <>
    <AppText variant="caption" muted>{c.private}</AppText>
    <SecondaryButton label={c.portfolio} loading={action.busy} disabled={!profile} onPress={() => void action.run(async () => {
      if (!profile) return;
      const text = portfolioText(profile, { education: profile.education_level ? t(`onboarding.edu_${profile.education_level}`) : '', skills: t('profileView.secSkills'), experience: t('profileView.secWorkExperience'), projects: t('profileView.secProjects') });
      await savePrivateFile({ format: 'txt', text }, c.unavailable, action.active);
    })} />
    {action.error ? <AppText accessibilityRole="alert">{action.error}</AppText> : null}
  </>;
}
