export interface ContributionCalendarDay {
  date: string;
  count: number;
  level: number;
}

export interface ContributionsApiResponse {
  contributions: ContributionCalendarDay[];
}