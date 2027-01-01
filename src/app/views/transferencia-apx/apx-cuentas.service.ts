import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import {
  ApxCuenta,
  ApxTransferenciaRequest,
  ApxTransferenciaResponse,
} from './apx-cuentas.models';

@Injectable({ providedIn: 'root' })
export class ApxCuentasService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/apx/v1';

  listarCuentas(): Observable<ApxCuenta[]> {
    return this.http
      .get<ApxCuenta[]>(`${this.baseUrl}/cuentas`)
      .pipe(catchError(this.mapError));
  }

  ejecutarTransferencia(
    payload: ApxTransferenciaRequest
  ): Observable<ApxTransferenciaResponse> {
    return this.http
      .post<ApxTransferenciaResponse>(`${this.baseUrl}/transferencias`, payload)
      .pipe(catchError(this.mapError));
  }

  private mapError(err: HttpErrorResponse) {
    const codigo = err.error?.code ?? 'APX_UNAVAILABLE';
    const mensaje =
      err.error?.message ?? 'No se pudo completar la operación en el core.';
    return throwError(() => ({ status: err.status, codigo, mensaje }));
  }
}