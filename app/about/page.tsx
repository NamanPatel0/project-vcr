"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

const QUIRKS = [
  "currently: tinkering & shipping",
  "fuel: caffeine + late nights",
  "vibe: curious about everything",
];

const fadeInUp = {
  hidden: { opacity: 1, y: 0 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0 },
  },
};

export default function AboutPage() {
  const router = useRouter();
  const [quirkIndex, setQuirkIndex] = useState(0);

  const cycleQuirk = () => {
    setQuirkIndex((prev) => (prev + 1) % QUIRKS.length);
  };

  return (
    <main className={styles.page}>
      <motion.button
        type="button"
        className={styles.back}
        data-cursor="hidden"
        onClick={() => router.push("/")}
        initial={{ opacity: 0, y: -72 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.42,
          delay: 0.08,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        Back
      </motion.button>

      <section className={styles.content}>
        <div className={styles.eyebrow}>
          <h2>Hello</h2>
          <p>my name is</p>
        </div>

        <motion.h1
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
        >
          Naman Patel
        </motion.h1>

        <motion.div
          className={styles.bio}
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
        >
          <p>
            i’m naman i write code and design dumb shit at 2am when my eyes are
            burning like sandpaper and my brain is <strong>half-fermented</strong>{" "}
            , making awful choices and weirdly sharp layouts.
          </p>
          <p>
            i love architecture and new-futurism and breaking design conventions
            because neat little boxes ts pmo so bad i want to chew drywall, so i
            bend things out of shape and make them <strong>schismatic</strong>{" "}
            just to see what snaps.
          </p>
          <p>
            i have at least 40 tabs open at any given moment btw, and hundreds
            of pins all over delhi on google maps—food spots, random alleys,
            places i saved myself—and i’ll probably throw a screenshot up here
            like an unhinged crime board so nobody thinks i’m making up my own
            city.
          </p>
          <p>
            i listen to tyler the creator, malcolm todd and again&amp;again
            until my ears ring like i stood next to a jet engine, starving while i
            code because eating gets in the way of whatever unhinged plot i’m
            cooking, plus i brush my teeth for 30 minutes minimum which is
            genuinely <strong>unhinged</strong> behavior for someone running on
            zero sleep.
          </p>
          <p>
            growing up i played battlefield bad company 2, and i really like
            watch dogs 2, battlefield hardline, teardown, the crew 2, assetto
            corsa and forza horizon—fh3 is my absolute fav but i spent the most
            hours in fh5 during lockdown.
          </p>
          <p>
            i grew up on transformers and shi, transporter, the whole fast and
            furious series, baby driver and pretty much every car movie out
            there—i’ve watched cars and tokyo drift at least 300 times each.
          </p>
        </motion.div>

        <motion.button
          type="button"
          className={styles.quirkPill}
          data-cursor="hidden"
          onClick={cycleQuirk}
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          whileTap={{ scale: 0.96, rotate: -1 }}
        >
          <span className={styles.quirkDot} />
          <span>{QUIRKS[quirkIndex]}</span>
        </motion.button>
      </section>
    </main>
  );
}