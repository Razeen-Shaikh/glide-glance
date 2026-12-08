import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ApiError } from "@/lib/api-error";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ success: true as const, data }, { status });
}

export function fail(
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string>,
) {
  return NextResponse.json(
    { success: false as const, error: { code, message, fields } },
    { status },
  );
}

export function handle(error: unknown) {
  if (error instanceof ApiError) {
    return fail(error.status, error.code, error.message, error.fields);
  }
  if (error instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of error.issues) {
      const key = issue.path.join(".") || "form";
      if (!fields[key]) fields[key] = issue.message;
    }
    return fail(422, "VALIDATION_ERROR", "Check the highlighted fields.", fields);
  }
  console.error(error);
  return fail(500, "INTERNAL_ERROR", "Something went wrong. Please try again.");
}

export function assertSameOrigin(request: Request) {
  const host = request.headers.get("host");
  const origin = request.headers.get("origin");
  const secFetchSite = request.headers.get("sec-fetch-site");

  if (origin) {
    let originHost = "";
    try {
      originHost = new URL(origin).host;
    } catch {
      throw new ApiError(403, "FORBIDDEN", "Cross-origin request rejected.");
    }
    if (!host || originHost !== host) {
      throw new ApiError(403, "FORBIDDEN", "Cross-origin request rejected.");
    }
    return;
  }

  // Modern browsers send Origin on fetch/XHR. Allow same-site navigations that
  // only provide Sec-Fetch-Site. Reject bare cross-site or opaque clients.
  if (secFetchSite === "same-origin" || secFetchSite === "same-site") {
    return;
  }

  throw new ApiError(403, "FORBIDDEN", "Cross-origin request rejected.");
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") ?? "unknown";
}
