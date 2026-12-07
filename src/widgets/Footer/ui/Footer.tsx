import Image from "next/image";
import Link from "next/link";
import { admissionsCalendarUrl, admissionsChannels, getAdmissionContacts } from "@/entities/admissions";
import { ANCHORS, EXTERNAL_LINKS, ROUTES } from "@/shared/config";
import styles from "./Footer.module.css";

export function Footer() {
  const { phone, email } = admissionsChannels;
  const { communityUrl } = getAdmissionContacts("university");

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.columns}`}>
        <div className={styles.identity}>
          <Image
            src="/volsu-logo.svg"
            alt="Волгоградский государственный университет"
            width={2180}
            height={610}
            className={styles.logo}
          />
          <p className={styles.description}>Поступление в бакалавриат и специалитет</p>
        </div>
        <div className={styles.admissions}>
          <h2 className={styles.label}>Поступление</h2>
          <Link href={ROUTES.catalog}>Все направления ВолГУ</Link>
          <Link href={ROUTES.navigator}>ЕГЭ-калькулятор</Link>
          <Link href={ROUTES.byDiploma}>После колледжа или вуза</Link>
          <Link href={ROUTES.special}>Особые категории</Link>
          <a href={admissionsCalendarUrl}>Календарь абитуриента · PDF</a>
          <Link href={`${ROUTES.home}${ANCHORS.contacts}`}>Приёмная комиссия</Link>
        </div>
        <div className={styles.contacts}>
          <h2 className={styles.label}>Контакты</h2>
          <a href={phone.href}>{phone.value}</a>
          <a href={email.href}>{email.value}</a>
          <span className={styles.address}>пр-т Университетский, 100</span>
        </div>
        <div className={styles.volsu}>
          <h2 className={styles.label}>ВолГУ</h2>
          <a href={EXTERNAL_LINKS.volsuSite}>volsu.ru</a>
          <a href={communityUrl}>ВКонтакте</a>
        </div>
      </div>
      <div className={`container ${styles.copyright}`}>
        © 2000–2026 Волгоградский государственный университет · 400062, г. Волгоград, пр-т Университетский, 100
      </div>
    </footer>
  );
}
