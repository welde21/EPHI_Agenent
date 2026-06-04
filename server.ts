import express from 'express';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

let aiClient: GoogleGenAI | null = null;

// Lazy client initialization to prevent crashing on boot if key is missing
function getGenAIClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required to run diagnostics.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // API Route: Diagnose Issue
  app.post('/api/diagnose', async (req, res) => {
    try {
      const { problem } = req.body;

      if (!problem || typeof problem !== 'string' || problem.trim().length === 0) {
        return res.status(400).json({ error: 'Please describe your technical problem.' });
      }

      const client = getGenAIClient();
      
      const systemInstruction = `You are an expert Corporate IT Helpdesk support agent.
Analyze the user's technical problem input and:
1. Identify the primary problem category (one of: 'Printer is not working', 'VPN is not connecting', 'Password reset', 'Internet connectivity issue', 'Email configuration problems', or 'Other IT Issue')
2. Match it with an appropriate support type (one of: 'Hardware & Devices', 'Network & Security', 'Identity & Access Management', 'Infrastructure & Web', 'Software & Email Services', or 'General IT Support')
3. Evaluate the priority / severity level ('Low', 'Medium', or 'High') based on typical enterprise impact.
4. Calculate a confidence score (0 to 1) based on how clearly you diagnosed the issue.
5. Write a friendly, professional summary describing what you think is wrong and greeting the user in IT Helpdesk fashion.
6. Generate a list of logical, chronological troubleshooting steps to solve the issue.
   - For VPN, internet, printers, email, etc., give precise OS guides (Windows & Mac) or general office workflows.
   - Designate steps that require system admin clearance or represent the final ticket fallback as 'isTerminalAction: true'.
7. Supply some extra helpdesk tips.

Output MUST strictly respect the configured JSON schema.`;

      const response = await client.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `I am having this corporate IT problem: "${problem}"`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              category: {
                type: Type.STRING,
                description: "Must be exactly: 'Printer is not working', 'VPN is not connecting', 'Password reset', 'Internet connectivity issue', 'Email configuration problems', or 'Other IT Issue'."
              },
              supportType: {
                type: Type.STRING,
                description: "Must be exactly: 'Hardware & Devices', 'Network & Security', 'Identity & Access Management', 'Infrastructure & Web', 'Software & Email Services', or 'General IT Support'."
              },
              confidence: {
                type: Type.NUMBER,
                description: "Confidence level of diagnose between 0.0 and 1.0."
              },
              summary: {
                type: Type.STRING,
                description: "A brief professional IT analyst report of what the issue is."
              },
              severity: {
                type: Type.STRING,
                description: "The impact priority of this ticket: 'Low', 'Medium', or 'High'."
              },
              steps: {
                type: Type.ARRAY,
                description: "A chronological list of step-by-step diagnostic actions to perform.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.INTEGER },
                    title: { type: Type.STRING, description: "Actionable command or action title." },
                    explanation: { type: Type.STRING, description: "Detailed, helpful action steps with platform folders/menus if necessary." },
                    isTerminalAction: { type: Type.BOOLEAN, description: "True if it requires system administrator access or represents raising a support ticket." }
                  },
                  required: ['id', 'title', 'explanation', 'isTerminalAction']
                }
              },
              tips: {
                type: Type.ARRAY,
                description: "Helpdesk best practices and additional advice.",
                items: { type: Type.STRING }
              }
            },
            required: ['category', 'supportType', 'confidence', 'summary', 'severity', 'steps', 'tips']
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error('Emply response received from Gemini.');
      }

      const diagnosticData = JSON.parse(text.trim());
      res.json(diagnosticData);
    } catch (error: any) {
      console.error('Error in /api/diagnose:', error);
      res.status(500).json({ 
        error: error.message || 'An error occurred while analyzing the problem. Please try again.' 
      });
    }
  });

  // Serve static UI / Handle SPA Fallback with Vite middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Helpdesk Server] Node environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`[Helpdesk Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
