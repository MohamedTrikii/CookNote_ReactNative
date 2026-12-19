import React, { type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { Header, type HeaderProps } from '../organisms/Header';

export interface AppLayoutProps {
  /** Screen content. */
  children: ReactNode;
  /** Optional header configuration rendered at the top of the screen. */
  header?: HeaderProps;
  /** Wraps children in a `ScrollView` when true. Defaults to `false`. */
  scrollable?: boolean;
  /** Safe area edges to respect. Defaults to `['top', 'left', 'right']`. */
  edges?: Edge[];
  /** Applies default horizontal/vertical padding when true. Defaults to `false`. */
  padded?: boolean;
  /** Enables `KeyboardAvoidingView` around the content. Defaults to `true`. */
  keyboardAvoiding?: boolean;
  /** Optional style override for the content container. */
  contentStyle?: StyleProp<ViewStyle>;
}

/**
 * General screen layout template providing safe-area handling, themed background,
 * status bar synchronization, keyboard avoidance, optional header, and optional scroll container.
 */
export function AppLayout({
  children,
  header,
  scrollable = false,
  edges = ['top', 'left', 'right'],
  padded = false,
  keyboardAvoiding = true,
  contentStyle,
}: AppLayoutProps): React.JSX.Element {
  const { theme, isDark } = useTheme();

  const paddingStyle = padded ? { padding: theme.spacing.md } : undefined;

  const content = scrollable ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[
        styles.scrollContent,
        paddingStyle,
        contentStyle,
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, paddingStyle, contentStyle]}>{children}</View>
  );

  return (
    <SafeAreaView
      edges={edges}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      {header ? <Header {...header} /> : null}

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        enabled={keyboardAvoiding}
      >
        {content}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
