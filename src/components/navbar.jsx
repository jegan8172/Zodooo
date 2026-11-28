import { useEffect, useState } from "react";
import { IconArrowUpRight, IconMenu2, IconMoon, IconSun, IconX } from "@tabler/icons-react";
import GooeyNav from "./GooeyNav";
import SpecularButton from "./SpecularButton";

function ThemeToggle({ isDark, onToggleTheme }) {
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={onToggleTheme}
      aria-label={label}
      title={label}
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-[#D9DFFF] bg-white text-[#25345C] transition-colors duration-200 hover:border-[#AEBEFF] hover:bg-[#F2F4FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#426BFF] dark:border-[#283558] dark:bg-[#11182D] dark:text-[#F8FAFC] dark:hover:bg-[#1A2442] dark:focus-visible:outline-white"
    >
      {isDark ? <IconSun size={18} stroke={1.8} /> : <IconMoon size={18} stroke={1.8} />}
    </button>
  );
}

function Brand() {
  return (
    <a href="#home" className="flex shrink-0 items-center gap-2" aria-label="Zodooo home">
      <span className="grid size-11 place-items-center rounded-lg bg-[#426BFF] text-lg font-black tracking-[-0.12em] text-white dark:bg-[#5B7CFF]">
        Z
      </span>
      <span className="text-lg font-semibold tracking-tight text-[#090E20] dark:text-[#F8FAFC]">
        Zodooo
      </span>
    </a>
  );
}

function Navbar({ isDark, onToggleTheme }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(() => window.innerWidth < 1120);
  const navItems = [
    { label: "Home", link: "#home" },
    { label: "Services", link: "#services" },
    { label: "Approach", link: "#approach" },
    { label: "Security", link: "#security" },
  ];
  const goToDemo = () => document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" });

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
    <header className="fixed inset-x-0 mx-auto top-4 z-40 w-[calc(100%-2rem)] max-w-[1504px] sm:top-6 sm:w-[calc(100%-3rem)] lg:top-8 lg:w-[calc(100%-4rem)]">
      <div className="relative flex min-h-[80px] lg:min-h-[92px] items-center rounded-[1.75rem] border border-[#426BFF]/[0.14] bg-[#EEF1FF]/[0.84] px-5 shadow-[0_14px_36px_rgba(9,14,32,0.08)] backdrop-blur-[18px] backdrop-saturate-125 sm:px-8 dark:border-white/10 dark:bg-[#10172B]/[0.88] dark:shadow-[0_14px_36px_rgba(0,0,0,0.24)]">
        <Brand />

        {!isCompact && (
          <>
            <div style={{ transform: 'translateX(-50%)' }} className="absolute left-1/2" aria-label="Main navigation">
              <GooeyNav
                items={navItems.map((item) => ({ label: item.label, href: item.link }))}
                initialActiveIndex={0}
                theme={isDark ? "dark" : "light"}
              color="#426BFF"
                activeTextColor="#FFFFFF"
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
              <ThemeToggle isDark={isDark} onToggleTheme={onToggleTheme} />
              <a href="#contact" className="text-base font-semibold text-[#52607A] transition-colors hover:text-[#090E20] dark:text-[#A8B1C7] dark:hover:text-[#F8FAFC]">
                Contact
              </a>
              <SpecularButton className="navbar-demo specular-button--flat" onClick={goToDemo}>
                Book a demo <IconArrowUpRight size={18} stroke={2} />
              </SpecularButton>
            </div>
          </>
        )}

        {isCompact && <div className="ml-auto flex items-center gap-3">
          <ThemeToggle isDark={isDark} onToggleTheme={onToggleTheme} />
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((open) => !open)}
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMobileMenuOpen}
            className="inline-flex size-11 items-center justify-center rounded-full text-[#090E20] transition-colors hover:bg-[#E8EDFF] dark:text-[#F8FAFC] dark:hover:bg-[#1A2442]"
          >
            {isMobileMenuOpen ? <IconX size={21} /> : <IconMenu2 size={21} />}
          </button>
        </div>}
      </div>

      {isCompact && isMobileMenuOpen && (
        <div className="absolute inset-x-0 top-[calc(100%+0.75rem)] rounded-2xl border border-[#426BFF]/[0.14] bg-[#EEF1FF]/[0.84] backdrop-blur-[18px] p-5 shadow-xl dark:border-[#283558] dark:bg-[#10172B]/[0.88]">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.link}
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-lg px-3 py-3 text-lg font-medium text-[#52607A] transition-colors hover:bg-[#E8EDFF] hover:text-[#090E20] dark:text-[#A8B1C7] dark:hover:bg-[#1A2442] dark:hover:text-[#F8FAFC]"
              >
                {item.label}
              </a>
            ))}
            <SpecularButton className="mt-3 w-full navbar-demo specular-button--flat" onClick={() => { setIsMobileMenuOpen(false); goToDemo(); }}>
              Book a demo <IconArrowUpRight size={18} stroke={2} />
            </SpecularButton>
          </nav>
        </div>
      )}
    </header>
  );
}

export default Navbar;
