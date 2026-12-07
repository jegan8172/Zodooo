"use client";
import { cn } from "../../lib/utils";
import { motion } from "motion/react";
import React from "react";

export const Meteors = ({
  number,
  className,
}: {
  number?: number;
  className?: string;
}) => {
  const meteors = new Array(number || 20).fill(true);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {meteors.map((el, idx) => {
        const meteorCount = number || 20;
        // Calculate position to evenly distribute meteors across container width
        const position = idx * (108 / meteorCount) - 8;

        return (
          <span
            key={"meteor" + idx}
            className={cn(
              "animate-meteor-effect",
              className,
            )}
            style={{
              top: "-40px", // Start above the container
              left: position + "%",
              animationDelay: -(idx * 1.73) + "s",
              animationDuration: 4 + (idx % 4) + "s",
            }}
          ></span>
        );
      })}
    </motion.div>
  );
};

