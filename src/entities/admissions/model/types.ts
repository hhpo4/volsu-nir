export const subjectNames = {
  rus: "Русский язык",
  math: "Математика",
  phys: "Физика",
  inf: "Информатика",
  chem: "Химия",
  bio: "Биология",
  soc: "Обществознание",
  hist: "История",
  lit: "Литература",
  geo: "География",
  lang: "Иностранный язык",
} as const;

export type Subject = keyof typeof subjectNames;

export const shortSubjectNames: Partial<Record<Subject, string>> = {
  rus: "Русский",
  lang: "Иностранный",
};
export type Scores = Partial<Record<Subject, number>>;
export type AchievementValue = boolean | string | Record<string, number>;
// Способ поступления, общий для всего сайта: по ЕГЭ или по внутренним экзаменам ВолГУ
// (после колледжа, после вуза и особые категории сдают одни и те же экзамены).
export type AdmissionTrack = "ege" | "internal";
export type AdmissionState = {
  scores: Scores;
  ach: Record<string, AchievementValue>;
  track?: AdmissionTrack;
};
export type Achievement = {
  id: string;
  short: string;
  name: string;
  pts?: number;
  each?: boolean;
  options?: [string, number][];
};
export type AdmissionRules = {
  minimums: Record<Subject, number>;
  minimumOverrides: Record<string, Scores>;
  achievements: Achievement[];
  achievementsCap: number;
};
export type AdmissionDirection = {
  slug: string;
  name: string;
  area: string;
  req: Subject[];
  choice: Subject[];
  inst: string | null;
  group: string | null;
  score: number | null;
  budget: number | null;
  avg?: number;
  href?: string;
  /** Профессии выпускников с лендинга направления на volsu.ru. */
  professions?: string[];
};
export type CalendarDate = {
  date: string;
  description: string;
  label?: string;
  internalExamDeadline?: boolean;
  sharedWithPriority?: boolean;
  egeDeadline?: boolean;
};

export type DataSource = {
  label: string;
  url: string;
};

export type AdmissionsData = AdmissionRules & {
  directions: AdmissionDirection[];
  areas: { name: string; href?: string }[];
  calendar: CalendarDate[];
  internalExamDates: CalendarDate[];
  additionalCalendar: { cohort: string; title: string; dates: string[][] }[];
  groups: Record<string, { avg: number | null; budget: number }>;
  sourcesCheckedAt: string;
  officialSources: DataSource[];
};
