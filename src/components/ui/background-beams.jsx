import { motion } from "motion/react";

// Sparse brand-colored paths keep the page lively without becoming a grid.
const paths = Array.from({ length: 24 }, (_, index) => {
  const x = index * 7;
  const y = index * 8;
  return `M${-380 + x} ${-189 - y}C${-380 + x} ${-189 - y} ${-312 + x} ${216 - y} ${152 + x} ${343 - y}C${616 + x} ${470 - y} ${684 + x} ${875 - y} ${684 + x} ${875 - y}`;
});

export function BackgroundBeams({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 flex h-full w-full items-center justify-center overflow-hidden ${className}`}
    >
      <svg
        className="absolute z-0 h-full w-full"
        width="100%"
        height="100%"
        viewBox="0 0 696 316"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        

        {paths.map((path, index) => (
          <motion.path
            key={`beam-${index}`}
            d={path}
            stroke={`url(#beam-gradient-${index})`}
            strokeOpacity="0.4"
            strokeWidth="0.5"
          />
        ))}

        <defs>
          {paths.map((_, index) => (
            <motion.linearGradient
              id={`beam-gradient-${index}`}
              key={`gradient-${index}`}
              initial={{ x1: "0%", x2: "0%", y1: "0%", y2: "0%" }}
              animate={{
                x1: ["0%", "100%"],
                x2: ["0%", "95%"],
                y1: ["0%", "100%"],
                y2: ["0%", `${93 + ((index * 7) % 8)}%`],
              }}
              transition={{
                duration: 10 + ((index * 13) % 10),
                ease: "easeInOut",
                repeat: Infinity,
                delay: (index * 0.7) % 10,
              }}
            >
              <stop stopColor="#426BFF" stopOpacity="0" />
              <stop stopColor="#426BFF" />
              <stop offset="45%" stopColor="#7C3AED" />
              <stop offset="72%" stopColor="#FF7A1A" />
              <stop offset="100%" stopColor="#FF7A1A" stopOpacity="0" />
            </motion.linearGradient>
          ))}

        
        </defs>
      </svg>
    </div>
  );
}
