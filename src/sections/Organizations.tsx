import { organizations, sections } from '../content/portfolio';
import { assetUrl } from '../lib/assets';
import { Photo, Script, Tag, Typed } from './parts';

type Organization = (typeof organizations)[number];

export const OrganizationHead = ({ item }: { item: Organization }) => (
  <>
    <h3 className="text-xl @xl:text-2xl"><Tag turn={-0.5}>{item.name}</Tag></h3>
    <p className="mt-4 text-2xl leading-snug font-semibold">{item.role}</p>
    <Typed className="mt-1">{item.period}</Typed>
  </>
);

export const OrganizationPoints = ({ item }: { item: Organization }) => (
  <ol className="max-w-prose list-decimal space-y-3 pl-6 text-xl leading-snug marker:font-typed marker:text-base marker:text-wine">
    {item.points.map((point) => <li key={point} className="pl-1">{point}</li>)}
  </ol>
);

export function Organizations() {
  return (
    <>
      <Script>{sections.organizations}</Script>
      {organizations.map((item) => (
        <article key={item.name} className="mt-12">
          <div className="stamp-shadow">
            <div className="stamp-edge paper-grain bg-kraft px-8 py-10 @2xl:px-14 @2xl:py-14">
              <OrganizationHead item={item} />
              <div className="mt-6"><OrganizationPoints item={item} /></div>
            </div>
          </div>
          {item.photos.some(assetUrl) && (
            <div className="mt-10 grid gap-8 @xl:grid-cols-2">
              {item.photos.map((src, i) => <Photo key={src} src={src} caption={item.name} turn={i ? 2 : -2} ratio="4 / 3" />)}
            </div>
          )}
        </article>
      ))}
    </>
  );
}
