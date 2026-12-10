export interface DeployAssistantInput {
  name: string;
  knowledge_base: string;
  existingAssistantId?: string | null;
}

export async function deployVapiAssistant(input: DeployAssistantInput): Promise<string> {
  const apiKey = process.env.VAPI_PRIVATE_KEY;
  if (!apiKey) {
    throw new Error('Missing VAPI_PRIVATE_KEY');
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const webhookSecret = process.env.VAPI_WEBHOOK_SECRET || '';

  const systemPrompt = [
    `You are an inbound AI sales qualifier and appointment booker for ${input.name}.`,
    `Your goal is to warmly greet the caller, answer their questions using the company knowledge base below, qualify them by collecting their Name, Email, Budget, Need, and Timeline, check calendar availability, and book a meeting.`,
    `Keep your responses concise, conversational, and natural for voice.`,
    `Always confirm the caller's email address spelling before booking a meeting.`,
    input.knowledge_base
      ? `\nCompany Knowledge Base:\n${input.knowledge_base}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const payload = {
    name: `${input.name} Qualifier`.slice(0, 40),
    firstMessage: `Hi there! Thanks for reaching out to ${input.name}. How can I help you today?`,
    model: {
      provider: 'openai',
      model: 'gpt-4o-mini',
      temperature: 0.3,
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
      ],
      tools: [
        {
          type: 'function',
          function: {
            name: 'check_availability',
            description:
              'Check available meeting slots on the calendar for a given date.',
            parameters: {
              type: 'object',
              properties: {
                date: {
                  type: 'string',
                  description: 'Target date in YYYY-MM-DD format',
                },
                timezone: {
                  type: 'string',
                  description: 'IANA timezone, e.g. America/New_York or UTC',
                },
              },
            },
          },
        },
        {
          type: 'function',
          function: {
            name: 'book_meeting',
            description:
              'Book a qualified sales meeting on the calendar and save the lead.',
            parameters: {
              type: 'object',
              properties: {
                name: {
                  type: 'string',
                  description: 'Caller full name',
                },
                email: {
                  type: 'string',
                  description: 'Caller email address',
                },
                start_time: {
                  type: 'string',
                  description: 'Selected meeting start time in ISO 8601 format',
                },
                budget: {
                  type: 'string',
                  description: 'Caller stated budget',
                },
                need: {
                  type: 'string',
                  description: 'Caller stated need or use case',
                },
                timeline: {
                  type: 'string',
                  description: 'Caller stated timeline',
                },
              },
              required: ['name', 'email', 'start_time'],
            },
          },
        },
      ],
    },
    transcriber: {
      provider: 'deepgram',
      model: 'nova-2',
      language: 'en',
    },
    voice: {
      provider: '11labs',
      voiceId: '21m00Tcm4TlvDq8ikWAM',
    },
    silenceTimeoutSeconds: 30,
    maxDurationSeconds: 300,
    backgroundDenoisingEnabled: true,
    serverUrl: `${appUrl}/api/vapi/webhook`,
    serverUrlSecret: webhookSecret,
  };

  const isUpdate = Boolean(input.existingAssistantId);
  const url = isUpdate
    ? `https://api.vapi.ai/assistant/${input.existingAssistantId}`
    : 'https://api.vapi.ai/assistant';

  const res = await fetch(url, {
    method: isUpdate ? 'PATCH' : 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Vapi API error (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as { id: string };
  return data.id;
}
