import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'framer-motion';
import { createContext, useContext, useId, useState, type ComponentProps, type PointerEvent, type ReactNode } from 'react';

/** Springs of the controls (values from beui.dev): light and quick, like small pieces of glass. */
export const spring = {
  press: { type: 'spring', stiffness: 500, damping: 30, mass: 0.6 },
  swap: { type: 'spring', stiffness: 460, damping: 30, mass: 0.55 },
  glide: { type: 'spring', stiffness: 360, damping: 32, mass: 0.6 },
} as const;

const Over = createContext<{ over?: string; setOver: (id?: string) => void }>({ setOver: () => {} });

/** A piece of glass holding one or more controls. Light follows the mouse over it. The look itself is `.glass` in styles.css. */
export function Glass({ children, className = '', light, ...rest }: ComponentProps<typeof motion.div> & { light?: boolean }) {
  const [over, setOver] = useState<string>();
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--gx', `${event.clientX - box.left}px`);
    event.currentTarget.style.setProperty('--gy', `${event.clientY - box.top}px`);
  };
  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={useId()}>
        <Over value={{ over, setOver }}>
          <motion.div {...rest} className={`glass relative flex items-center rounded-full font-ui font-medium ${light ? 'glass-light text-cocoa' : 'text-kraft'} ${className}`} onPointerMove={onPointerMove} onPointerLeave={() => setOver(undefined)}>
            {children as ReactNode}
          </motion.div>
        </Over>
      </LayoutGroup>
    </MotionConfig>
  );
}

const item = 'relative inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current disabled:cursor-default';

/** What every control shares: it gives way when pressed, and one highlight glides from control to control. */
function useItem(className: string, children: ReactNode, off?: boolean, on?: boolean) {
  const id = useId();
  const { over, setOver } = useContext(Over);
  return {
    className: `${item} ${className}`,
    whileTap: off ? undefined : { scale: 0.92 },
    transition: spring.press,
    onPointerEnter: (event: PointerEvent) => event.pointerType === 'mouse' && setOver(id),
    children: (
      <>
        {over === id && !off && <motion.span aria-hidden layoutId="over" transition={spring.glide} className="absolute inset-1 rounded-full bg-current/18" />}
        {on && <span aria-hidden className="absolute inset-1 rounded-full bg-wine" />}
        <span className={`relative inline-flex items-center gap-2 transition-opacity duration-200 ${off ? 'opacity-40' : ''}`}>{children}</span>
      </>
    ),
  };
}

type ButtonProps = Omit<ComponentProps<typeof motion.button>, 'children'> & { children: ReactNode; filled?: boolean };
export function GlassButton({ className = 'px-3', children, filled, ...rest }: ButtonProps) {
  return <motion.button type="button" {...rest} {...useItem(className, children, rest.disabled, filled)} />;
}

type LinkProps = Omit<ComponentProps<typeof motion.a>, 'children'> & { children: ReactNode };
export function GlassLink({ className = 'px-3', children, ...rest }: LinkProps) {
  return <motion.a {...rest} {...useItem(className, children)} />;
}

/** One icon makes room for the other. `name` says which one is showing. */
export function Swap({ name, children }: { name: string; children: ReactNode }) {
  return (
    <span className="relative grid size-5 place-items-center">
      <AnimatePresence initial={false}>
        <motion.span key={name} className="absolute inset-0" transition={spring.swap}
          initial={{ opacity: 0, scale: 0.4, rotate: -50 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.4, rotate: 50 }}>
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
