"use client";
import { motion, useReducedMotion } from "motion/react";

// L'affiche se colle : un seul mouvement d'entrée, visible par défaut si mouvement réduit.
export function EntreeAffiche({ children }: { children: React.ReactNode }) {
  const reduit = useReducedMotion();
  return (
    <motion.div
      className="absolute inset-0"
      initial={reduit ? false : { scale: 1.08, rotate: -2, opacity: 0, filter: "blur(6px)" }}
      animate={{ scale: 1, rotate: 0, opacity: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1], delay: 0.1 }}
    >
      {children}
    </motion.div>
  );
}
