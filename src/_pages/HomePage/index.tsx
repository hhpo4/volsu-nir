import Image from "next/image";
import Link from "next/link";
import { InstituteMark } from "@/entities/area";
import { areas } from "@/entities/area/index.server";
import { getAdmissionsData } from "@/entities/admissions/index.server";
import { pluralRu } from "@/shared/lib";
import { ANCHORS, EXTERNAL_LINKS, ROUTES, SECTION_IDS } from "@/shared/config";
import { ArrowRight } from "@/shared/ui/ArrowRight";
import { HeadingAccent } from "@/shared/ui/HeadingAccent";
import { SectionHeading, SectionLabel } from "@/shared/ui/SectionHeading";
import campusBackdrop from "@/shared/ui/CampusBackdrop/CampusBackdrop.module.css";
import { AdmissionsContacts } from "@/widgets/AdmissionsContacts";
import { AdmissionsCalculator } from "@/widgets/AdmissionsCalculator";
import { AdmissionsCalendar } from "@/widgets/AdmissionsCalendar";
import { CampusTour } from "@/widgets/CampusTour";
import styles from "./ui/HomePage.module.css";

export function HomePage() {
  const admissions = getAdmissionsData();
  const { minimums, minimumOverrides, achievements, achievementsCap } = admissions;
  const catalogue = `${ROUTES.navigator}?view=all`;

  return (
    <>
      <section className={`${styles.hero} ${campusBackdrop.frame}`} aria-labelledby="home-title">
        <div className={`container ${styles.heroLayout}`}>
          <div className={`${styles.heroIntro} ${campusBackdrop.mobilePhoto}`}>
            <SectionLabel>поступление в бакалавриат и специалитет</SectionLabel>
            <h1 id="home-title">
              Куда ты поступишь с&nbsp;твоими <HeadingAccent variant="marker">ЕГЭ</HeadingAccent>?
            </h1>
            <p className={styles.heroDescription}>
              Впиши баллы ЕГЭ и сразу увидишь направления бакалавриата и специалитета ВолГУ, куда можно поступить.
            </p>
          </div>
          <div className={styles.heroCalculator}>
            <AdmissionsCalculator rules={{ minimums, minimumOverrides, achievements, achievementsCap }} compactOnMobile />
          </div>
          <nav className={styles.heroLinks} aria-label="Другие способы поступления">
            <Link href={ROUTES.byDiploma}>
              <span className={styles.pathLong}>После колледжа или вуза</span>
              <span className={styles.pathShort}>После колледжа / вуза</span>
              <ArrowRight />
            </Link>
            <Link href={ROUTES.special}>
              <span>Особые категории</span>
              <ArrowRight />
            </Link>
          </nav>
        </div>
      </section>
      <section id={SECTION_IDS.areas} className={styles.section} aria-labelledby="areas-title">
        <div className="container">
          <SectionLabel>или начни с интересов</SectionLabel>
          <SectionHeading id="areas-title" className={styles.areasHeading}>
            Выбери <HeadingAccent variant="marker">область</HeadingAccent>
          </SectionHeading>
          <ul className={styles.areas}>
            {areas.map((area) => {
              const card = (
                <>
                  <div className={styles.photo}>
                    <Image
                      src={`/images/areas/${area.image}`}
                      alt=""
                      fill
                      sizes="(max-width: 760px) 50vw, (max-width: 1240px) 33vw, 380px"
                    />
                  </div>
                  <div className={styles.label}>
                    <div>
                      <div className={styles.labelHead}>
                        <h3>
                          {area.name
                            .replace("Естественно", "Естественно\u00ad")
                            .replace("Социогумани", "Социогумани\u00ad")
                            .replace("Инженеры-", "Инженеры-\u200b")}
                        </h3>
                        <ArrowRight />
                      </div>
                      <small>
                        {area.directionCount}{" "}
                        {pluralRu(area.directionCount, ["направление", "направления", "направлений"])}
                      </small>
                    </div>
                  </div>
                </>
              );

              return (
                <li key={area.slug}>
                  <Link className={styles.card} href={ROUTES.area(area.slug)}>
                    {card}
                  </Link>
                  {/* Вне ссылки карточки: метки институтов — свои ссылки, вложенные ссылки недопустимы. */}
                  <div className={styles.marks}>
                    {area.institutes.map((id) => (
                      <InstituteMark key={id} id={id} interactive />
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
          <Link className={styles.catalogueLink} href={`${catalogue}${ANCHORS.results}`}>
            Все направления <ArrowRight />
          </Link>
          <a className={styles.college} href={EXTERNAL_LINKS.spoCollege}>
            <div>
              <b>Поступаешь после 9 класса?</b>
              <br />
              <span>Университетский колледж ВолГУ принимает по аттестату.</span>
            </div>
            <span className={styles.collegeLink}>В колледж →</span>
          </a>
        </div>
      </section>
      <AdmissionsCalendar data={admissions} />
      <CampusTour />
      <AdmissionsContacts scope="university" spacedRows />
    </>
  );
}
