import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { spring } from '../controls/Glass';
import { inTheBox, profile, projects, ui } from '../content/portfolio';
import { ProjectCase } from '../sections/Projects';

const dateText = () => {
  const now = new Date(), say = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', options).format(now);
  return { day: say({ weekday: 'short', day: 'numeric', month: 'short' }), time: say({ hour: '2-digit', minute: '2-digit' }) };
};
function Clock() {
  const [now, setNow] = useState(dateText);
  useEffect(() => { const timer = setInterval(() => setNow(dateText()), 10_000); return () => clearInterval(timer); }, []);
  return <p className="whitespace-nowrap">{now.day} <span className="ml-2 tabular-nums">{now.time}</span></p>;
}

/** The cloth from the box, dark red on dark red. */
const wallpaper: CSSProperties = {
  backgroundColor: 'var(--color-wine)',
  backgroundImage: [
    'radial-gradient(120% 90% at 0% 0%, rgb(243 232 218 / 0.2), transparent 55%)',
    'linear-gradient(135deg, transparent 45%, rgb(12 12 0 / 0.35))',
    'repeating-linear-gradient(0deg, rgb(12 12 0 / 0.13) 0 26px, transparent 26px 52px)',
    'repeating-linear-gradient(90deg, rgb(12 12 0 / 0.13) 0 26px, transparent 26px 52px)',
  ].join(','),
};

const Folder = ({ number, open }: { number: string; open: boolean }) => (
  <span aria-hidden className="relative block h-15 w-19 short:h-9 short:w-11.5 drop-shadow-[2px_3px_3px_rgb(12_12_0/0.4)]">
    <svg viewBox="0 0 76 60" className="absolute inset-0 size-full">
      <path d="M3 8q0-4 4-4h20q3 0 4.500 3l1.500 3h36q4 0 4 4v38q0 4-4 4H7q-4 0-4-4z" fill="var(--color-brass)" />
      {open && <path d="M9 13h58v30H9z" fill="var(--color-kraft)" />}
      <path d={open ? 'M1 22q0-4 4-4h66q4 0 4 4l-3 30q0 4-4 4H8q-4 0-4-4z' : 'M3 18q0-4 4-4h62q4 0 4 4v34q0 4-4 4H7q-4 0-4-4z'} fill="var(--color-linen)" />
    </svg>
    <span className="absolute bottom-2 left-3 font-typed text-base leading-none short:bottom-1 short:left-2 short:text-xs text-walnut">{number}</span>
  </span>
);

/** What is on the screen: a menu bar, a folder for every project, and the project that is open in a window. */
export function Desktop({ still, open, onOpen }: { still: boolean; open?: string; onOpen: (id?: string) => void }) {
  const project = projects.find(({ id }) => id === open);
  const folders = useRef<Record<string, HTMLButtonElement | null>>({});
  const page = useRef<HTMLDivElement>(null);
  const before = useRef(open);
  useEffect(() => {
    if (before.current === open) return;
    if (open) page.current?.focus({ preventScroll: true });
    else if (before.current) folders.current[before.current]?.focus({ preventScroll: true });
    before.current = open;
  }, [open]);

  return (
    <div className="desk absolute inset-0 flex flex-col overflow-hidden text-kraft select-none" style={wallpaper}>
      <header className="flex h-8 shrink-0 items-center gap-5 bg-ink/45 px-4 font-ui text-sm font-medium">
        <p className="truncate font-semibold max-sm:text-xs">{profile.fullName}</p>
        <div className="ml-auto"><Clock /></div>
      </header>
      <div className="relative min-h-0 flex-1">
        <h2 className="pointer-events-none absolute right-6 bottom-3 font-script text-7xl leading-tight text-kraft/85 @2xl/desk:inset-0 @2xl/desk:left-44 @2xl/desk:grid @2xl/desk:place-items-center @2xl/desk:text-[150px]">{inTheBox.laptop}</h2>
        <ul className="grid grid-cols-2 gap-x-2 gap-y-3 p-3 @2xl/desk:absolute @2xl/desk:inset-y-0 @2xl/desk:left-0 @2xl/desk:w-44 @2xl/desk:grid-cols-1 @2xl/desk:content-start @2xl/desk:gap-y-1">
          {projects.map(({ id, number, title }) => (
            <li key={id}>
              <button ref={(el) => { folders.current[id] = el; }} type="button" title={title} aria-expanded={open === id} onClick={() => onOpen(open === id ? undefined : id)}
                className="flex w-full cursor-pointer flex-col items-center gap-1.5 rounded-lg p-2 short:gap-1 short:p-1 text-center font-ui text-[13px] leading-tight font-medium outline-none hover:bg-kraft/12 focus-visible:outline-2 focus-visible:outline-kraft aria-expanded:bg-kraft/20">
                <Folder number={number} open={open === id} />
                <span className="line-clamp-2 short:line-clamp-1 [text-shadow:0_1px_2px_rgb(12_12_0/0.7)]">{title}</span>
              </button>
            </li>
          ))}
        </ul>
        <AnimatePresence mode="popLayout" initial={false}>
          {project && (
            <motion.section key={project.id} aria-label={project.title} transition={spring.glide}
              initial={still ? { opacity: 0 } : { opacity: 0, scale: 0.5, x: '-30%', y: `${projects.indexOf(project) * 14 - 24}%` }} animate={{ opacity: 1, scale: 1, x: 0, y: 0 }} exit={still ? { opacity: 0 } : { opacity: 0, scale: 0.7, transition: { duration: 0.16 } }}
              className="absolute inset-0 flex flex-col overflow-hidden bg-linen text-cocoa shadow-[3px_8px_24px_rgb(12_12_0/0.55)] @2xl/desk:inset-y-3 @2xl/desk:right-4 @2xl/desk:left-46 @2xl/desk:rounded-lg">
              <header className="flex h-11 shrink-0 items-center gap-3 border-b border-walnut/40 bg-kraft pl-4 font-ui text-sm font-medium">
                <p className="truncate"><span className="mr-3 font-typed text-walnut">{project.number}</span>{project.title}</p>
                <button type="button" aria-label={ui.closeWindow} title={ui.closeWindow} onClick={() => onOpen()} className="ml-auto grid size-11 shrink-0 cursor-pointer place-items-center outline-none hover:bg-wine hover:text-kraft focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-wine"><X size={18} aria-hidden /></button>
              </header>
              <div ref={page} tabIndex={-1} className="@container min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-7 outline-none select-text @2xl:px-10">
                <ProjectCase project={project} />
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
