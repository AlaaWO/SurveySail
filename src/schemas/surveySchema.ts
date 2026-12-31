import { z } from 'zod';

export const metadataSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Survey title is required')
    .min(3, 'Survey title must be at least 3 characters'),
  description: z
    .string()
    .trim()
    .min(1, 'Survey description is required')
    .min(5, 'Survey description must be at least 5 characters'),
  confirmationMessage: z
    .string()
    .trim()
    .min(1, 'Confirmation message is required'),
});

export type MetadataFormValues = z.infer<typeof metadataSchema>;

export const questionOptionSchema = z
  .string()
  .trim()
  .min(1, 'Option text cannot be empty');

export const questionBaseSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1, 'Question title is required'),
  description: z.string().optional(),
  required: z.boolean().default(true),
  type: z.enum(['MC', 'DDL', 'RADIO', 'TEXT', 'ATTACHMENT']),
  options: z.array(questionOptionSchema).optional(),
  textSubtype: z.enum(['single', 'multiline']).optional(),
  placeholder: z.string().optional(),
  maxFileSizeMb: z.number().max(5, 'Maximum file size allowed is 5 MB').default(5),
  allowedFileTypes: z.array(z.string()).optional(),
});

export const validateQuestion = (q: {
  type: string;
  title: string;
  options?: string[];
  maxFileSizeMb?: number;
}): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  if (!q.title || !q.title.trim()) {
    errors.push('Question title is required');
  }

  if (q.type === 'MC' || q.type === 'RADIO') {
    const opts = (q.options || []).map((o) => o.trim()).filter(Boolean);
    if (opts.length < 2) {
      errors.push(`At least 2 choices are required for ${q.type === 'MC' ? 'Multiple Choice' : 'Radio Buttons'} (found ${opts.length})`);
    }
    if (opts.length > 5) {
      errors.push(`Maximum of 5 choices allowed for ${q.type === 'MC' ? 'Multiple Choice' : 'Radio Buttons'} (found ${opts.length})`);
    }
    if (q.options && q.options.some((opt) => !opt.trim())) {
      errors.push('All options must have non-empty text');
    }
  }

  if (q.type === 'DDL') {
    const opts = (q.options || []).map((o) => o.trim()).filter(Boolean);
    if (opts.length < 2) {
      errors.push('At least 2 dropdown options are required');
    }
    if (q.options && q.options.some((opt) => !opt.trim())) {
      errors.push('All dropdown options must have non-empty text');
    }
  }

  if (q.type === 'ATTACHMENT') {
    if (q.maxFileSizeMb && q.maxFileSizeMb > 5) {
      errors.push('File attachments are restricted to 5 megabytes maximum');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

export const validateSurveyQuestions = (
  questions: Array<any>
): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (questions.length < 5) {
    errors.push(`Minimum 5 questions required (current: ${questions.length}/5)`);
  }
  if (questions.length > 10) {
    errors.push(`Maximum 10 questions allowed (current: ${questions.length}/10)`);
  }

  questions.forEach((q, idx) => {
    const check = validateQuestion(q);
    if (!check.valid) {
      check.errors.forEach((err) => {
        errors.push(`Question #${idx + 1}: ${err}`);
      });
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
};
