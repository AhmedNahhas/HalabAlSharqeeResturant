import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common'
import { Observable } from 'rxjs'
import { map } from 'rxjs/operators'

function isDecimal(value: any): boolean {
  return (
    value &&
    typeof value === 'object' &&
    typeof value.toNumber === 'function' &&
    typeof value.toFixed === 'function'
  )
}

function transform(value: any): any {
  if (value === null || value === undefined) return value
  if (typeof value === 'bigint') return value.toString()
  if (isDecimal(value)) return value.toNumber()
  if (value instanceof Date) return value.toISOString()
  if (Array.isArray(value)) return value.map(transform)
  if (typeof value === 'object') {
    const out: Record<string, any> = {}
    for (const key of Object.keys(value)) {
      out[key] = transform((value as any)[key])
    }
    return out
  }
  return value
}

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(map((data) => transform(data)))
  }
}