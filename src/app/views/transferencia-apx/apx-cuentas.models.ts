export interface ApxCuenta {
  cuentaId: string;
  ibanOculto: string;
  moneda: 'PEN' | 'USD';
  saldoDisponible: number;
  estado: 'ACTIVA' | 'BLOQUEADA';
}

export interface ApxTransferenciaRequest {
  cuentaOrigenId: string;
  cuentaDestino: string;
  monto: number;
  moneda: 'PEN' | 'USD';
  concepto: string;
}

export interface ApxTransferenciaResponse {
  operacionId: string;
  codigoAutorizacionApx: string;
  fechaProceso: string;
}