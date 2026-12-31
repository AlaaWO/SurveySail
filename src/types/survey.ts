export type QuestionType = 'MC' | 'DDL' | 'RADIO' | 'TEXT' | 'ATTACHMENT';

export type TextSubtype = 'single' | 'multiline';

export interface FileAttachmentPreview {
  name: string;
  sizeMb: number;
  type?: string;
  dataUrl?: string; // Image base64 dataUrl or rendered PDF first-page preview
  pageCount?: number; // Total pages when attachment is a PDF
  valid: boolean;
  error?: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  title: string;
  description?: string;
  required: boolean;
  options?: string[]; // Used for MC (2-5), RADIO (2-5), DDL (2+)
  textSubtype?: TextSubtype; // Used for TEXT: 'single' | 'multiline'
  placeholder?: string;
  maxFileSizeMb?: number; // 5 MB maximum for ATTACHMENT
  allowedFileTypes?: string[]; // e.g. ['.png', '.jpg', '.pdf', '.docx']
  attachedFile?: FileAttachmentPreview; // Sample or attached file thumbnail reference
}

export interface SurveyMetadata {
  title: string;
  description: string;
  confirmationMessage: string;
}

export interface SurveyConfiguration {
  id?: string;
  metadata: SurveyMetadata;
  questions: Question[];
  createdAt?: string;
  updatedAt?: string;
}

export interface SurveyTemplate {
  id: string;
  title: string;
  category: string;
  description: string;
  questionsCount: number;
  previewQuestions: Question[];
}

export type WizardStep = 1 | 2 | 3;
