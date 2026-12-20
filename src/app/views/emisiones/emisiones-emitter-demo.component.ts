import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-emisiones-emitter-demo',
  standalone: true,
  template: `
    <button type="button" class="button button-secondary" (click)="notifyParent()">
      Enviar mensaje al padre
    </button>
  `,
})
export class EmisionesEmitterDemoComponent {
  @Output() notification = new EventEmitter<string>();

  notifyParent(): void {
    this.notification.emit('¡Hola desde el componente hijo!');
  }
}
