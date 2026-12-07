import { useEffect, useState } from "react";
import { IconArrowUpRight, IconMenu2, IconX } from "@tabler/icons-react";
import { navigateToSection } from "../scrolling";
import GooeyNav from "./GooeyNav";
import SpecularButton from "./SpecularButton";

import dew from "./sounds/dew";
import { playSound } from "./sounds/react-bits-sound";

function playNavClick(event) {
  if (event.target.closest("a[href], button:enabled")) {
    void playSound(dew, { pitch: -5.5, tone: 1, length: 1.05, space: -0.38, punch: 1, variation: 0.61, volume: 0.5 }).catch(() => {});
  }
}

function Brand() {
  return (
    <a href="#home" className="flex shrink-0 items-center gap-2" aria-label="Zodooo home">
      <img src="/favicon.svg" width="56" height="44" alt="" />
      <span className="nav-wordmark" aria-hidden="true"><span className="nav-wordmark-name" /><span>Build Fast · Wow More</span></span>
    </a>
  );
}

function Navbar({ isDark }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(() => window.innerWidth < 1120);
  const navItems = [
    { label: "Home", link: "#home" },
    { label: "Services", link: "#services" },
    { label: "Products", link: "#products" },
    { label: "Process", link: "#process" },
  ];
  const goToDemo = () => navigateToSection("#contact");

  useEffect(() => {
    const updateLayout = () => {
      const compact = window.innerWidth < 1120;
      setIsCompact(compact);
      if (!compact) setIsMobileMenuOpen(false);
    };

    window.addEventListener("resize", updateLayout);
    return () => window.removeEventListener("resize", updateLayout);
  }, []);

  return (
    <header className="zodooo-navbar fixed inset-x-0 mx-auto top-4 z-40 w-[calc(100%-2rem)] max-w-[1504px] sm:top-6 sm:w-[calc(100%-3rem)] lg:top-8 lg:w-[calc(100%-4rem)]">
      <div className="relative flex min-h-[64px] lg:min-h-[78px] items-center rounded-full border border-[#E5DFF0] bg-white px-5 shadow-[0_14px_36px_rgba(9,14,32,0.08)] backdrop-blur-[18px] backdrop-saturate-125 sm:px-8 dark:border-white/10 dark:bg-[#151515] dark:shadow-[0_14px_36px_rgba(0,0,0,0.24)]">
        <Brand />

        {!isCompact && (
          <>
            <div style={{ transform: 'translateX(-50%)' }} className="absolute left-1/2" aria-label="Main navigation" onClickCapture={playNavClick}>
              <GooeyNav
                items={navItems.map((item) => ({ label: item.label, href: item.link }))}
                initialActiveIndex={0}
                theme={isDark ? "dark" : "light"}
              color={isDark ? "#2D2042" : "#EEE7FF"}
                activeTextColor={isDark ? "#DBC7FF" : "#5426B8"}
                size="lg"
                frame={false}
                particleCount={2}
                spread={28}
                animationTime={480}
                timeVariance={40}
                gooeyness={0.28}
                wobble={0.2}
                hoverEffect={true}
              />
            </div>
            <div className="ml-auto flex items-center gap-3">

              <a href="#contact" className="text-base font-semibold text-[#514B59] transition-colors hover:text-[#19151F] dark:text-[#C4C0C8] dark:hover:text-[#F7F5F9]">
                Contact
              </a>
              <SpecularButton tint="#FF851B" textColor="#211409" className="navbar-demo specular-button--flat" onClick={goToDemo}>
                Free Consultation <IconArrowUpRight size={18} stroke={2} />
              </SpecularButton>
            </div>
          </>
        )}

        {isCompact && <div className="ml-auto flex items-center gap-3">

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((open) => !open)}
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMobileMenuOpen}
            className="inline-flex size-11 items-center justify-center rounded-full text-[#19151F] transition-colors hover:bg-[#EEE7FF] dark:text-[#F7F5F9] dark:hover:bg-[#262626]"
          >
            {isMobileMenuOpen ? <IconX size={21} /> : <IconMenu2 size={21} />}
          </button>
        </div>}
      </div>

      {isCompact && isMobileMenuOpen && (
        <div className="absolute inset-x-0 top-[calc(100%+0.75rem)] rounded-2xl border border-[#E5DFF0] bg-white backdrop-blur-[18px] p-5 shadow-xl dark:border-[#383838] dark:bg-[#151515]">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.link}
                onClick={event => { playNavClick(event); setIsMobileMenuOpen(false); }}
                className="rounded-lg px-3 py-3 text-lg font-medium text-[#514B59] transition-colors hover:bg-[#EEE7FF] hover:text-[#19151F] dark:text-[#C4C0C8] dark:hover:bg-[#262626] dark:hover:text-[#F7F5F9]"
              >
                {item.label}
              </a>
            ))}
            <SpecularButton tint="#FF851B" textColor="#211409" className="mt-3 w-full navbar-demo specular-button--flat" onClick={() => { setIsMobileMenuOpen(false); goToDemo(); }}>
              Free Consultation <IconArrowUpRight size={18} stroke={2} />
            </SpecularButton>
          </nav>
        </div>
      )}
    </header>
  );
}

export default Navbar;

