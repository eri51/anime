"use client";

import { Reveal } from "@/components/kit/Reveal";
import { SectionLabel } from "@/components/kit/SectionLabel";
import { useAtField } from "./useAtField";
import styles from "./eva.module.scss";

export function EvaEnvironment() {
  const { panelRef, handlePointerMove, handlePointerLeave } = useAtField();

  return (
    <section
      className={styles.environment}
      aria-labelledby="environment-title"
    >
      <div className={styles.envCopy}>
        <Reveal>
          <SectionLabel number="03" label="Среда" meta="Токио-3" />
          <h2 className={styles.envTitle} id="environment-title">
            Город, который ждёт <span>удара</span>
          </h2>
          <p className={styles.envLead}>
            Токио-3 — не декорация. Это город-ловушка: дома уходят под землю,
            улицы становятся стенками, а над всем этим — штаб NERV и красное
            небо. Евангелион постоянно напоминает, что мир вокруг героев такой
            же хрупкий, как и они сами.
          </p>
          <ul className={styles.envList}>
            <li>
              <span>Токио-3</span>
              <span>город-крепость</span>
            </li>
            <li>
              <span>NERV</span>
              <span>штаб под землёй</span>
            </li>
            <li>
              <span>LCL</span>
              <span>жидкая граница</span>
            </li>
            <li>
              <span>AT-поле</span>
              <span>то, что держит форму</span>
            </li>
          </ul>
        </Reveal>
      </div>

      <Reveal className={styles.atWrap} delay={0.08}>
        <div
          className={styles.atPanel}
          ref={panelRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <div className={styles.atAmbient} aria-hidden="true" />
          <div className={styles.atBase} aria-hidden="true" />
          <div className={styles.atGlow} aria-hidden="true" />
          <div className={styles.atCopy}>
            <div className={styles.atTop}>
              <span>AT FIELD / АКТИВНО</span>
              <span>P-01</span>
            </div>
            <div>
              <p className={styles.atWord}>АТ-ПОЛЕ</p>
              <p className={styles.atHint}>
                Граница между тобой и другим. Проведи курсором — поле отзывается.
              </p>
            </div>
            <div className={styles.atBottom}>
              <span>ГРАНИЦА / 100%</span>
              <span>СИНХРОНИЗАЦИЯ / 94.0</span>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
