const ruPlural = new Intl.PluralRules("ru");

export function pluralRu(
  count: number,
  forms: readonly [one: string, few: string, many: string],
): string {
  const category = ruPlural.select(Math.abs(count));
  if (category === "one") return forms[0];
  if (category === "few") return forms[1];
  return forms[2];
}
