import { useEffect, useRef } from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";

export default function PullCord({ isDark, onToggleTheme }) {
  const reduced = useReducedMotion();
  const gesture = useRef(null);
  const timer = useRef();
  const pitch = useSpring(0, { stiffness: 210, damping: 22 });
  const yaw = useSpring(0, { stiffness: 210, damping: 22 });
  const sheen = useTransform(yaw, [-18, 18], [".24", ".45"]);
  const angle = useSpring(0, { stiffness: 60, damping: 7 });
  const drop = useSpring(0, { stiffness: 300, damping: 13 });
  const extension = useSpring(0, { stiffness: 300, damping: 17 });
  const sideways = useSpring(0, { stiffness: 210, damping: 22 });
  const bulb = useSpring(1, { stiffness: 420, damping: 13 });
  const glow = useSpring(isDark ? 1 : 0, { stiffness: isDark ? 120 : 170, damping: isDark ? 21 : 27 });
  const cord = useTransform(() => {
    const x = sideways.get(), y = extension.get();
    return `M30 25 Q30 35 ${30+x} ${43+y}`;
  });
  useEffect(() => {
    if (reduced) glow.jump(isDark ? 1 : 0);
    else glow.set(isDark ? 1 : 0);
  }, [isDark, reduced, glow]);
  useEffect(() => () => clearTimeout(timer.current), []);

  function release() {
    angle.set(0);
    drop.set(0);
    extension.set(0);
    sideways.set(0);
  }
  function toggle() {
    onToggleTheme();
    if (!reduced) {
      drop.jump(drop.get() + 2);
      drop.set(1);
      angle.jump(angle.get() - 2);
      angle.set(0);
      bulb.jump(isDark ? 0.96 : 1.08);
      bulb.set(1);
    }
  }
  function keyboardPull() {
    toggle();
    if (reduced) return;
    clearTimeout(timer.current);
    angle.set(-6);
    extension.set(9);
    drop.set(2);
    timer.current = setTimeout(release, 140);
  }
  function resetHover() {
    pitch.set(0);
    yaw.set(0);
  }
  function move(event) {
    const drag = gesture.current;
    if (!drag) {
      if (reduced || event.pointerType !== "mouse" || event.buttons) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      pitch.set((0.5 - (event.clientY - bounds.top) / bounds.height) * 16);
      yaw.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 36);
      return;
    }
    if (event.pointerId !== drag.id) return;
    const x = event.clientX - drag.x, y = event.clientY - drag.y;
    const scale = drag.unitsPerPixel;
    const pull = Math.max(0, y * scale);
    const travel = 32 * (1 - Math.exp(-pull / 32));
    if (!reduced) {
      extension.jump(travel);
      sideways.set(Math.max(-15, Math.min(15, x * 0.45)));
      angle.set(Math.max(-14, Math.min(14, -x * scale * travel / 65)));
      drop.set(Math.max(0, travel - 5) * 0.12);
    }
    if (y >= 28 && !drag.flipped) {
      drag.flipped = true;
      toggle();
    }
  }
  function finish(event) {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    gesture.current = null;
    release();
  }
  return <button type="button" role="switch" aria-label="Zodooo light mode" aria-checked={!isDark}
    title={isDark ? "Pull down for light mode" : "Pull down for dark mode"}
    className="relative pendant-control shrink-0 touch-none select-none rounded-full cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-[#426BFF]"
    onPointerDown={event => {
      if (event.button !== 0 || gesture.current) return;
      clearTimeout(timer.current);
      resetHover();
      event.currentTarget.setPointerCapture(event.pointerId);
      gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, unitsPerPixel: 48 / event.currentTarget.getBoundingClientRect().width };
    }}
    onPointerLeave={resetHover} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}
    onClick={event => { if (event.detail === 0) keyboardPull(); }}>
    <motion.span className="pointer-events-none block h-full w-full" style={{ transformPerspective: 360, rotateX: reduced ? 0 : pitch, rotateY: reduced ? 0 : yaw, transformOrigin: "50% 0%" }}>
    <svg viewBox="0 -20 48 76" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="pendant-enamel" x1="0" y1="0" x2="1" y2=".22" gradientUnits="objectBoundingBox">
          <stop stopColor="#11264f"/><stop offset=".16" stopColor="#315499"/><motion.stop offset={reduced ? ".34" : sheen} stopColor="#809fd8"/><stop offset=".48" stopColor="#4b70ae"/><stop offset=".76" stopColor="#233f75"/><stop offset="1" stopColor="#101e39"/>
        </linearGradient>
        <linearGradient id="pendant-brass"><stop stopColor="#705132"/><stop offset=".24" stopColor="#dec393"/><stop offset=".42" stopColor="#fff0c8"/><stop offset=".66" stopColor="#be9661"/><stop offset="1" stopColor="#624529"/></linearGradient>
        <radialGradient id="pendant-glass" cx=".36" cy=".32" r=".75"><stop stopColor="#f3f5f5"/><stop offset=".64" stopColor="#bec6cb"/><stop offset="1" stopColor="#677484"/></radialGradient>
        <radialGradient id="pendant-halo"><stop stopColor="#ffca79" stopOpacity=".68"/><stop offset=".5" stopColor="#ffb659" stopOpacity=".21"/><stop offset="1" stopColor="#ffa542" stopOpacity="0"/></radialGradient>
        <radialGradient id="pendant-lit" cx=".45" cy=".55" r=".63"><stop stopColor="#fffef1"/><stop offset=".62" stopColor="#ffebbc"/><stop offset="1" stopColor="#d99848"/></radialGradient>
      </defs>
      <motion.g style={{ rotate: angle, transformOrigin: "24px -20px" }}>
        <path d="M24 -22v38" stroke="#353844" strokeWidth="1.4"/>
        <path d="M23.7 -20v36" stroke="#9b9ba2" strokeWidth=".35"/>
        <motion.g style={{ y: drop }}>
          <motion.ellipse cx="24" cy="29" rx="18" ry="14" fill="url(#pendant-halo)" style={{ opacity: glow }}/>
          <rect x="21.8" y="10" width="4.4" height="5" rx=".9" fill="url(#pendant-brass)"/>
          <path d="M3.5 26c1-1.6 40-1.6 41 0 0 3.9-41 4.3-41 0" fill="url(#pendant-brass)"/>
          <motion.g style={{ scale: bulb, transformOrigin: "24px 25px" }}>
            <circle cx="24" cy="26" r="4.8" fill="url(#pendant-glass)"/>
            <ellipse cx="22.5" cy="28.5" rx="1.3" ry=".55" fill="#fff" opacity=".65"/>
            <motion.circle cx="24" cy="26" r="4.8" fill="url(#pendant-lit)" style={{ opacity: glow }}/>
          </motion.g>
          <motion.path d={cord} fill="none" stroke="#795e41" strokeWidth=".65"/>
          <motion.path d={cord} fill="none" stroke="#dfc398" strokeWidth="1.05" strokeDasharray=".3 1.1" strokeLinecap="round"/>
          <path d="M3.5 26c.2-1.4 2.7-2.2 4.5-3.9C13 17.8 15.4 13 22 12.7h4c6.6.3 9 5.1 14 9.4 1.8 1.7 4.3 2.5 4.5 3.9-9.6 2-31.4 2-41 0Z" fill="url(#pendant-enamel)"/>
          <path d="M3.7 26q20.3 3.3 40.6 0" fill="none" stroke="url(#pendant-brass)" strokeWidth=".85"/>
          <motion.path d="M9 27q15 1.9 30 0" fill="none" stroke="#ffe5a6" strokeWidth=".65" style={{ opacity: glow }}/>
          <motion.path d="M30 42c-.9 0-1.1.8-1.1 1.8 0 1.6-1.1 3-1.1 4.5a2.2 2.2 0 0 0 4.4 0c0-1.5-1.1-2.9-1.1-4.5 0-1-.2-1.8-1.1-1.8Z" fill="url(#pendant-brass)" style={{ x: sideways, y: extension }}/>
        </motion.g>
      </motion.g>
    </svg>
    </motion.span>
  </button>;
}
