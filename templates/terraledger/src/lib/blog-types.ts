/** Table-of-contents entry rendered alongside long-form blog articles. */
export interface TocItem {
  id: string;
  label: string;
}

/** One heading-and-paragraphs block inside a blog article. */
export interface ArticleSection {
  id: string;
  heading: string;
  paragraphs: string[];
}

/** Full long-form body for a single blog slug — the TOC plus its sections. */
export interface ArticleContent {
  toc: TocItem[];
  sections: ArticleSection[];
}
