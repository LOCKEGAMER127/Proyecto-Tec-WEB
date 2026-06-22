import { HttpErrorResponse } from '@angular/common/http';

export function extractErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse) {
    const body = error.error as { message?: string | string[] } | null;
    if (Array.isArray(body?.message)) {
      return body!.message.join(' · ');
    }
    if (typeof body?.message === 'string') {
      return body.message;
    }
    if (error.status === 0) {
      return 'No se pudo conectar con el servidor. Verifica tu conexión.';
    }
  }
  return fallback;
}
