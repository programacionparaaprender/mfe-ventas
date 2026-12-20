import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnDestroy, Signal, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { Observable, Subject, interval, of, timer } from 'rxjs';
import {
  concatMap,
  distinctUntilChanged,
  map,
  mergeMap,
  scan,
  startWith,
  switchMap,
  takeUntil,
} from 'rxjs/operators';
import { EmisionesService } from '../../shared/services/emisiones.service';
import { EmisionesEmitterDemoComponent } from './emisiones-emitter-demo.component';

@Component({
  selector: 'app-emisiones',
  imports: [CommonModule, EmisionesEmitterDemoComponent],
  standalone: true,
  templateUrl: './emisiones.component.html',
  styleUrl: './emisiones.component.css',
})
export class EmisionesComponent implements OnDestroy {
  readonly sharedValue: Signal<string>;
  readonly lastNotification: Signal<string>;
  readonly emitterMessage = signal('Esperando un mensaje del hijo');
  readonly takeUntilCounter = signal(0);
  readonly takeUntilDestroyedCounter = signal(0);

  readonly searchResults$: Observable<string>;
  readonly mergeResults$: Observable<string[]>;
  readonly concatResults$: Observable<string[]>;

  private readonly destroy$ = new Subject<void>();
  private readonly searchTerms = new Subject<string>();
  private readonly mergeRequests = new Subject<number>();
  private readonly concatRequests = new Subject<number>();
  private mergeRequestCount = 0;
  private concatRequestCount = 0;

  constructor(
    private readonly emissionsService: EmisionesService,
    destroyRef: DestroyRef,
  ) {
    this.sharedValue = toSignal(emissionsService.value$, {
      initialValue: emissionsService.currentValue,
    });
    this.lastNotification = toSignal(emissionsService.notifications$, {
      initialValue: 'Aún no hay notificaciones',
    });

    this.searchResults$ = this.searchTerms.pipe(
      distinctUntilChanged(),
      switchMap((term) =>
        term.trim()
          ? timer(500).pipe(map(() => `Resultado para "${term}"`))
          : of('Escribe un término para buscar'),
      ),
      startWith('Esperando una búsqueda'),
    );

    this.mergeResults$ = this.mergeRequests.pipe(
      mergeMap((requestId) =>
        timer(400 + (requestId % 3) * 400).pipe(
          map(() => `Solicitud ${requestId} completada`),
        ),
      ),
      scan((results, result) => [...results, result], [] as string[]),
      startWith([] as string[]),
    );

    this.concatResults$ = this.concatRequests.pipe(
      concatMap((requestId) =>
        timer(800).pipe(
          map(() => `Solicitud ${requestId} completada`),
        ),
      ),
      scan((results, result) => [...results, result], [] as string[]),
      startWith([] as string[]),
    );

    interval(1000)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.takeUntilCounter.update((count) => count + 1));

    interval(1000)
      .pipe(takeUntilDestroyed(destroyRef))
      .subscribe(() => this.takeUntilDestroyedCounter.update((count) => count + 1));
  }

  search(term: string): void {
    this.searchTerms.next(term);
  }

  updateSharedValue(value: string): void {
    this.emissionsService.setValue(value);
  }

  onEmitterNotification(message: string): void {
    this.emitterMessage.set(message);
    this.emissionsService.publishNotification(`EventEmitter: ${message}`);
  }

  startMergeRequest(): void {
    this.mergeRequests.next(++this.mergeRequestCount);
  }

  startConcatRequest(): void {
    this.concatRequests.next(++this.concatRequestCount);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
