import type { Metadata } from "next";

import BackButton from "@/components/about/BackButton";
import { aboutBio } from "@/lib/aboutBio";

import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "about",
};

export default function AboutPage() {
  return (
    <main className={styles.page}>
      <BackButton className={styles.back} />

      <section className={styles.content}>
        <div className={styles.eyebrow}>
          <h2>Hello</h2>
          <p>my name is</p>
        </div>

        <h1>Naman Patel</h1>

        <div className={styles.bio}>
          {aboutBio.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>
    </main>
  );
}
