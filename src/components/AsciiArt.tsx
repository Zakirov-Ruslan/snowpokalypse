import { useEffect, useState } from 'react';

const ASCII_ART = [
  [
    '      /\\',
    '     /  \\',
    '    /____\\',
    '   /\\    /\\',
    '  /  \\  /  \\',
    ' /____\\/____\\',
    '      ||',
    '     /||\\',
  ].join('\n'),
  [
    '    .-""-.',
    '   / o  o \\',
    '   |  __  |',
    '   \\  --  /',
    '  .-(____)-.',
    ' (  (    )  )',
    '  `-(____)-`',
  ].join('\n'),
];

const CHAR_DELAY_MS = 45;
const HOLD_DELAY_MS = 2600;

export default function AsciiArt() {
  const [artIndex, setArtIndex] = useState(0);
  const [visibleChars, setVisibleChars] = useState(0);
  const art = ASCII_ART[artIndex];

  useEffect(() => {
    if (visibleChars < art.length) {
      const timer = window.setTimeout(() => setVisibleChars((count) => count + 1), CHAR_DELAY_MS);
      return () => window.clearTimeout(timer);
    }

    const timer = window.setTimeout(() => {
      setVisibleChars(0);
      setArtIndex((index) => (index + 1) % ASCII_ART.length);
    }, HOLD_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [art, artIndex, visibleChars]);

  return (
    <pre className="ascii-art" aria-hidden="true">
      <span className="ascii-art__ghost">{art}</span>
      <span className="ascii-art__typed">{art.slice(0, visibleChars)}</span>
    </pre>
  );
}
