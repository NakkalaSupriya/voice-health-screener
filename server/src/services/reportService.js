import OpenAI from 'openai';
import { env } from '../config/env.js';

const openai = new OpenAI({ apiKey: env.openaiApiKey });

export async function generateHealthReport(history) {
  if (!history?.some(x => x.role === 'user')) {
    return {
      status: 'INCOMPLETE',
      summary: 'Call ended before intake information could be collected.',
      patientName: 'Not Provided',
      chiefComplaint: 'Not Provided',
      duration: 'Not Provided',
      severity: 'Not Provided',
      associatedSymptoms: [],
      flaggedFollowUp: 'No intake information collected.'
    };
  }

  const response = await openai.chat.completions.create({
    model: env.llmModel,
    temperature: 0,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `Extract a concise healthcare intake summary from the transcript. Do not diagnose. Use "Not Provided" where unknown. Return JSON with exactly: status, patientName, chiefComplaint, duration, severity, associatedSymptoms (array), summary, flaggedFollowUp. status should be "COMPLETE" only if enough basic information was collected; otherwise "INCOMPLETE".`
      },
      { role: 'user', content: JSON.stringify(history) }
    ]
  });

  return JSON.parse(response.choices[0].message.content);
}
