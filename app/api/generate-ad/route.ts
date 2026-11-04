import { handleGenerateProductAd, GenerateAdRequest } from '../../../src/services/commercialProductAdPipeline';

/**
 * Next.js App Router Handler: POST /api/generate-ad
 * Integrates @fal-ai/client (`fal-ai/flux/dev/image-to-image`) with product label preservation & stage harmonization.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const body: GenerateAdRequest = await request.json();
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

    await handleGenerateProductAd(mockReq, mockRes);

    return new Response(JSON.stringify(responsePayload), {
      status: statusCode,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        success: false,
        error: err?.message || 'Internal error in /api/generate-ad'
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
