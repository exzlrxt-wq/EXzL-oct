"use client";

import { motion } from "framer-motion";
import styles from "./Testimonials.module.css";
import { LAYERS } from "@/content/site";

export default function Testimonials() {
  return (
    <section className={styles.section} id="layers">
      <motion.div
        className={styles.header}
        initial={{ y: 40, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <span className="section-label">{LAYERS.label}</span>
      </motion.div>

      <div className={styles.grid}>
        {LAYERS.items.map((item, i) => (
          <motion.article
            key={item.code}
            className={styles.card}
            initial={{ y: 48, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.8, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className={styles.mark}>{item.code}</span>
            <p className={styles.quote}>{item.body}</p>
            <footer className={styles.who}>
              <span className={styles.name}>{item.title}</span>
              <span className={styles.role}>{item.role}</span>
            </footer>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
