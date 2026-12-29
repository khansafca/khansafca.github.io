import { sections, work } from '../content/portfolio';
import { assetUrl } from '../lib/assets';
import { Photo, Script, Slip, Tag, Typed } from './parts';

export const Job = ({ job }: { job: (typeof work)[number] }) => (
  <>
    <h3 className="text-3xl leading-tight font-semibold">{job.role}</h3>
    <p className="mt-3 text-lg"><Tag>{job.company}</Tag></p>
    <Typed className="mt-3">{job.period}</Typed>
  </>
);

export function WorkExperience() {
  return (
    <>
      <Script>{sections.work}</Script>
      <div className="mt-12 space-y-14">
        {work.map((job, i) => {
          const photos = job.photos.filter((photo) => assetUrl(photo.src));
          return (
            <article key={job.role} className={`grid items-center gap-x-12 gap-y-9 ${photos.length ? '@2xl:grid-cols-[1fr_17rem]' : ''}`}>
              <Slip turn={i % 2 ? 0.7 : -0.8} className="@2xl:p-8"><Job job={job} /></Slip>
              {photos.map((photo) => (
                <div key={photo.src} className="w-60 justify-self-center @2xl:w-full">
                  <Photo src={photo.src} caption={photo.caption} turn={-2.2} />
                  <p className="mt-3 text-center text-sm"><Tag turn={1}>{photo.caption}</Tag></p>
                </div>
              ))}
            </article>
          );
        })}
      </div>
    </>
  );
}
