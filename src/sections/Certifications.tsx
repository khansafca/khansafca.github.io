import { certifications } from '../content/portfolio';
import { downloads } from '../lib/assets';
import { paperLink, Photo, Script, Typed } from './parts';

/** The certificate pictures that are really in public/files/. */
export const scans = downloads.filter((file) => file.kind === 'certificate' && /\.(jpe?g|png|webp)$/i.test(file.path));

export const CertificationTotals = () => (
  <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
    <Typed>{certifications.kicker}</Typed>
    <p className="font-typed text-2xl text-wine">{certifications.totalCount} · {certifications.totalHours}</p>
  </div>
);

/** All certificates, or only some of them when they are spread over several pages. */
export const CertificationList = ({ from = 0, to }: { from?: number; to?: number }) => (
  <ul>
    {certifications.items.slice(from, to).map((item) => (
      <li key={item.name} className="grid gap-x-8 gap-y-1 border-t border-dashed border-brass py-4 @xl:grid-cols-[1fr_auto]">
        <div>
          <h3 className="text-xl leading-snug font-bold">{item.name}{item.detail && <span className="font-medium">, {item.detail}</span>}</h3>
          <Typed className="mt-1">{item.issuer}</Typed>
        </div>
        <p className="font-typed text-lg whitespace-nowrap text-wine">{item.hours}</p>
      </li>
    ))}
  </ul>
);

export function Certifications() {
  return (
    <>
      <Script>{certifications.heading}</Script>
      <div className="mt-4"><CertificationTotals /></div>
      <div className="mt-9"><CertificationList /></div>
      {scans.length > 0 && (
        <div className="mt-14 grid gap-12 @2xl:grid-cols-2">
          {scans.map((file) => (
            <a key={file.id} href={file.url} target="_blank" rel="noreferrer" className="block">
              <Photo src={file.path} caption={file.label} turn={-1.6} hold="clip" ratio="auto" />
              <span className={`${paperLink} mt-3 inline-block text-base`}>{file.label}</span>
            </a>
          ))}
        </div>
      )}
    </>
  );
}
