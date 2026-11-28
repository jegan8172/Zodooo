import { useId, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";

const services = [
  { title: "Custom software", description: "Build web applications, mobile products, and internal tools around the work your team actually does.", outcomes: ["Web and mobile applications", "ERP and CRM integrations", "Internal tools and portals"] },
  { title: "Business automation", description: "Connect your existing tools so approvals, records, and routine updates can move without manual handoffs.", outcomes: ["Approval routing", "Data synchronization", "Operational reporting"] },
  { title: "Application security", description: "Assess web and mobile applications, prioritize findings, and give your team a clear plan for remediation.", outcomes: ["Security consultancy", "Web and mobile VAPT", "Risk-ranked remediation"] },
];

const stages = [
  ["Map the workflow", "Identify where work slows down, who uses the system, and what a successful change looks like."],
  ["Agree on the scope", "Set priorities, delivery milestones, and acceptance criteria before implementation."],
  ["Build, validate, and hand over", "Test critical workflows, review security findings, and prepare your team to operate the release."],
];

export function StickyScroll() {
  const track = useRef(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start center", "end center"] });

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    setActive(Math.min(services.length - 1, Math.floor(progress * services.length)));
  });

  return (
    <section id="services" className="scroll-mt-28 border-y border-[#9A5427]/15 py-16 sm:py-24 dark:border-white/10">
      <h2 className="max-w-xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Software, automation, and security</h2>
      <div ref={track} className="mt-8 grid gap-8 lg:grid-cols-[1fr_0.85fr] lg:gap-20">
        <div className="divide-y divide-[#9A5427]/15 dark:divide-white/10">
          {services.map(({ title, description, outcomes }) => (
            <article key={title} className="py-7 lg:min-h-56 lg:py-10">
              <h3 className="text-2xl font-semibold tracking-tight">{title}</h3>
              <p className="mt-3 max-w-lg leading-7 text-[#52607A] dark:text-[#A8B1C7]">{description}</p>
              <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">
                {outcomes.map(outcome => <li key={outcome}>{outcome}</li>)}
              </ul>
            </article>
          ))}
        </div>
        <div aria-hidden="true" className="sticky top-36 hidden self-start rounded-3xl bg-[#FFFCF8] p-9 ring-1 ring-[#9A5427]/15 motion-safe:lg:block dark:bg-[#11182D] dark:ring-white/10">
          <motion.div key={active} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            <p className="text-sm font-semibold text-[#9A4214] dark:text-[#FFAB70]">Typical deliverables</p>
            <p className="mt-3 text-3xl font-semibold tracking-tight">{services[active].title}</p>
            <ul className="mt-6 divide-y divide-[#9A5427]/15 border-y border-[#9A5427]/15 dark:divide-white/10 dark:border-white/10">
              {services[active].outcomes.map(outcome => <li key={outcome} className="py-3">{outcome}</li>)}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export function TracingBeam() {
  const track = useRef(null);
  const id = useId();
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: track, offset: ["start 75%", "end 55%"] });

  return (
    <section id="approach" className="grid scroll-mt-28 gap-10 py-16 sm:py-24 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
      <div>
        <p className="mb-3 text-sm font-semibold text-[#9A4214] dark:text-[#FFAB70]">How we work</p>
        <h2 className="max-w-lg text-balance text-4xl font-semibold tracking-tight sm:text-5xl">From a business need to a dependable release</h2>
      </div>
      <ol ref={track} className="relative grid gap-8 pl-7">
        <svg aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 h-full w-3" viewBox="0 0 12 100" preserveAspectRatio="none">
          <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop stopColor="#FB923C" /><stop offset="1" stopColor="#C2410C" /></linearGradient></defs>
          <path d="M6 0 V100" stroke="currentColor" opacity=".14" />
          <motion.path d="M6 0 V100" stroke={`url(#${id})`} style={{ pathLength: reduceMotion ? 1 : scrollYProgress }} />
        </svg>
        {stages.map(([title, description]) => (
          <li key={title}>
            <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
            <p className="mt-2 max-w-lg leading-7 text-[#52607A] dark:text-[#A8B1C7]">{description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
