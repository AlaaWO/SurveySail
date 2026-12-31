import { SurveyConfiguration, SurveyTemplate } from '../types/survey';

export const DEFAULT_TEMPLATES: SurveyTemplate[] = [
  {
    id: 'employee-satisfaction',
    title: 'Employee Satisfaction & Engagement',
    category: 'Human Resources & People Ops',
    description: 'Gauge workplace culture, team sentiment, facility quality, and gather actionable feedback from team members.',
    questionsCount: 6,
    previewQuestions: [
      {
        id: 'es-1',
        type: 'RADIO',
        title: 'How satisfied are you with your overall working experience here?',
        description: 'Consider team dynamics, leadership support, and daily responsibilities.',
        required: true,
        options: ['Very Satisfied', 'Satisfied', 'Neutral', 'Dissatisfied'],
      },
      {
        id: 'es-2',
        type: 'MC',
        title: 'Which workplace facility amenities do you appreciate most?',
        description: 'Select all that make your daily work easier.',
        required: true,
        options: ['Ergonomic desk setups', 'Quiet focus booths', 'Well-stocked kitchen', 'High-speed fiber connectivity'],
      },
      {
        id: 'es-3',
        type: 'DDL',
        title: 'Which department or division do you currently belong to?',
        description: 'Helps us analyze survey metrics by department.',
        required: true,
        options: ['Engineering & Technology', 'Product & Design', 'Sales & Marketing', 'Customer Operations', 'Finance & Administration'],
      },
      {
        id: 'es-4',
        type: 'RADIO',
        title: 'How would you rate your work-life balance over the last quarter?',
        required: true,
        options: ['Exceptional - feeling rested', 'Healthy and manageable', 'Demanding but sustainable', 'Overworked / High stress'],
      },
      {
        id: 'es-5',
        type: 'TEXT',
        title: 'What is one specific improvement that would have the biggest positive impact on your productivity?',
        description: 'Feel free to share honest, constructive suggestions.',
        required: true,
        textSubtype: 'multiline',
        placeholder: 'e.g., streamlined sprint planning, quiet hours on Thursdays...',
      },
      {
        id: 'es-6',
        type: 'ATTACHMENT',
        title: 'Upload any supporting documents, sketches, or workspace photos (Optional)',
        description: 'Supports PDF or image files up to 5 MB.',
        required: false,
        maxFileSizeMb: 5,
        allowedFileTypes: ['.pdf', '.png', '.jpg', '.jpeg'],
      },
    ],
  },
  {
    id: 'store-facility-check',
    title: 'Retail Store & Facility Safety Check',
    category: 'Operations & Facilities',
    description: 'Comprehensive compliance and cleanliness inspection checklist for site managers and regional auditors.',
    questionsCount: 5,
    previewQuestions: [
      {
        id: 'sc-1',
        type: 'RADIO',
        title: 'Store Front & Entrance Cleanliness Rating',
        description: 'Examine glass display, door mechanisms, and welcome mat cleanliness.',
        required: true,
        options: ['Passed - Pristine Condition', 'Passed - Acceptable', 'Minor Flaws - Clean Soon', 'Failed - Action Required'],
      },
      {
        id: 'sc-2',
        type: 'MC',
        title: 'Mandatory Safety & Compliance Verification Items',
        description: 'Check off all inspected items that strictly meet local safety standards.',
        required: true,
        options: ['Emergency fire exit pathways fully clear', 'Fire extinguishers inspected & tagged', 'Slip-resistant flooring verified', 'First-aid station fully stocked'],
      },
      {
        id: 'sc-3',
        type: 'DDL',
        title: 'Assigned Store Location / Facility Identifier',
        description: 'Select the verified retail facility branch code.',
        required: true,
        options: ['Branch 101 - Downtown Hub', 'Branch 102 - West End Galleria', 'Branch 103 - Metro Plaza Center', 'Branch 104 - International Airport Terminal'],
      },
      {
        id: 'sc-4',
        type: 'TEXT',
        title: 'Auditor Detailed Field Observations & Discrepancies',
        description: 'Record any HVAC issues, lighting outages, or inventory storage notes.',
        required: true,
        textSubtype: 'multiline',
        placeholder: 'Note any anomalies, equipment serials, or follow-up contractor visits required...',
      },
      {
        id: 'sc-5',
        type: 'ATTACHMENT',
        title: 'Upload Signed Audit Sheet or Site Inspection Photo',
        description: 'Must provide an image or signed PDF audit report (Max 5 MB).',
        required: true,
        maxFileSizeMb: 5,
        allowedFileTypes: ['.jpg', '.jpeg', '.png', '.pdf'],
        attachedFile: {
          name: 'site_inspection_safety_audit.pdf',
          sizeMb: 1.24,
          type: 'application/pdf',
          valid: true,
        },
      },
    ],
  },
  {
    id: 'customer-satisfaction',
    title: 'Customer Satisfaction & Net Promoter Score (NPS)',
    category: 'Customer Experience & Success',
    description: 'Measure customer loyalty, feature effectiveness, onboarding experience, and service satisfaction.',
    questionsCount: 5,
    previewQuestions: [
      {
        id: 'cs-1',
        type: 'RADIO',
        title: 'How likely are you to recommend our building management system to an industry peer?',
        description: 'Standard 0-10 scale indicator.',
        required: true,
        options: ['Extremely Likely (9-10)', 'Likely (7-8)', 'Neutral (5-6)', 'Unlikely (0-4)'],
      },
      {
        id: 'cs-2',
        type: 'MC',
        title: 'Which product capabilities deliver the greatest value to your workflow?',
        description: 'Select all features that you and your team rely on regularly.',
        required: true,
        options: ['Real-time sensor alerts', 'Automated energy tracking', 'Maintenance ticketing', 'Compliance audit exports'],
      },
      {
        id: 'cs-3',
        type: 'DDL',
        title: 'What is your primary commercial real estate or building asset class?',
        description: 'Helps us benchmark feedback across property sectors.',
        required: true,
        options: ['Commercial Office High-Rise', 'Industrial & Warehousing', 'Healthcare & Clinical Center', 'Educational Campus', 'Mixed-Use Residential'],
      },
      {
        id: 'cs-4',
        type: 'TEXT',
        title: 'What is the biggest challenge or obstacle your team encounters when using our tools?',
        description: 'Your unfiltered input helps guide our next release roadmap.',
        required: true,
        textSubtype: 'multiline',
        placeholder: 'Describe any slow workflows, missing integrations, or export hurdles...',
      },
      {
        id: 'cs-5',
        type: 'ATTACHMENT',
        title: 'Attach Screenshot of Bug, Diagram, or Workflow Sample',
        description: 'Upload an image or sample export file (Max 5 MB).',
        required: false,
        maxFileSizeMb: 5,
        allowedFileTypes: ['.png', '.jpg', '.pdf'],
      },
    ],
  },
];

