export type ReportType = 'ETP' | 'SMR';

export const REPORT_TYPE_LABELS: Record<ReportType, string> = {
  ETP: 'Effluent Treatment Plant',
  SMR: 'Self-Monitoring Report',
};

export interface ReportFileSummary {
  fileId: number;
  fileName: string;
  fileType: 'pdf';
  fileSize: number;
}

export interface ReportDto {
  id: number;
  slug: string;
  reportType: ReportType;
  year: number;
  title: string;
  description?: string;
  publishedDate: string;
  file: ReportFileSummary;
}
