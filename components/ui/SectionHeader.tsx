import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { TouchTarget } from '@/components/ui/TouchTarget';
import { useAppLocale } from '@/hooks/useAppLocale';
import { masariColors } from '@/styles/tokens';

export interface SectionHeaderProps {
  readonly title: string;
  readonly actionLabel?: string;
  readonly onActionPress?: () => void;
}

export function SectionHeader({
  title,
  actionLabel,
  onActionPress,
}: SectionHeaderProps): React.JSX.Element {
  const locale = useAppLocale();

  const {width,fontScale}=useWindowDimensions();
  const stacked=!!actionLabel && width/fontScale<350;
  return (
    <View style={[styles.row, { flexDirection: stacked ? 'column' : locale.rowDirection, alignItems: stacked ? 'stretch' : 'center' }]}>
      <AppText
        variant="title"
        weight="700"
        accessibilityRole="header"
        style={[styles.title, { flex: stacked ? 0 : 1, textAlign: locale.textAlignStart }]}>
        {title}
      </AppText>
      {actionLabel && onActionPress ? (
        <TouchTarget
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          onPress={onActionPress}
          style={styles.actionBtn}>
          <AppText variant="bodySmall" weight="600" style={[styles.actionText,{textAlign:locale.textAlignStart}]}>
            {actionLabel}
          </AppText>
        </TouchTarget>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  title: {
    flex: 1,
    fontSize: 19,
    lineHeight: 25,
    color: masariColors.textPrimary,
  },
  actionBtn: {
    minHeight: 44,
    paddingHorizontal: 6,
    justifyContent: 'center',
  },
  actionText: {
    color: masariColors.primary,
    fontSize: 13.5,
  },
});
