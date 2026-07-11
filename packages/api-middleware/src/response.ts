import { NextResponse } from 'next/server';

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  code?: string;
  message?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    hasMore?: boolean;
  };
}

export function successResponse<T>(
  data: T,
  meta?: ApiResponse<T>['meta'],
  status: number = 200
): NextResponse<ApiResponse<T>> {
  return NextResponse.json(
    {
      data,
      meta,
    },
    { status }
  );
}

export function errorResponse(
  error: string,
  code: string,
  status: number = 400
): NextResponse<ApiResponse> {
  return NextResponse.json(
    {
      error,
      code,
    },
    { status }
  );
}

export function paginatedResponse<T>(
  data: T[],
  page: number,
  limit: number,
  total: number
): NextResponse<ApiResponse<T[]>> {
  const hasMore = page * limit < total;
  
  return successResponse(data, {
    page,
    limit,
    total,
    hasMore,
  });
}

export function createdResponse<T>(
  data: T
): NextResponse<ApiResponse<T>> {
  return successResponse(data, undefined, 201);
}

export function noContentResponse(): NextResponse {
  return new NextResponse(null, { status: 204 });
}

export function notFoundResponse(resource: string = 'Resource'): NextResponse<ApiResponse> {
  return errorResponse(`${resource} not found`, 'NOT_FOUND', 404);
}

export function unauthorizedResponse(): NextResponse<ApiResponse> {
  return errorResponse('Unauthorized', 'UNAUTHORIZED', 401);
}

export function forbiddenResponse(): NextResponse<ApiResponse> {
  return errorResponse('Forbidden', 'FORBIDDEN', 403);
}

export function conflictResponse(message: string = 'Resource already exists'): NextResponse<ApiResponse> {
  return errorResponse(message, 'CONFLICT', 409);
}

export function validationErrorResponse(errors: any): NextResponse<ApiResponse> {
  return errorResponse('Validation failed', 'VALIDATION_ERROR', 400);
}

export function internalErrorResponse(): NextResponse<ApiResponse> {
  return errorResponse('Internal server error', 'INTERNAL_ERROR', 500);
}
