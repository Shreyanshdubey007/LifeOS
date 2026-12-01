
import http from 'node:http';
import crypto from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';

// Load environment variables
const envFile = new URL('../.env', import.meta.url);

if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split('\n')) {
    const match = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);

    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2]
        .trim()
        .replace(/^['"]|['"]$/g, '');
    }
  }
}

const PORT = Number(process.env.PORT || 8787);
const ORIGIN = process.env.FRONTEND_URL || 'http://localhost:5173';

const buckets = new Map();
const oauthStates = new Map();

function send(res, status, data, headers = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': ORIGIN,
    ...headers
  });

  res.end(JSON.stringify(data));
}

async function read(req) {
  let data = '';

  for await (const chunk of req) {
    data += chunk;

    if (data.length > 6000000) {
      throw new Error('Request too large');
    }
  }

  return JSON.parse(data || '{}');
}

function safeText(value) {
  return typeof value === 'string'
    ? value.slice(0, 5000)
    : '';
}

function parseAIJSON(content) {
  return JSON.parse(
    content.replace(/^```(?:json)?\s*|\s*```$/g, '')
  );
}

function validateTasks(tasks) {
  if (!Array.isArray(tasks)) return [];

  return tasks
    .slice(0, 15)
    .filter(task =>
      task &&
      typeof task.title === 'string' &&
      task.title.trim()
    )
    .map(task => ({
      title: task.title.trim().slice(0, 200),

      ...(typeof task.due === 'string' &&
      /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(task.due)
        ? { due: task.due }
        : {}),

      ...(typeof task.timeOfDay === 'string'
        ? { timeOfDay: task.timeOfDay }
        : {}),

      priority: ['high', 'medium', 'low'].includes(task.priority)
        ? task.priority
        : 'medium',

      repeat: [
        'none',
        'daily',
        'weekly',
        'monthly',
        'yearly'
      ].includes(task.repeat)
        ? task.repeat
        : 'none'
    }));
}

function getSystemPrompt(mode) {
  if (mode === 'parse') {
    return `
You are LifeOS, an accurate natural-language task extractor.

Extract ONLY actionable tasks explicitly present in the user's input.

IMPORTANT RULES:
1. Never invent unrelated tasks.
2. Never copy tasks from examples.
3. Understand simple English and short phrases.
4. Understand abbreviations such as COA, DAA, DBMS.
5. Preserve the original meaning of each task.
6. Extract multiple tasks only when multiple actions are mentioned.
7. Default priority is medium.
8. "urgent", "important", or "high" means high priority.
9. Never invent an exact deadline.
10. Interpret relative dates using the supplied date and timezone.
11. "Evening", "morning", and "tonight" are approximate time labels.
12. If no exact hour is provided, do not invent one.
13. If a date is known but time is unknown, use YYYY-MM-DD.
14. If no date is known, omit the due field.
15. Detect recurring tasks when explicitly mentioned.
16. For greetings or non-actionable text, return an empty tasks array.
17. Return ONLY valid JSON, without Markdown.

OUTPUT FORMAT:
{
  "tasks": [
    {
      "title": "Task title",
      "due": "YYYY-MM-DD",
      "timeOfDay": "evening",
      "priority": "medium",
      "repeat": "none"
    }
  ],
  "result": "Short relevant summary"
}

Allowed priorities: high, medium, low.
Allowed repeat values: none, daily, weekly, monthly, yearly.
Allowed timeOfDay values: morning, afternoon, evening, tonight.

Omit unknown optional fields.
`;
  }

  return `
You are LifeOS, a practical personal productivity assistant.

Current mode: ${mode}

Give concise, relevant, actionable advice.
Never claim to have modified user data.
Do not invent facts about the user.
`;
}

async function callGroq(payload) {
  const response = await fetch(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    }
  );

  const result = await response.json();

  if (!response.ok) {
    const error = new Error(
      result.error?.message || 'Groq request failed'
    );
    error.status = response.status;
    throw error;
  }

  return result.choices?.[0]?.message?.content || '';
}

async function handleAI(req, res) {
  if (!process.env.GROQ_API_KEY) {
    return send(res, 503, {
      error: 'Groq API key is not configured'
    });
  }

  const body = await read(req);

  const allowedModes = [
    'parse',
    'breakdown',
    'suggest',
    'reschedule',
    'review'
  ];

  if (!allowedModes.includes(body.mode)) {
    return send(res, 400, {
      error: 'Invalid AI mode'
    });
  }

  const timezone =
    typeof body.timezone === 'string'
      ? body.timezone.slice(0, 80)
      : 'Asia/Kolkata';

  const context = {
    text: safeText(body.text),
    currentDate: new Date().toISOString(),
    timezone,

    tasks: body.mode === 'parse'
      ? []
      : Array.isArray(body.tasks)
        ? body.tasks.slice(0, 30)
        : []
  };

  const content = await callGroq({
    model: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
    temperature: 0.2,
    max_tokens: 1000,
    messages: [
      {
        role: 'system',
        content: getSystemPrompt(body.mode)
      },
      {
        role: 'user',
        content: JSON.stringify(context)
      }
    ]
  });

  if (body.mode === 'parse') {
    try {
      const parsed = parseAIJSON(content);

      return send(res, 200, {
        tasks: validateTasks(parsed.tasks),
        result:
          typeof parsed.result === 'string'
            ? parsed.result
            : 'Tasks extracted'
      });
    } catch {
      return send(res, 422, {
        error: 'AI returned invalid task data. Please try again.',
        tasks: []
      });
    }
  }

  return send(res, 200, {
    result: content
  });
}

