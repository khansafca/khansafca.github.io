import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Construction, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ui } from '../content/portfolio';
import { GlassButton, spring } from './Glass';

const seen = () => { try { return sessionStorage.getItem('notice') === 'closed'; } catch { return false; } };

/** "Still being built": a glossy notification at the start of a visit. Once closed, it stays away until the site is opened again. */
export function Notice({ show }: { show: boolean }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setOn(!seen()), 1200);
    return () => clearTimeout(timer);
  }, []);
  const close = () => {
    setOn(false);
    try { sessionStorage.setItem('notice', 'closed'); } catch { /* private mode */ }
  };
  return (
    <MotionConfig reducedMotion="user">
      <div role="status" className="pointer-events-none absolute inset-x-3 bottom-4 z-20 flex justify-center lg:inset-x-auto lg:top-2 lg:bottom-auto lg:left-2">
        <AnimatePresence>
          {on && show && (
            <motion.div key="notice" className="glass glossy pointer-events-auto relative flex w-full max-w-88 items-start gap-3 overflow-hidden rounded-2xl py-3 pl-4 font-ui text-kraft"
              initial={{ opacity: 0, y: -28, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.18 } }} transition={spring.glide}>
              <Construction size={22} className="relative mt-0.5 shrink-0" aria-hidden />
              <div className="relative min-w-0 flex-1 text-sm leading-snug">
                <p className="text-base font-semibold">{ui.noticeTitle}</p>
                <p className="mt-0.5 font-medium">{ui.noticeText}</p>
              </div>
              <GlassButton className="-my-2 mr-1 shrink-0 hover:bg-kraft/20" aria-label={ui.closeNotice} title={ui.closeNotice} onClick={close}><X size={18} aria-hidden /></GlassButton>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
