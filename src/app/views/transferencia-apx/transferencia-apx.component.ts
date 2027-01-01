import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { ApxCuentasService } from './apx-cuentas.service';
import { ApxCuenta, ApxTransferenciaResponse } from './apx-cuentas.models';

@Component({
  selector: 'app-transferencia-apx',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="panel">
      <h3>Transferencia · Canal Angular → BFF/ASO → APX</h3>

      <form [formGroup]="form" (ngSubmit)="enviar()">
        <label>
          Cuenta origen
          <select formControlName="cuentaOrigenId">
            @for (cta of cuentas(); track cta.cuentaId) {
              <option [value]="cta.cuentaId">
                {{ cta.ibanOculto }} ({{ cta.moneda }} {{ cta.saldoDisponible }})
              </option>
            }
          </select>
        </label>

        <label>
          Cuenta destino
          <input formControlName="cuentaDestino" placeholder="CCI / Cuenta" />
        </label>

        <label>
          Monto
          <input type="number" formControlName="monto" />
        </label>

        <label>
          Concepto
          <input formControlName="concepto" />
        </label>

        <button type="submit" [disabled]="form.invalid || enviando()">
          {{ enviando() ? 'Procesando en APX...' : 'Confirmar transferencia' }}
        </button>
      </form>

      @if (error()) {
        <p class="error">{{ error() }}</p>
      }

      @if (comprobante(); as ok) {
        <div class="ok">
          Operación {{ ok.operacionId }} · Auth APX: <strong>{{ ok.codigoAutorizacionApx }}</strong>
        </div>
      }
    </section>
  `,
})
export class TransferenciaApxComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApxCuentasService);
  private readonly destroyRef = inject(DestroyRef);

  readonly cuentas = signal<ApxCuenta[]>([]);
  readonly enviando = signal(false);
  readonly error = signal<string | null>(null);
  readonly comprobante = signal<ApxTransferenciaResponse | null>(null);

  readonly form = this.fb.nonNullable.group({
    cuentaOrigenId: ['', Validators.required],
    cuentaDestino: ['', [Validators.required, Validators.minLength(10)]],
    monto: [50, [Validators.required, Validators.min(1)]],
    moneda: ['PEN' as const, Validators.required],
    concepto: ['Pago de servicio', [Validators.required, Validators.maxLength(60)]],
  });

  ngOnInit(): void {
    this.api
      .listarCuentas()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (lista) => {
          this.cuentas.set(lista);
          if (lista[0]) {
            this.form.controls.cuentaOrigenId.setValue(lista[0].cuentaId);
          }
        },
        error: (e) => this.error.set(e.mensaje),
      });
  }

  enviar(): void {
    if (this.form.invalid) return;
    this.enviando.set(true);
    this.error.set(null);
    this.comprobante.set(null);

    this.api
      .ejecutarTransferencia(this.form.getRawValue())
      .pipe(
        finalize(() => this.enviando.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (res) => this.comprobante.set(res),
        error: (e) => this.error.set(`${e.codigo}: ${e.mensaje}`),
      });
  }
}