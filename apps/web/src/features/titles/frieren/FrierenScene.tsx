import type { TitleDetail as Title, TitleSummary } from "@/lib/api-types";
import { TitlePersonalPanel } from "@/components/me/TitlePersonalPanel";
import { ExhibitNav } from "@/components/site/ExhibitNav";
import { themeVars } from "@/lib/theme";
import { FrierenCharacters } from "./FrierenCharacters";
import { FrierenFinale } from "./FrierenFinale";
import { FrierenHero } from "./FrierenHero";
import { FrierenTime } from "./FrierenTime";
import { FrierenVerdict } from "./FrierenVerdict";
import styles from "./frieren.module.scss";

type FrierenSceneProps = {
  title: Title;
  exhibitIndex: number;
  exhibitTotal: number;
  nextTitle: TitleSummary;
};

export function FrierenScene({
  title,
  exhibitIndex,
  exhibitTotal,
  nextTitle,
}: FrierenSceneProps) {
  return (
    <main className={styles.page} style={themeVars(title.theme)}>
      <ExhibitNav
        index={exhibitIndex}
        total={exhibitTotal}
        next={nextTitle}
        title={title.title}
      />
      <FrierenHero title={title} exhibitIndex={exhibitIndex} />
      <FrierenVerdict title={title} />
      <TitlePersonalPanel title={title} />
      <FrierenCharacters characters={title.characters} />
      <FrierenTime />
      <FrierenFinale
        title={title}
        exhibitIndex={exhibitIndex}
        nextTitle={nextTitle}
      />
    </main>
  );
}
