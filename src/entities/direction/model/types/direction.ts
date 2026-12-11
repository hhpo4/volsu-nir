type Photo = { src: string; alt: string };

export type DirectionProfession = {
  id: string;
  title: string;
  photo: string;
  description: string;
  work: string;
  skills: string;
  valued: string;
};

/** Содержимое детальной страницы; пока заполнено только у пилотного направления. */
export type DirectionPageContent = {
  titleLead: string;
  titleAccent: string;
  description: string;
  photo: Photo;
  paidPlaces: number;
  tuitionPerYear: number;
  passHistory: { year: number; score: number }[];
  features: { title: string; text: string }[];
  featurePhoto: Photo;
  professions: DirectionProfession[];
  wins: { title: string; text: string; photo: Photo }[];
};

export type Direction = {
  slug: string;
  name: string;
  profile: string;
  degree: string;
  studyForm: string;
  duration: string;
  source: {
    url: string;
    checkedAt: string;
  };
  page?: DirectionPageContent;
};
