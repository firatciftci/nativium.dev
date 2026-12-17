const APPLE_CHECK = "dev.nativium.check.auth://apple";

export default {
  async fetch(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname !== "/check/apple/callback" || request.method !== "POST")
      return new Response(null, { status: 404 });
    const target = new URL(APPLE_CHECK);
    const fields = await request.formData();
    for (const [key, value] of fields) {
      if (typeof value === "string") target.searchParams.append(key, value);
    }
    return new Response(null, {
      status: 303,
      headers: { location: target.href, "cache-control": "no-store" },
    });
  },
};
