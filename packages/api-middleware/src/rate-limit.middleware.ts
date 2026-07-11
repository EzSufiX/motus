import { NextRequest, NextResponse } from 'next/server';

// Simple in-memory rate limiter (for production, use Redis or Upstash)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export interface RateLimitConfig {
  requests: number;
  window: number; // in milliseconds
}

const defaultConfig: RateLimitConfig = {
  requests: 100,
  window: 60 * 1000, // 1 minute
};

export async function withRateLimit(
  request: NextRequest,
  config: RateLimitConfig = defaultConfig,
  identifier?: string
): Promise<{ success: boolean; remaining: number; reset: number } | NextResponse> {
  const key = identifier || getClientIdentifier(request);
  const now = Date.now();
  
  const record = rateLimitStore.get(key);
  
  if (!record || now > record.resetTime) {
    // Create new record or reset expired one
    rateLimitStore.set(key, {
      count: 1,
      resetTime: now + config.window,
    });
    
    return {
      success: true,
      remaining: config.requests - 1,
      reset: now + config.window,
    };
  }
  
  if (record.count >= config.requests) {
    // Rate limit exceeded
    return NextResponse.json(
      {
        error: 'Too many requests',
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter: Math.ceil((record.resetTime - now) / 1000),
      },
      {
        status: 429,
        headers: {
          'X-RateLimit-Limit': config.requests.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': record.resetTime.toString(),
          'Retry-After': Math.ceil((record.resetTime - now) / 1000).toString(),
        },
      }
    );
  }
  
  // Increment count
  record.count++;
  rateLimitStore.set(key, record);
  
  return {
    success: true,
    remaining: config.requests - record.count,
    reset: record.resetTime,
  };
}

function getClientIdentifier(request: NextRequest): string {
  // Try to get user ID from headers (if authenticated)
  const userId = request.headers.get('x-user-id');
  if (userId) return `user:${userId}`;
  
  // Fall back to IP address
  const ip = request.headers.get('x-forwarded-for') || 
             request.headers.get('x-real-ip') || 
             'unknown';
  return `ip:${ip}`;
}

export function rateLimit(config?: RateLimitConfig) {
  return async (request: NextRequest) => {
    const result = await withRateLimit(request, config);
    
    if (result instanceof NextResponse) {
      return result;
    }
    
    const response = NextResponse.next();
    response.headers.set('X-RateLimit-Limit', config?.requests.toString() || defaultConfig.requests.toString());
    response.headers.set('X-RateLimit-Remaining', result.remaining.toString());
    response.headers.set('X-RateLimit-Reset', result.reset.toString());
    
    return response;
  };
}
