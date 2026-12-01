import React, {ReactNode, useCallback, useState} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {ChevronLeft, RefreshCw} from 'lucide-react-native';
import {useQuestions} from '../context/QuestionsContext';
import {colors, fonts, spacing} from '../theme';

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  headerExtra?: ReactNode;
  headerRight?: ReactNode;
  scroll?: boolean;
  showBack?: boolean;
  bodyStyle?: ViewStyle;
  /** Defaults to refreshing approved questions. */
  onRefresh?: () => Promise<void> | void;
  enableRefresh?: boolean;
  /** Extra bottom space so focused inputs stay above the keyboard. */
  keyboardAware?: boolean;
};

export function PageLayout({
  title,
  subtitle,
  children,
  headerExtra,
  headerRight,
  scroll = true,
  showBack = false,
  bodyStyle,
  onRefresh,
  enableRefresh = true,
  keyboardAware = false,
}: Props) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const {refresh} = useQuestions();
  const [pulling, setPulling] = useState(false);

  const handleRefresh = useCallback(async () => {
    setPulling(true);
    try {
      if (onRefresh) {
        await onRefresh();
      } else {
        await refresh();
      }
    } finally {
      setPulling(false);
    }
  }, [onRefresh, refresh]);

  const header = (
    <View style={[styles.header, {paddingTop: insets.top + spacing.sm}]}>
      <View style={styles.headerTop}>
        {showBack ? (
          <Pressable
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back">
            <ChevronLeft size={22} color={colors.white} strokeWidth={2.4} />
          </Pressable>
        ) : null}

        <View style={styles.headerCopy}>
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={2}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        <View style={styles.headerRightRow}>
          {enableRefresh ? (
            <Pressable
              style={[styles.refreshBtn, pulling && styles.refreshBtnBusy]}
              onPress={handleRefresh}
              disabled={pulling}
              accessibilityRole="button"
              accessibilityLabel="Refresh questions">
              <RefreshCw size={18} color={colors.white} strokeWidth={2.4} />
            </Pressable>
          ) : null}
          {headerRight}
        </View>
      </View>
      {headerExtra}
    </View>
  );

  const body = <View style={[styles.body, bodyStyle]}>{children}</View>;
  const refreshControl = enableRefresh ? (
    <RefreshControl
      refreshing={pulling}
      onRefresh={handleRefresh}
      tintColor={colors.white}
      colors={[colors.primary]}
      progressBackgroundColor={colors.white}
    />
  ) : undefined;

  const content = scroll ? (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.scrollContent,
        keyboardAware && styles.scrollContentKeyboard,
      ]}
      bounces
      alwaysBounceVertical
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets={keyboardAware || Platform.OS === 'ios'}
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={refreshControl}>
      {header}
      {body}
    </ScrollView>
  ) : (
    <>
      {header}
      <View style={[styles.body, bodyStyle, styles.bodyStatic]}>
        {children}
      </View>
    </>
  );

  return (
    <View style={styles.root}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={colors.primary}
        translucent={false}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
        enabled={keyboardAware || Platform.OS === 'ios'}>
        {content}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 140,
    flexGrow: 1,
  },
  scrollContentKeyboard: {
    paddingBottom: 280,
  },
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  headerCopy: {
    flex: 1,
    paddingRight: spacing.xs,
    minHeight: 36,
    justifyContent: 'center',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  headerRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: 2,
  },
  refreshBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshBtnBusy: {
    opacity: 0.6,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 26,
    color: colors.white,
    letterSpacing: -0.4,
    lineHeight: 32,
  },
  subtitle: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: 'rgba(255,255,255,0.92)',
    marginTop: 4,
    lineHeight: 18,
  },
  body: {
    backgroundColor: '#FFFFFF',
    marginTop: -14,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    flexGrow: 1,
  },
  bodyStatic: {
    flex: 1,
  },
});
