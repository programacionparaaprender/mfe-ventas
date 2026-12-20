import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EmisionesService {
  private readonly valueSubject = new BehaviorSubject('Valor inicial compartido');
  private readonly notificationsSubject = new Subject<string>();

  readonly value$ = this.valueSubject.asObservable();
  readonly notifications$ = this.notificationsSubject.asObservable();

  get currentValue(): string {
    return this.valueSubject.value;
  }

  setValue(value: string): void {
    this.valueSubject.next(value);
  }

  publishNotification(message: string): void {
    this.notificationsSubject.next(message);
  }
}
