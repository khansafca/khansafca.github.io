import { programs, sections } from '../content/portfolio';
import { Held, Script, Slip, Tag } from './parts';

export const Program = ({ item }: { item: (typeof programs)[number] }) => (
  <>
    <h3 className="text-lg @xl:text-xl"><Tag>{item.name}</Tag></h3>
    <p className="mt-5 text-2xl font-semibold">{item.role}</p>
    <p className="mt-3 max-w-prose text-xl leading-relaxed">{item.description}</p>
  </>
);

export function Programs() {
  return (
    <>
      <Script className="max-w-[9em]">{sections.programs}</Script>
      {programs.map((item) => (
        <article key={item.name} className="relative mt-16 @2xl:ml-16">
          <Slip turn={0.7} className="px-7 py-10 @2xl:p-12">
            <Program item={item} />
            <Held by="tape" />
          </Slip>
        </article>
      ))}
    </>
  );
}
