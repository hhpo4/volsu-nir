import type { AdmissionDirection, Subject } from "./types";

export const internalExamNames: Record<Subject, string> = {
  rus: "Русский язык",
  math: "Основы математики",
  phys: "Основы физики",
  inf: "Основы информатики",
  chem: "Основы химии",
  bio: "Основы биологии",
  soc: "Основы обществознания",
  hist: "Основы истории",
  lit: "Основы литературы",
  geo: "Основы географии",
  lang: "Основы иностранного языка",
};

type ExamSet = Pick<AdmissionDirection, "req" | "choice">;

// Приложения № 4 и № 6 за 2026 год совпадают по предметам и минимумам
// для одного конкурса. В каталоге сохранён основной конкурс каждой программы.
const physicsRequired: ExamSet = {
  req: ["rus", "phys"],
  choice: ["math", "inf", "chem"],
};

// Приложение № 6, страницы 52 и 54. Отдельные конкурсы при приёме по договору.
export const contractExamSets: Partial<Record<string, ExamSet>> = {
  radiofizika: physicsRequired,
  radiotehnika: physicsRequired,
  "infokommunikacionnye-tehnologii-i-sistemy-svyazi": {
    req: ["rus", "math"],
    choice: ["phys", "inf"],
  },
  "fotonika-i-optoinformatika": physicsRequired,
};
