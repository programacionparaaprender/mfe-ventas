import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, retry, throwError } from 'rxjs';
import {
  CotizacionVidaRequest,
  CotizacionVidaResponse,
  EmisionPolizaRequest,
  EmisionPolizaResponse,
} from './tronweb-vida.models';

@Injectable({ providedIn: 'root' })
export class TronwebVidaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/tronweb/vida-individual';

  cotizarPoliza(payload: CotizacionVidaRequest): Observable<CotizacionVidaResponse> {
    return this.http
      .post<CotizacionVidaResponse>(`${this.baseUrl}/cotizaciones`, payload)
      .pipe(
        retry({ count: 1, delay: 800 }),
        catchError(this.handleError)
      );
  }

  emitirPoliza(payload: EmisionPolizaRequest): Observable<EmisionPolizaResponse> {
    return this.http
      .post<EmisionPolizaResponse>(`${this.baseUrl}/polizas/emitir`, payload)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse) {
    const mensaje =
      error.error?.message ||
      'No se pudo completar la operación con el motor de TRONWEB.';
    return throwError(() => ({ status: error.status, mensaje }));
  }
}