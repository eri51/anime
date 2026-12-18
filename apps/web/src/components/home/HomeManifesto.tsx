import { Reveal } from "@/components/kit/Reveal";
import { SectionLabel } from "@/components/kit/SectionLabel";
import { HOME_MANIFESTO } from "@/content/home";
import styles from "./HomeView.module.scss";

export function HomeManifesto() {
  return (
    <section className={styles.manifesto} aria-labelledby="manifesto-title">
      <SectionLabel
        variant="home"
        number="02"
        label="Манифест"
        meta="как это устроено"
      />

      <div className={styles.manifestoGrid}>
        <Reveal>
          <h2 className={styles.manifestoTitle} id="manifesto-title">
            Это не каталог.
            <br />
            Это способ помнить, <span>что ты чувствовал.</span>
          </h2>
        </Reveal>

        <div className={styles.manifestoNotes}>
          {HOME_MANIFESTO.map((item, index) => (
            <Reveal
              key={item.number}
              delay={0.08 * index}
              className={styles.note}
            >
              <span className={styles.noteNum}>{item.number}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
