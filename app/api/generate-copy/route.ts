import { handleGenerateMarketingCopy, GenerateCopyRequest } from '../../../src/services/commercialProductAdPipeline';

/**
 * Next.js App Router Handler: POST /api/generate-copy
 * Integrates OpenRouter (`anthropic/claude-3.5-sonnet` / `google/gemini-pro-1.5`) for Burmese e-commerce copywriting & TikTok scripts.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const body: GenerateCopyRequest = await request.json();
    let statusCode = 200;
    let responsePayload: any = null;

    const mockReq = { body };
    const mockRes = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(payload: any) {
        responsePayload = payload;
        return this;
      }
    };

    await handleGenerateMarketingCopy(mockReq, mockRes);

    return new Response(JSON.stringify(responsePayload), {
      status: statusCode,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        success: false,
        error: err?.message || 'Internal error in /api/generate-copy'
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
