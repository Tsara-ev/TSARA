"use client";
import { useState } from "react";
import { motion } from "motion/react";

// Une gerbe de cœurs qui jaillit du panier quand le t-shirt y arrive :
// ils s'envolent en éventail, flottent un instant, puis s'éteignent.
export function Coeurs({ origine }: { origine: DOMRect }) {
  const x0 = origine.left + origine.width / 2;
  const y0 = origine.top + origine.height / 2;
  const [coeurs] = useState(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        // Le panier est en haut à droite : l'éventail part vers le bas et la gauche.
        const a = Math.PI * (0.45 + (i / 17) * 0.75) + (Math.random() - 0.5) * 0.25;
        const d = 70 + Math.random() * 150;
        return {
          dx: Math.cos(a) * d,
          dy: Math.sin(a) * d * 0.9,
          taille: 12 + Math.random() * 16,
          tour: (Math.random() - 0.5) * 70,
          delai: Math.random() * 0.18,
          blanc: i % 4 === 0,
        };
      }),
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-[70]" aria-hidden>
      {coeurs.map((c, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 24 24"
          className={c.blanc ? "absolute text-papier" : "absolute text-rouge"}
          style={{ left: x0 - c.taille / 2, top: y0 - c.taille / 2, width: c.taille, height: c.taille }}
          initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
          animate={{
            x: [0, c.dx, c.dx * 1.1],
            y: [0, c.dy, c.dy - 40],
            scale: [0, 1.2, 0.9],
            rotate: [0, c.tour, c.tour * 1.4],
            opacity: [1, 1, 0],
          }}
          transition={{ duration: 1.5, delay: c.delai, times: [0, 0.35, 1], ease: [0.2, 0.8, 0.3, 1] }}
          fill="currentColor"
        >
          <path d="M12 21s-7.5-4.6-9.5-9.3C1 8 3.4 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 6 3.5 4.5 7.2C19.5 16.4 12 21 12 21z" />
        </motion.svg>
      ))}
    </div>
  );
}