async function handleImageAI(req, res) {
  if (!process.env.GROQ_API_KEY) {
    return send(res, 503, {
      error: 'Groq API key is not configured'
    });
  }

  const body = await read(req);

  if (
    typeof body.image !== 'string' ||
    !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(
      body.image
    ) ||
    body.image.length > 5600000
  ) {
    return send(res, 400, {
      error: 'Invalid image or image too large'
    });
  }

  const content = await callGroq({
    model:
      process.env.GROQ_VISION_MODEL ||
      'meta-llama/llama-4-scout-17b-16e-instruct',
    temperature: 0,
    max_tokens: 1000,
    messages: [
      {
        role: 'system',
        content: `
Extract only actionable tasks clearly visible in the image.
Never invent tasks.
Return valid JSON with a tasks array.
Each task should contain a title, optional due date,
and priority high, medium, or low.
No Markdown.
`
      },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: 'Extract tasks from this screenshot.'
          },
          {
            type: 'image_url',
            image_url: {
              url: body.image
            }
          }
        ]
      }
    ]
  });

  try {
    const parsed = parseAIJSON(content);

    return send(res, 200, {
      tasks: validateTasks(parsed.tasks),
      result: parsed.result || ''
    });
  } catch {
    return send(res, 422, {
      error: 'AI did not return structured tasks. Try a clearer screenshot.'
    });
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

async function verifyLifeOSUser(req) {
  const authorization = req.headers.authorization || '';

  if (!authorization.startsWith('Bearer ')) {
    const error = new Error('Please sign in to LifeOS first.');
    error.status = 401;
    throw error;
  }

  const token = authorization.slice(7).trim();

  if (!token) {
    const error = new Error('Missing authentication token.');
    error.status = 401;
    throw error;
  }

  const supabaseURL = process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseURL || !supabaseKey) {
    const error = new Error('Supabase is not configured.');
    error.status = 503;
    throw error;
  }

  const response = await fetch(
    `${supabaseURL.replace(/\/$/, '')}/auth/v1/user`,
    {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${token}`
      }
    }
  );

  if (!response.ok) {
    const error = new Error(
      'Your session has expired. Please sign in again.'
    );
    error.status = 401;
    throw error;
  }

  const user = await response.json();

  if (!user.id || !user.email) {
    const error = new Error(
      'An authenticated email address is required.'
    );
    error.status = 403;
    throw error;
  }

  return user;
}

const emailTestHistory = new Map();

async function handleBrevoTest(req, res) {
  const user = await verifyLifeOSUser(req);

  if (
    !process.env.BREVO_API_KEY ||
    !process.env.BREVO_SENDER_EMAIL
  ) {
    return send(res, 503, {
      error: 'Brevo is not configured on the backend.'
    });
  }

  const lastSent = emailTestHistory.get(user.id) || 0;
  const cooldown = 60000;

  if (Date.now() - lastSent < cooldown) {
    return send(res, 429, {
      error: 'Please wait one minute before sending another test.'
    });
  }

  // Reserve the cooldown before making the external API call.
  emailTestHistory.set(user.id, Date.now());

  const recipient = user.email;
  const safeEmail = escapeHTML(recipient);

  const response = await fetch(
    'https://api.brevo.com/v3/smtp/email',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': process.env.BREVO_API_KEY
      },
      body: JSON.stringify({
        sender: {
          name: process.env.BREVO_SENDER_NAME || 'LifeOS',
          email: process.env.BREVO_SENDER_EMAIL
        },
        to: [
          {
            email: recipient
          }
        ],
        subject: 'LifeOS — Your email reminders are ready',
        htmlContent: `
          <!DOCTYPE html>
          <html lang="en">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport"
                  content="width=device-width, initial-scale=1">
          </head>
          <body style="
            margin:0;
            padding:32px 16px;
            background:#f4f6f0;
            font-family:Arial,sans-serif;
            color:#243329;
          ">
            <div style="
              max-width:520px;
              margin:auto;
              background:#ffffff;
              padding:36px;
              border-radius:16px;
              border:1px solid #dce5d8;
            ">
              <h1 style="
                font-family:Georgia,serif;
                font-size:34px;
                margin:0 0 18px;
              ">
                Life<span style="color:#71916d">OS</span>
              </h1>

              <h2 style="font-size:21px">
                Your reminders are ready.
              </h2>

              <p style="line-height:1.8">
                Hello ${safeEmail},
              </p>

              <p style="line-height:1.8">
                This is a test email from your LifeOS
                personal productivity workspace.
              </p>

              <p style="line-height:1.8">
                Your email delivery integration is working.
                Once automatic reminders are enabled,
                LifeOS can notify you about upcoming tasks,
                bills, renewals, and deadlines.
              </p>

              <div style="
                padding:16px;
                margin-top:24px;
                background:#edf5e8;
                border-radius:10px;
                color:#456c42;
              ">
                Email delivery test submitted successfully.
              </div>

              <p style="
                margin-top:30px;
                font-size:12px;
                color:#879087;
              ">
                LifeOS — A little more room to live.
              </p>
            </div>
          </body>
          </html>
        `
      })
    }
  );

  if (!response.ok) {
    emailTestHistory.delete(user.id);

    // Do not expose provider details or credentials.
    console.error('Brevo rejected email request:', response.status);

    return send(res, 502, {
      error:
        'Brevo could not accept the email. Check sender verification, account status, and API permissions.'
    });
  }

  return send(res, 200, {
    success: true,
    message: 'Brevo accepted the test email request.',
    recipient
  });
}

function handleGoogleConnect(req, res) {
  if (
    !process.env.GOOGLE_CLIENT_ID ||
    !process.env.GOOGLE_CLIENT_SECRET
  ) {
    return send(res, 503, {
      error: 'Google OAuth credentials are not configured'
    });
  }

  const state = crypto.randomBytes(20).toString('hex');

  oauthStates.set(state, {
    created: Date.now()
  });

  const redirect =
    process.env.GOOGLE_REDIRECT_URI ||
    `http://localhost:${PORT}/api/google/callback`;

  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: redirect,
    response_type: 'code',
    scope: 'https://www.googleapis.com/auth/gmail.send',
    access_type: 'offline',
    prompt: 'consent',
    state
  });

  res.writeHead(302, {
    Location:
      'https://accounts.google.com/o/oauth2/v2/auth?' +
      params.toString()
  });

  res.end();
}

