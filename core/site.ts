export interface GradeSite {
  readonly gradeSelector: string;
  readonly loadScaleLabels: (span: HTMLElement) => Promise<string[] | null>;
}
