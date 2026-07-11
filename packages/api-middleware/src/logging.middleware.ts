import { NextRequest } from 'next/server';

export interface LogContext {
  userId?: string;
  sessionId?: string;
  method: string;
  path: string;
  userAgent?: string;
  ip?: string;
  duration?: number;
  statusCode?: number;
  error?: string;
}

export function logRequest(context: LogContext) {
  const logLevel = context.error ? 'ERROR' : context.statusCode && context.statusCode >= 400 ? 'WARN' : 'INFO';

  const logEntry = {
    level: logLevel,
    timestamp: new Date().toISOString(),
    ...context,
  };

  // In development, log to console
  if (process.env.NODE_ENV === 'development') {
    console.log(`[${logLevel}] ${context.method} ${context.path}`, logEntry);
  }

  // In production, send to logging service (e.g., Datadog, LogRocket)
  // TODO: Integrate with production logging service
}

export function withLogging(request: NextRequest) {
  const startTime = Date.now();
  const context: LogContext = {
    method: request.method,
    path: request.nextUrl.pathname,
    userAgent: request.headers.get('user-agent') || undefined,
    ip: request.headers.get('x-forwarded-for') ||
         request.headers.get('x-real-ip') ||
         undefined,
    userId: request.headers.get('x-user-id') || undefined,
  };

  return {
    context,
    complete: (statusCode: number, error?: string) => {
      logRequest({
        ...context,
        duration: Date.now() - startTime,
        statusCode,
        error,
      });
    },
  };
}
