import { NodeSDK } from '@opentelemetry/sdk-node';
import { trace, Span, SpanStatusCode } from '@opentelemetry/api';

let sdk: NodeSDK | null = null;

export function initTelemetry(serviceName: string): void {
  if (sdk || process.env.NODE_ENV === 'test') {
    return;
  }
  sdk = new NodeSDK({
    serviceName,
  });
  sdk.start();
}

export async function shutdownTelemetry(): Promise<void> {
  if (sdk) {
    await sdk.shutdown();
    sdk = null;
  }
}

export async function withSpan<T>(
  name: string,
  attributes: Record<string, string | number | boolean>,
  fn: (span: Span) => Promise<T>,
): Promise<T> {
  const tracer = trace.getTracer('civicos-api');
  return tracer.startActiveSpan(name, async (span) => {
    span.setAttributes(attributes);
    try {
      const result = await fn(span);
      span.setStatus({ code: SpanStatusCode.OK });
      return result;
    } catch (err) {
      span.recordException(err as Error);
      span.setStatus({
        code: SpanStatusCode.ERROR,
        message: err instanceof Error ? err.message : 'Unknown error',
      });
      throw err;
    } finally {
      span.end();
    }
  });
}
