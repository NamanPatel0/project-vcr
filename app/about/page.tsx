"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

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
            I write code and design dumb shi at crisp 2am right before I have an
            exam at 8am in the morning because im just built like that or my
            brain is just too smooth to prepare for shi.
          </p>
          <p>
            I love architecture, neo-gothic, baroque, art deco, indo-sarascenic,
            brutalist, maybe even bauhaus a little, all sorts of architecture. I
            once read the whole wiki page of the Cologne Cathedral and then went
            down the spiral of how up until like the last 200 years, most of the
            tallest buildings in history were actually curches because of their
            spire.
          </p>
          <p>
            I also love studying internet design styles, frutiger metro, frutiger
            aero, dark aero, y2k, cybercore, metalheart, EVERYTHING they were
            all so kewl
          </p>
          <p>
            I have atleast 40 different tabs open at any given moment, god save
            my ram, I love saving pins and markers on the places I&apos;ve been
            to, I have a HUGE list of places and art galleries to visit in delhi
            and a decent list of resturants and street food stalls.
          </p>
          <p>
            I listen to tyler the creator, vansire, malcolm todd,
            again&amp;again, some childish gambino here and there while
            brushing for straight up an hour at times lololol.
          </p>
          <p>
            grew up playing battlefield bad company 2, burnout paradise, LOVE LOVE
            LOVE watch dogs 2, fh3 and assetto corsa.
          </p>
          <p>
            and um I&apos;ve followed all the fast &amp; furious movies very
            religiously along with transformers. saying I&apos;ve seen tokyo drift
            and cars 1 like a thousand times wont be too far fetched.
          </p>
        </motion.div>
      </section>
    </main>
  );
}