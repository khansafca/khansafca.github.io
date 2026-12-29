import { profile, sections } from '../content/portfolio';
import { Photo, Script, Tag, Typed } from './parts';

export const AboutText = () => <p className="max-w-prose text-xl leading-relaxed">{profile.about}</p>;

/** What she does and where. */
export const AboutLine = () => (
  <>
    <Typed>{profile.interests.join(' · ')}</Typed>
    <Typed className="mt-1">{profile.location}</Typed>
  </>
);

export function AboutMe() {
  return (
    <div className="grid gap-x-12 gap-y-10 @2xl:grid-cols-[1fr_17rem]">
      <div>
        <Script>{sections.about}</Script>
        <p className="mt-8 flex flex-col items-start gap-1 text-lg">
          {profile.nameLines.map((line, i) => <Tag key={line} turn={i ? 0.6 : -0.8} className={i ? 'ml-6' : ''}>{line}</Tag>)}
        </p>
        <div className="mt-5"><AboutLine /></div>
        <div className="mt-6"><AboutText /></div>
      </div>
      <Photo src={profile.photo} caption={profile.fullName} turn={2.4} hold="clip" position="50% 88%" className="mt-8 w-60 justify-self-center @2xl:w-full" />
    </div>
  );
}
