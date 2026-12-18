import type { TitleDetail as Title, TitleSummary } from "@/lib/api-types";
import { TitlePersonalPanel } from "@/components/me/TitlePersonalPanel";
import { ExhibitNav } from "@/components/site/ExhibitNav";
import { themeVars } from "@/lib/theme";
import { EvaCharacters } from "./EvaCharacters";
import { EvaEnvironment } from "./EvaEnvironment";
import { EvaFinale } from "./EvaFinale";
import { EvaHero } from "./EvaHero";
import { EvaVerdict } from "./EvaVerdict";
import styles from "./eva.module.scss";

type EvaSceneProps = {
  title: Title;
  exhibitIndex: number;
  exhibitTotal: number;
  nextTitle: TitleSummary;
};

export function EvaScene({
  title,
  exhibitIndex,
  exhibitTotal,
  nextTitle,
}: EvaSceneProps) {
  return (
    <main className={styles.page} style={themeVars(title.theme)}>
      <ExhibitNav
        index={exhibitIndex}
        total={exhibitTotal}
        next={nextTitle}
        title={title.title}
      />
      <EvaHero title={title} exhibitIndex={exhibitIndex} />
      <EvaVerdict title={title} />
      <TitlePersonalPanel title={title} />
      <EvaCharacters characters={title.characters} />
      <EvaEnvironment />
      <EvaFinale
        title={title}
        exhibitIndex={exhibitIndex}
        nextTitle={nextTitle}
      />
    </main>
  );
}
