import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { IconArrowDownRight, IconArrowUpRight } from "@tabler/icons-react";
import Navbar from "./components/navbar.jsx";
import { BackgroundBeams } from "./components/ui/background-beams.jsx";

import SpecularButton from "./components/SpecularButton.jsx";
import GradientWaves from "./components/GradientWaves.jsx";
import WarpText from "./components/WarpText.jsx";
import ScrollExpand from "./components/ScrollExpand.jsx";

function App() {
  const [isDark, setIsDark] = useState(() => localStorage.getItem("theme") ? localStorage.getItem("theme") === "dark" : true);
  useEffect(() => { localStorage.setItem("theme", isDark ? "dark" : "light"); document.documentElement.classList.toggle("dark", isDark); }, [isDark]);

  return (
    <div id="home" className="relative z-20 overflow-x-clip bg-[#F5F6FF] font-sans text-[#090E20] transition-colors duration-300 dark:bg-[#070A16] dark:text-[#F8FAFC]">
      <BackgroundBeams className="opacity-[0.12] transition-opacity duration-300 dark:opacity-45" />
      <Navbar isDark={isDark} onToggleTheme={() => setIsDark((current) => !current)} />
      <ScrollExpand useWindowScroll focusReveal mediaZoom={1} scrollDistance={1.5} holdDistance={0.85} smoothing={0} overlayScrim={0}
        mediaContent={<GradientWaves className="z-0" style={{ position: "absolute", inset: 0, zIndex: 0 }} horizonColor="#c2410c" waveColor="#fb923c" crestColor="#ffedd5" speed={0.2} amplitude={3.2} relief={1} lightAngle={60} mouseInteraction swellOnClick waveScale={0.45} waveRatio={0.6} swell={40} turbulence={12} lightMode />}
        foreground={
          <section className="relative isolate grid min-h-[100svh] w-full items-center gap-10 overflow-hidden px-4 pb-12 pt-28 sm:gap-12 sm:px-6 sm:pb-16 sm:pt-32 lg:grid-cols-[1.4fr_0.85fr] lg:gap-16 lg:px-[max(2rem,calc((100vw-1376px)/2))] lg:pb-20 lg:pt-36">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="relative z-10 min-w-0">
            <p className="text-sm font-medium text-[#426BFF] dark:text-[#8EA2FF]">Software · Automation · Security</p>
            <h1 className="mt-3 text-[clamp(2.25rem,5.5vw,5.25rem)] font-semibold leading-[1.04] tracking-[-0.055em] text-[#090E20] dark:text-[#F8FAFC]">
              <span className="sr-only">Build better systems for growing businesses</span>
              <span aria-hidden="true" className="block">
                <WarpText
                  text={"Build better systems\nfor growing businesses"}
                  align="left"
                  color={isDark ? "#F8FAFC" : "#090E20"}
                  fontSize="1em"
                  fontWeight={600}
                  letterSpacing="-0.055em"
                  lineHeight={1.04}
                  style={{ height: "2.18em" }}
                  warpStrength={0.045}
                  pointerStrength={0.12}
                  idleDrift={0.08}
                  intro={false}
                />
              </span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-7 text-[#52607A] sm:text-lg sm:leading-8 dark:text-[#A8B1C7]">Zodooo designs dependable software, automation, and security work around the way your business actually operates.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <SpecularButton className="w-full sm:w-auto" onClick={() => document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" })}>Book a demo <IconArrowUpRight size={17} stroke={1.8} /></SpecularButton>
              <a href="#services" className="inline-flex h-12 w-full items-center justify-center gap-2 px-3 text-sm font-medium text-[#52607A] transition-colors duration-150 hover:text-[#090E20] sm:w-auto dark:text-[#A8B1C7] dark:hover:text-[#F8FAFC]">Explore services <IconArrowDownRight size={17} stroke={1.8} /></a>
            </div>
          </motion.div>

          <aside aria-labelledby="engagement-title" className="relative z-10 min-w-0 overflow-hidden rounded-3xl bg-[#FFFCF8] shadow-[0_24px_65px_-32px_rgba(111,60,26,0.38)] ring-1 ring-[#9A5427]/15 dark:bg-[#11182D] dark:ring-white/15">
            <div className="border-b border-[#9A5427]/15 px-5 pt-6 pb-5 sm:px-8 dark:border-white/10">
              <h2 id="engagement-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">From scope to release</h2>
            </div>
            <dl className="divide-y divide-[#9A5427]/15 px-5 sm:px-8 dark:divide-white/10">
              <div className="py-5">
                <dt className="font-semibold">Define the work</dt>
                <dd className="mt-1 text-sm leading-6 text-[#52607A] dark:text-[#A8B1C7]">Map your current workflow and agree on scope and priorities.</dd>
              </div>
              <div className="py-5">
                <dt className="font-semibold">Build into your workflow</dt>
                <dd className="mt-1 text-sm leading-6 text-[#52607A] dark:text-[#A8B1C7]">Develop the software, integrations, and automations your team needs.</dd>
              </div>
              <div className="py-5">
                <dt className="font-semibold">Test before release</dt>
                <dd className="mt-1 text-sm leading-6 text-[#52607A] dark:text-[#A8B1C7]">Check critical workflows and prioritize security fixes by risk.</dd>
              </div>
            </dl>
          </aside>
          </section>
        }
      />
    </div>
  );
}

export default App;
