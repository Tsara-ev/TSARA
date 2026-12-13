"use client";
import { motion, useReducedMotion } from "motion/react";

// La phrase de fin se pose en deux temps, puis « le même geste » se tamponne.
export function MemeGeste() {
  const reduit = useReducedMotion();
  const vu = { once: true, amount: 0.6 };
  const entree = (d: number) =>
    reduit ? {} : { initial: { opacity: 0, y: 14 }, whileInView: { opacity: 1, y: 0 }, viewport: vu, transition: { duration: 0.45, delay: d, ease: [0.23, 1, 0.32, 1] as const } };
  return (
    <p className="mt-16 max-w-[30ch] font-affiche text-[clamp(1.8rem,3.6vw,3rem)] uppercase leading-[1.2]">
      <motion.span className="block" {...entree(0)}>Ici, tu portes un t-shirt.</motion.span>
      <motion.span className="block" {...entree(0.25)}>Là-bas, des enfants reçoivent un repas.</motion.span>
      <motion.span
        className="mt-3 inline-block -rotate-2 rounded-md bg-nuit px-3 py-1 text-papier"
        {...(reduit
          ? {}
          : { initial: { opacity: 0, scale: 1.6, rotate: -8 }, whileInView: { opacity: 1, scale: 1, rotate: -2 }, viewport: vu, transition: { type: "spring", stiffness: 420, damping: 18, delay: 0.6 } })}
      >
        C&apos;est le même geste.
      </motion.span>
    </p>
  );
}