const DRAFT_STORAGE_KEY = 'survey_forge_draft_state';
const CREATED_SURVEYS_STORAGE_KEY = 'survey_forge_created_surveys';

export const apiService = {
  // Fetch survey templates from GET /api/survey-templates
  async getSurveyTemplates(options?: { simulateError?: boolean; delayMs?: number }): Promise<SurveyTemplate[]> {
    const delay = options?.delayMs ?? 750;
    const url = `/api/survey-templates${options?.simulateError ? '?simulate_error=true' : ''}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`Server returned HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (err) {
      // If server route is unavailable or offline, and simulated error wasn't deliberately requested,
      // provide fallback mock templates so the app is resilient.
      if (options?.simulateError) {
        throw new Error('Simulated network failure: Unable to reach survey templates service.');
      }

      // Small fallback delay to give realistic loading feel
      await new Promise((r) => setTimeout(r, delay));
      return DEFAULT_TEMPLATES;
    }
  },

  // Save completed survey to POST /api/surveys
  async createSurvey(surveyData: SurveyConfiguration): Promise<{ id: string; success: boolean; message: string; survey: SurveyConfiguration }> {
    try {
      const response = await fetch('/api/surveys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(surveyData),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody.error || `Failed to submit survey (${response.status})`);
      }

      const result = await response.json();
      this.saveLocalSurvey(result.survey || surveyData);
      this.clearDraft();
      return result;
    } catch (err: any) {
      // Fallback for standalone/preview environment
      const surveyId = `survey_${Date.now().toString(36)}`;
      const saved: SurveyConfiguration = {
        ...surveyData,
        id: surveyId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.saveLocalSurvey(saved);
      this.clearDraft();

      return {
        id: surveyId,
        success: true,
        message: 'Survey successfully created & stored',
        survey: saved,
      };
    }
  },

  // Draft operations
  saveDraft(survey: Partial<SurveyConfiguration>): void {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({
        ...survey,
        updatedAt: new Date().toISOString(),
      }));
    } catch (e) {
      console.warn('Could not save draft to localStorage', e);
    }
  },

  getDraft(): Partial<SurveyConfiguration> | null {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  clearDraft(): void {
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch (e) {
      console.warn('Could not clear draft from localStorage', e);
    }
  },

  saveLocalSurvey(survey: SurveyConfiguration): void {
    try {
      const existing = this.getLocalSurveys();
      existing.unshift(survey);
      localStorage.setItem(CREATED_SURVEYS_STORAGE_KEY, JSON.stringify(existing));
    } catch (e) {
      console.warn('Could not save local survey', e);
    }
  },

  getLocalSurveys(): SurveyConfiguration[] {
    try {
      const raw = localStorage.getItem(CREATED_SURVEYS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },
};
