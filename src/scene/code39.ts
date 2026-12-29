// Code 39 bar patterns: nine bars and spaces per character, n = narrow, w = wide.
const patterns: Record<string, string> = {
  0: 'nnnwwnwnn', 1: 'wnnwnnnnw', 2: 'nnwwnnnnw', 3: 'wnwwnnnnn', 4: 'nnnwwnnnw', 5: 'wnnwwnnnn', 6: 'nnwwwnnnn', 7: 'nnnwnnwnw', 8: 'wnnwnnwnn', 9: 'nnwwnnwnn',
  A: 'wnnnnwnnw', B: 'nnwnnwnnw', C: 'wnwnnwnnn', D: 'nnnnwwnnw', E: 'wnnnwwnnn', F: 'nnwnwwnnn', G: 'nnnnnwwnw', H: 'wnnnnwwnn', I: 'nnwnnwwnn', J: 'nnnnwwwnn',
  K: 'wnnnnnnww', L: 'nnwnnnnww', M: 'wnwnnnnwn', N: 'nnnnwnnww', O: 'wnnnwnnwn', P: 'nnwnwnnwn', Q: 'nnnnnnwww', R: 'wnnnnnwwn', S: 'nnwnnnwwn', T: 'nnnnwnwwn',
  U: 'wwnnnnnnw', V: 'nwwnnnnnw', W: 'wwwnnnnnn', X: 'nwnnwnnnw', Y: 'wwnnwnnnn', Z: 'nwwnwnnnn', '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', '*': 'nwnnwnwnn',
};

/** Black bars as [start, width], measured in narrow units, for a real scannable barcode. */
export function code39(text: string) {
  const bars: [number, number][] = [];
  let x = 0;
  for (const char of `*${text.toUpperCase()}*`) {
    const pattern = patterns[char];
    if (!pattern) continue;
    [...pattern].forEach((size, index) => {
      const width = size === 'w' ? 2.5 : 1;
      if (index % 2 === 0) bars.push([x, width]);
      x += width;
    });
    x += 1;
  }
  return { bars, width: x - 1 };
}
