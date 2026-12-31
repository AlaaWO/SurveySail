import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const mockTemplates = [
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

const storedSurveys: any[] = [];

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

  app.use(express.json({ limit: '15mb' }));

  // API Route: GET /api/survey-templates
  app.get('/api/survey-templates', (req, res) => {
    if (req.query.simulate_error === 'true') {
      return res.status(500).json({ error: 'Failed to fetch pre-configured survey templates from backend service.' });
    }

    // Optional simulated network delay
    const delay = req.query.delay ? parseInt(req.query.delay as string, 10) : 650;
    setTimeout(() => {
      res.json(mockTemplates);
    }, delay);
  });

  // API Route: POST /api/surveys
  app.post('/api/surveys', (req, res) => {
    const survey = req.body;
    if (!survey || !survey.metadata || !survey.questions) {
      return res.status(400).json({ error: 'Invalid survey payload. Metadata and questions are required.' });
    }

    const newSurvey = {
      ...survey,
      id: `srv_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storedSurveys.unshift(newSurvey);

    return res.status(201).json({
      success: true,
      message: 'Survey configuration created successfully',
      id: newSurvey.id,
      survey: newSurvey,
    });
  });

  // API Route: GET /api/surveys
  app.get('/api/surveys', (_req, res) => {
    res.json(storedSurveys);
  });

  // Dev server or static files
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
