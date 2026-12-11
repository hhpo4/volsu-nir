/** Сколько колонок трёхколоночной сетки направлений занимает общий конкурс из `size` направлений. */
export function contestSpan(size: number) {
  return size <= 2 ? 2 : 3;
}

type DirectionLike = { group: string | null };

export type ShowcaseItem<T> =
  | { kind: "single"; direction: T; span: 1 }
  | { kind: "contest"; group: string; directions: T[]; span: number };

/**
 * Порядок карточек витрины без дыр в сетке из `columns` колонок.
 * Конкурс из двух направлений занимает две колонки и встаёт в ряд с одиночной карточкой;
 * число таких пар выбираем так, чтобы пустых ячеек осталось меньше всего.
 * Полные ряды идут первыми, неизбежно неполный ряд — последним.
 */
export function packShowcase<T extends DirectionLike>(directions: T[], columns: number) {
  const singles = directions.filter((direction) => !direction.group);
  const groups = [
    ...new Set(directions.map((direction) => direction.group).filter((g): g is string => Boolean(g))),
  ];
  const contests = groups.map((group) => {
    const members = directions.filter((direction) => direction.group === group);
    return {
      kind: "contest" as const,
      group,
      directions: members,
      span: Math.min(contestSpan(members.length), columns),
    };
  });
  const wide = contests.filter((contest) => contest.span === columns);
  const narrow = contests.filter((contest) => contest.span < columns);

  const scoreFor = (pairs: number) => {
    const rest = (singles.length - pairs) % columns;
    const leftoverNarrow = narrow.length - pairs;
    const holes = (rest ? columns - rest : 0) + leftoverNarrow * (columns - 2);
    const incompleteRows = (rest ? 1 : 0) + leftoverNarrow;
    return [holes, incompleteRows] as const;
  };
  let pairs = 0;
  for (let p = 1; p <= Math.min(narrow.length, singles.length); p += 1) {
    const [h, r] = scoreFor(p);
    const [bh, br] = scoreFor(pairs);
    if (h < bh || (h === bh && r < br)) pairs = p;
  }

  const unpaired = singles.length - pairs;
  const full = unpaired - (unpaired % columns);
  const single = (direction: T) => ({ kind: "single" as const, direction, span: 1 as const });

  const items: ShowcaseItem<T>[] = [
    ...singles.slice(0, full).map(single),
    ...narrow.slice(0, pairs).flatMap((contest, index) => [single(singles[unpaired + index]!), contest]),
    ...wide,
    ...singles.slice(full, unpaired).map(single),
    ...narrow.slice(pairs),
  ];
  return items;
}

/**
 * Сколько направлений показать до «Ещё N»: первые `rows` рядов той же раскладки `columns` колонок,
 * что и в развёрнутой витрине.
 */
export function collapseDirections<T extends DirectionLike>(
  directions: T[],
  columns: number,
  rows = 1,
) {
  const visible: T[] = [];
  let row = 1;
  let rowUsed = 0;
  let hidden = 0;
  let open = true;
  for (const item of packShowcase(directions, columns)) {
    const members = item.kind === "single" ? [item.direction] : item.directions;
    if (open) {
      if (rowUsed === 0 || rowUsed + item.span <= columns) {
        rowUsed += item.span;
      } else {
        row += 1;
        rowUsed = item.span;
      }
      if (visible.length === 0 || row <= rows) {
        visible.push(...members);
        continue;
      }
      open = false;
    }
    hidden += members.length;
  }
  return { visible, hidden };
}
