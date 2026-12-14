import {
  extractQuestionsWithGemini,
  verifyAdminFirebaseToken,
  type ExtractQuestionsRequest,
} from '../../server/geminiQuestionExtractor';

interface NetlifyEvent {
  httpMethod: string;
  headers: Record<string, string | undefined>;
  body: string | null;
}

export const handler = async (event: NetlifyEvent) => {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method Not Allowed' }),
    };
  }

  const authHeader = event.headers.authorization || event.headers.Authorization;
  const authCheck = await verifyAdminFirebaseToken(authHeader);
  if (!authCheck.ok) {
    return {
      statusCode: authCheck.status,
      headers,
      body: JSON.stringify({ error: authCheck.message }),
    };
  }

  try {
    const parsedBody = (event.body ? JSON.parse(event.body) : {}) as ExtractQuestionsRequest;
    const result = await extractQuestionsWithGemini(parsedBody);
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(result),
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Không thể nhận diện câu hỏi từ tệp đã tải lên.';
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: message }),
    };
  }
};
