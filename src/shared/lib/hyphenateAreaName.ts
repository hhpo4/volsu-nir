/** Мягкие переносы в длинных составных названиях сфер, чтобы заголовки не рвали узкую колонку. */
export function hyphenateAreaName(name: string): string {
  return name
    .replace("Естественно", "Естественно\u00ad")
    .replace("Социогумани", "Социогумани\u00ad");
}
