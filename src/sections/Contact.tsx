import { contact, labels } from '../content/portfolio';
import { paperLink } from './parts';

type Way = 'email' | 'whatsapp' | 'linkedin' | 'github';

/** Contact links. An object can show only some of them: the business card has email and LinkedIn. */
export function Contact({ show = ['email', 'whatsapp', 'linkedin', 'github'] }: { show?: Way[] }) {
  const ways: Record<Way, { text: string; href: string }> = {
    email: { text: contact.email, href: `mailto:${contact.email}` },
    whatsapp: { text: contact.phoneDisplay, href: contact.whatsapp },
    linkedin: { text: contact.linkedinDisplay, href: contact.linkedin },
    github: { text: contact.githubDisplay, href: contact.github },
  };
  return (
    <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4">
      {show.map((way) => (
        <div key={way} className="contents">
          <dt className="font-typed text-sm text-walnut">{labels[way]}</dt>
          <dd className="min-w-0"><a href={ways[way].href} className={`${paperLink} inline-flex min-h-11 items-center text-base break-all`}>{ways[way].text}</a></dd>
        </div>
      ))}
    </dl>
  );
}
