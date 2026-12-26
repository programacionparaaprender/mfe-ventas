import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { TronwebVidaService } from './tronweb-vida.service';
import { CotizacionVidaResponse } from './tronweb-vida.models';

@Component({
  selector: 'app-cotizador-vida',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="tronweb-card">
      <h2>TRONWEB · Cotizador Vida Individual</h2>

      <form [formGroup]="form" (ngSubmit)="onCotizar()">
        <div class="grid">
          <label>
            Tipo Doc.
            <select formControlName="tipoDocumento">
              <option value="DNI">DNI</option>
              <option value="CE">Carné de Extranjería</option>
            </select>
          </label>

          <label>
            N° Documento
            <input formControlName="numeroDocumento" placeholder="Ej. 45123456" />
          </label>

          <label>
            Fecha Nacimiento
            <input type="date" formControlName="fechaNacimiento" />
          </label>

          <label>
            Suma Asegurada
            <input type="number" formControlName="sumaAsegurada" />
          </label>

          <label>
            Moneda
            <select formControlName="moneda">
              <option value="PEN">Soles (PEN)</option>
              <option value="USD">Dólares (USD)</option>
            </select>
          </label>

          <label>
            Frecuencia
            <select formControlName="frecuenciaPago">
              <option value="MENSUAL">Mensual</option>
              <option value="ANUAL">Anual</option>
            </select>
          </label>
        </div>

        <label class="check">
          <input type="checkbox" formControlName="fumador" />
          Declara ser fumador
        </label>

        <button type="submit" [disabled]="form.invalid || cargando()">
          {{ cargando() ? 'Calculando en motor...' : 'Cotizar póliza' }}
        </button>
      </form>

      @if (errorMsg()) {
        <div class="alert error">{{ errorMsg() }}</div>
      }

      @if (cotizacion(); as cot) {
        <div class="resultado">
          <p><strong>Cotización:</strong> {{ cot.cotizacionId }}</p>
          <p><strong>Prima estimada:</strong> {{ cot.primaCalculada }}</p>
          <p>
            <strong>Suscripción médica:</strong>
            {{ cot.requiereSuscripcionMedica ? 'Requerida' : 'No requerida' }}
          </p>
          <button type="button" (click)="onEmitir(cot.cotizacionId)" [disabled]="cargando()">
            Emitir póliza
          </button>
        </div>
      }

      @if (polizaEmitida(); as pol) {
        <div class="alert ok">
          Póliza <strong>{{ pol.numeroPoliza }}</strong> en estado {{ pol.estado }}.
        </div>
      }
    </section>
  `,
})
export class CotizadorVidaComponent {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(TronwebVidaService);
  private readonly destroyRef = inject(DestroyRef);

  readonly cargando = signal(false);
  readonly errorMsg = signal<string | null>(null);
  readonly cotizacion = signal<CotizacionVidaResponse | null>(null);
  readonly polizaEmitida = signal<{ numeroPoliza: string; estado: string } | null>(null);

  readonly form = this.fb.nonNullable.group({
    tipoDocumento: ['DNI' as const, Validators.required],
    numeroDocumento: ['', [Validators.required, Validators.minLength(8)]],
    fechaNacimiento: ['', Validators.required],
    sumaAsegurada: [100000, [Validators.required, Validators.min(10000)]],
    moneda: ['PEN' as const, Validators.required],
    frecuenciaPago: ['MENSUAL' as const, Validators.required],
    fumador: [false],
  });

  onCotizar(): void {
    if (this.form.invalid) return;

    this.errorMsg.set(null);
    this.polizaEmitida.set(null);
    this.cargando.set(true);

    this.service
      .cotizarPoliza(this.form.getRawValue())
      .pipe(
        finalize(() => this.cargando.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (res) => this.cotizacion.set(res),
        error: (err) => this.errorMsg.set(err.mensaje),
      });
  }

  onEmitir(cotizacionId: string): void {
    this.cargando.set(true);
    this.errorMsg.set(null);

    this.service
      .emitirPoliza({
        cotizacionId,
        beneficiarios: [
          { nombreCompleto: 'Titular / Designado', parentesco: 'CONYUGE', porcentaje: 100 },
        ],
      })
      .pipe(
        finalize(() => this.cargando.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (res) => this.polizaEmitida.set(res),
        error: (err) => this.errorMsg.set(err.mensaje),
      });
  }
}