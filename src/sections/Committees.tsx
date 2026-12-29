import { committees, sections } from '../content/portfolio';
import { Script, Tag, Typed } from './parts';

export const Committee = ({ item, turn = 0 }: { item: (typeof committees)[number]; turn?: number }) => (
  <>
    <h3 className="text-lg"><Tag turn={turn}>{item.name}</Tag></h3>
    {item.role && <p className="mt-2 text-2xl leading-snug font-semibold">{item.role}</p>}
    <Typed className="mt-1.5">{item.period}</Typed>
  </>
);

export function Committees() {
  return (
    <>
      <Script>{sections.committees}</Script>
      <div className="mt-14 grid gap-x-10 gap-y-9 @2xl:grid-cols-2">
        {committees.map((item, i) => (
          <article key={item.name} className={i % 2 ? '@2xl:mt-8' : ''}>
            <Committee item={item} turn={[-0.7, 0.5, 0.4, -0.5][i % 4]} />
          </article>
        ))}
      </div>
    </>
  );
}
