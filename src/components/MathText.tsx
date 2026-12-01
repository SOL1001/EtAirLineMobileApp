/**
 * MathText — renders a string that may contain LaTeX math alongside plain text.
 *
 * Supported delimiters (same as MathJax defaults):
 *   Inline:  \( ... \)   or  $ ... $
 *   Display: \[ ... \]   or  $$ ... $$
 *
 * When no math delimiters are detected the component renders a plain <Text>
 * so there is zero overhead for ordinary question text.
 *
 * Usage:
 *   <MathText style={styles.stem}>
 *     The velocity is \(v = \frac{d}{t}\) where d is distance.
 *   </MathText>
 */

import React, {memo} from 'react';
import {StyleSheet, Text, TextStyle, View, ViewStyle} from 'react-native';
import {MathJaxSvg} from 'react-native-mathjax-html-to-svg';
import {colors} from '../theme/colors';

// Matches inline \(...\), display \[...\], inline $...$, or display $$...$$
const HAS_MATH_RE =
  /\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]|\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/;

type Props = {
  children: string;
  /** Font size forwarded to both MathJaxSvg and plain Text. Default: 16 */
  fontSize?: number;
  /** Color forwarded to MathJaxSvg and plain Text. Default: colors.text */
  color?: string;
  /** Style applied to the outer wrapper (View when math present, Text otherwise). */
  style?: ViewStyle | TextStyle;
  /** Extra style applied only to plain-text segments. */
  textStyle?: TextStyle;
};

function MathTextInner({
  children,
  fontSize = 16,
  color = colors.text,
  style,
  textStyle,
}: Props) {
  const text = children ?? '';

  // Fast-path: no math in this string → plain Text, no MathJax overhead.
  if (!HAS_MATH_RE.test(text)) {
    return (
      <Text style={[{fontSize, color}, textStyle, style as TextStyle]}>
        {text}
      </Text>
    );
  }

  /**
   * Split the string into alternating [plainText, mathExpr, plainText, …] segments.
   * We wrap each math segment in the MathJax delimiters MathJaxSvg expects.
   */
  const segments = splitMath(text);

  return (
    <View style={[styles.wrap, style as ViewStyle]}>
      {segments.map((seg, i) =>
        seg.type === 'text' ? (
          seg.value ? (
            <Text
              key={i}
              style={[{fontSize, color, lineHeight: fontSize * 1.5}, textStyle]}>
              {seg.value}
            </Text>
          ) : null
        ) : (
          <MathJaxSvg
            key={i}
            fontSize={fontSize}
            color={color}
            fontCache>
            {seg.value}
          </MathJaxSvg>
        ),
      )}
    </View>
  );
}

export const MathText = memo(MathTextInner);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

type Segment = {type: 'text' | 'math'; value: string};

/**
 * Split `input` into plain-text and math segments.
 * Math delimiters are normalised to \(...\) for inline and \[...\] for display
 * so MathJaxSvg always receives a consistent format.
 */
function splitMath(input: string): Segment[] {
  // Tokenise: match display first (longer delimiter), then inline.
  // Order matters — $$ must come before $.
  const TOKEN_RE =
    /(\\\[[\s\S]+?\\\]|\$\$[\s\S]+?\$\$|\\\([\s\S]+?\\\)|\$[^$\n]+?\$)/g;

  const result: Segment[] = [];
  let lastIndex = 0;

  for (const match of input.matchAll(TOKEN_RE)) {
    const start = match.index!;
    // Push any plain text before this match.
    if (start > lastIndex) {
      result.push({type: 'text', value: input.slice(lastIndex, start)});
    }

    const raw = match[0];
    // Normalise dollar delimiters → backslash delimiters for MathJaxSvg.
    let normalised = raw;
    if (raw.startsWith('$$') && raw.endsWith('$$')) {
      normalised = `\\[${raw.slice(2, -2)}\\]`;
    } else if (raw.startsWith('$') && raw.endsWith('$')) {
      normalised = `\\(${raw.slice(1, -1)}\\)`;
    }
    result.push({type: 'math', value: normalised});

    lastIndex = start + raw.length;
  }

  // Push any remaining plain text after the last match.
  if (lastIndex < input.length) {
    result.push({type: 'text', value: input.slice(lastIndex)});
  }

  return result;
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 4,
  },
});
