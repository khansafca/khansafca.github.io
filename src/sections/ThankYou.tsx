import { profile, thankYou } from '../content/portfolio';
import { Contact } from './Contact';
import { Script, Slip, Tag, Typed } from './parts';

export function ThankYou() {
  return (
    <div className="flex flex-col items-center gap-10 text-center">
      <div>
        <Script className="@xl:text-8xl @3xl:text-9xl">{thankYou.heading}</Script>
        <p className="mt-8 text-lg"><Tag turn={-1}>{thankYou.kicker}</Tag></p>
      </div>
      <Slip turn={0.8} className="text-left"><Contact /></Slip>
      <div className="space-y-1 font-script text-4xl text-wine">{thankYou.closing.map((line) => <p key={line}>{line}</p>)}</div>
      <Typed>{profile.fullName}</Typed>
    </div>
  );
}
