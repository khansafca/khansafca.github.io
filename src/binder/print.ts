/** Prints a piece of the page (HTML) onto a canvas, so that it can lie on a 3D sheet while the sheet moves. */

const files = new Map<string, Promise<string>>();
const asData = (url: string) => {
  if (url.startsWith('data:')) return Promise.resolve(url);
  if (!files.has(url)) files.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(url); return r.blob(); }).then((blob) => new Promise<string>((done, fail) => {
    const reader = new FileReader();
    reader.onload = () => done(reader.result as string);
    reader.onerror = fail;
    reader.readAsDataURL(blob);
  })));
  return files.get(url)!;
};

const links = /url\((['"]?)([^'")]+)\1\)/g;
async function inline(text: string, base: string) {
  const found = [...new Set([...text.matchAll(links)].map((m) => m[2]))].filter((url) => !url.startsWith('data:') && !url.startsWith('#'));
  const data = new Map(await Promise.all(found.map(async (url) => [url, await asData(new URL(url, base).href).catch(() => '')] as const)));
  return text.replace(links, (all, _q, url: string) => (data.has(url) ? `url("${data.get(url)}")` : all));
}

let styles: Promise<string> | undefined;
/** Everything in the site's stylesheets, with fonts and paper textures packed in: a picture may not load other files. */
function sheetText() {
  return (styles ??= (async () => {
    const parts: Promise<string>[] = [];
    for (const sheet of document.styleSheets) {
      let rules: CSSRuleList;
      try { rules = sheet.cssRules; } catch { continue; }
      const base = sheet.href ?? location.href;
      for (const rule of rules) {
        if (rule instanceof CSSFontFaceRule) {
          const src = rule.style.getPropertyValue('src').match(/url\([^)]+\)\s*format\(['"]?woff2['"]?\)/)?.[0] ?? rule.style.getPropertyValue('src');
          const name = rule.style.getPropertyValue('font-family');
          if (!src.includes('url(')) continue;
          parts.push(inline(`@font-face{font-family:${name};font-weight:${rule.style.getPropertyValue('font-weight') || 400};src:${src}}`, base));
        } else parts.push(inline(rule.cssText, base));
      }
    }
    return (await Promise.all(parts)).join('\n');
  })().catch((error) => { styles = undefined; throw error; }));
}

const safari = typeof navigator !== 'undefined' && /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

export async function print(source: HTMLElement, width: number, height: number, scale: number): Promise<HTMLCanvasElement> {
  await document.fonts.ready;
  const css = await sheetText();
  const copy = source.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[data-screen-only]').forEach((el) => el.remove());
  await Promise.all([...copy.querySelectorAll('img')].map(async (img) => { img.removeAttribute('loading'); img.src = await asData(new URL(img.getAttribute('src') ?? '', location.href).href); }));
  for (const el of copy.querySelectorAll<HTMLElement>('[style*="url("]')) el.setAttribute('style', await inline(el.getAttribute('style')!, location.href));
  const body = new XMLSerializer().serializeToString(copy);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width * scale}" height="${height * scale}" viewBox="0 0 ${width} ${height}"><foreignObject x="0" y="0" width="${width}" height="${height}">` +
    `<div xmlns="http://www.w3.org/1999/xhtml"><style><![CDATA[${css}]]></style>${body}</div></foreignObject></svg>`;
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  if (safari) await new Promise((done) => setTimeout(done, 120)); // Safari decodes the packed photos a moment later
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}
