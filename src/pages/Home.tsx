import { profile, ui } from '../content/portfolio';
import { listUrl } from '../lib/assets';

/** Placeholder until the 3D box arrives in phase 2. */
export function Home() {
  return (
    <main className="grid min-h-dvh place-content-center gap-6 p-6 text-center">
      <h1 className="font-script text-5xl leading-tight text-wine sm:text-7xl">
        {profile.nameLines.map((line) => (
          <span key={line} className="block">{line} </span>
        ))}
      </h1>
      <p className="font-typed">{profile.title}</p>
      <p>
        <a href={listUrl} className="inline-flex min-h-11 items-center bg-wine px-5 font-ui text-base text-kraft hover:bg-cocoa">
          {ui.viewAsList}
        </a>
      </p>
    </main>
  );
}