async function handleGoogleCallback(url, res) {
  const state = url.searchParams.get('state');
  const saved = oauthStates.get(state);

  if (!saved || Date.now() - saved.created > 600000) {
    return send(res, 400, {
      error: 'Invalid or expired OAuth state'
    });
  }

  oauthStates.delete(state);

  const code = url.searchParams.get('code');

  if (!code) {
    return send(res, 400, {
      error: 'Google authorization code is missing'
    });
  }

  const redirect =
    process.env.GOOGLE_REDIRECT_URI ||
    `http://localhost:${PORT}/api/google/callback`;

  const response = await fetch(
    'https://oauth2.googleapis.com/token',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: redirect,
        grant_type: 'authorization_code'
      })
    }
  );

  if (!response.ok) {
    return send(res, 400, {
      error: 'Google authorization failed'
    });
  }

  // Tokens are deliberately not stored without
  // an authenticated LifeOS user association.
  return send(res, 200, {
    message:
      'Google OAuth succeeded. Reminder sending requires secure token storage and a scheduler.',
    connected: true,
    tokenStored: false
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': ORIGIN,
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    return res.end();
  }

  const ip = req.socket.remoteAddress || 'unknown';
  const now = Date.now();

  const previous = buckets.get(ip) || [];
  const recent = previous.filter(time => now - time < 60000);

  if (recent.length >= 40) {
    return send(res, 429, {
      error: 'Rate limit exceeded'
    });
  }

  recent.push(now);
  buckets.set(ip, recent);

  try {
    if (
  url.pathname === '/api/brevo/test' &&
  req.method === 'POST'
) {
  return await handleBrevoTest(req, res);
}
    if (url.pathname === '/api/health') {
      return send(res, 200, {
        status: 'ok',
        groq: !!process.env.GROQ_API_KEY,
        gmail: !!process.env.GOOGLE_CLIENT_ID
      });
    }


if (url.pathname === '/api/ai' && req.method === 'POST') {
  await verifyLifeOSUser(req);
  return await handleAI(req, res);
}

if (
  url.pathname === '/api/ai/image' &&
  req.method === 'POST'
) {
  await verifyLifeOSUser(req);
  return await handleImageAI(req, res);
}


    if (url.pathname === '/api/google/connect') {
      return handleGoogleConnect(req, res);
    }

    if (url.pathname === '/api/google/callback') {
      return await handleGoogleCallback(url, res);
    }

    return send(res, 404, {
      error: 'Route not found'
    });
  } catch (error) {
    console.error('LifeOS API error:', error.message);

    const status =
      Number.isInteger(error.status) &&
      error.status >= 400 &&
      error.status <= 599
        ? error.status
        : 500;

    return send(res, status, {
      error: error.message || 'Unexpected server error'
    });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`LifeOS API listening on port ${PORT}`);
});
