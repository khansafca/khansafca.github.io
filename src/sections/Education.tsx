import { education, labels, sections } from '../content/portfolio';
import { assetUrl } from '../lib/assets';
import { Script, Tag, Typed } from './parts';

export const Studies = ({ item }: { item: (typeof education)[number] }) => (
  <>
    <h3 className="text-xl @xl:text-2xl"><Tag>{item.school}</Tag></h3>
    <p className="mt-4 text-2xl leading-snug font-semibold">{item.program}</p>
    <Typed className="mt-2">{item.period}</Typed>
    <p className="mt-4 text-xl">{labels.gpa} <span className="font-typed text-3xl text-wine">{item.gpa}</span></p>
  </>
);

export function Education() {
  const strip = assetUrl('assets/folder/strip.webp');
  return (
    <>
      <Script>{sections.education}</Script>
      {education.map((item) => {
        const logo = assetUrl('assets/folder/unj.webp') ?? assetUrl(item.logo);
        return (
          <article key={item.school} className="relative mt-14 grid items-center gap-x-10 gap-y-6 px-7 py-14 @xl:grid-cols-[auto_1fr] @xl:px-14 @2xl:py-20" style={{ rotate: '-0.8deg' }}>
            {strip && <img src={strip} alt="" draggable={false} className="absolute inset-0 size-full drop-shadow-[2px_4px_5px_rgb(12_12_0/0.35)]" />}
            {logo && <img src={logo} alt="" draggable={false} className="relative w-28 -rotate-3 drop-shadow-[1px_2px_2px_rgb(12_12_0/0.35)] @2xl:w-36" />}
            <div className="relative"><Studies item={item} /></div>
          </article>
        );
      })}
    </>
  );
}
