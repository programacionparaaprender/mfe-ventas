export interface CotizacionVidaRequest {
  tipoDocumento: 'DNI' | 'CE' | 'RUC';
  numeroDocumento: string;
  fechaNacimiento: string; // YYYY-MM-DD
  sumaAsegurada: number;
  moneda: 'PEN' | 'USD';
  frecuenciaPago: 'MENSUAL' | 'TRIMESTRAL' | 'ANUAL';
  fumador: boolean;
}

export interface CotizacionVidaResponse {
  cotizacionId: string;
  primaCalculada: number;
  requiereSuscripcionMedica: boolean;
  observaciones: string[];
}

export interface EmisionPolizaRequest {
  cotizacionId: string;
  beneficiarios: Array<{
    nombreCompleto: string;
    parentesco: 'CONYUGE' | 'HIJO' | 'PADRE' | 'OTRO';
    porcentaje: number;
  }>;
}

export interface EmisionPolizaResponse {
  numeroPoliza: string;
  estado: 'EMITIDA' | 'PENDIENTE_SUSCRIPCION';
  fechaEmision: string;
}