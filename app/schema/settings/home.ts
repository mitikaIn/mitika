export enum Sort {
  Alphabetical = "alphabetical",
  ReverseAlphabetical = "reverseAlphabetical",
  RecentFirst = "recentFirst",
  RecentLast = "recentLast",
}

export enum Layout {
  Card = "card",
  Row = "row",
}

export interface Home {
  layout: Layout;
  sort: Sort;
}

export function newHome(): Home {
  return { layout: Layout.Card, sort: Sort.RecentFirst };
}
