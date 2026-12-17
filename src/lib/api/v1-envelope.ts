import { NextResponse } from "next/server";

/* ============================================================
   ADR-012 — STANDARDIZED API v1 RESPONSE ENVELOPE
   { success, data, meta, errors }
   ============================================================ */

export interface ApiErrorItem {
  code: string;
  message: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T | null;
  meta: Record<string, unknown>;
  errors: ApiErrorItem[];
}

export function apiOk<T>(
  data: T,
  meta: Record<string, unknown> = {},
  status = 200
) {
  const body: ApiEnvelope<T> = {
    success: true,
    data,
    meta: {
      apiVersion: "v1",
      timestamp: new Date().toISOString(),
      ...meta,
    },
    errors: [],
  };
  return NextResponse.json(body, { status });
}

export function apiError(
  code: string,
  message: string,
  status = 400,
  meta: Record<string, unknown> = {}
) {
  const body: ApiEnvelope<null> = {
    success: false,
    data: null,
    meta: {
      apiVersion: "v1",
      timestamp: new Date().toISOString(),
      ...meta,
    },
    errors: [{ code, message }],
  };
  return NextResponse.json(body, { status });
}
