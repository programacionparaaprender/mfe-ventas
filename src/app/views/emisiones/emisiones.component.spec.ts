import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmisionesService } from '../../shared/services/emisiones.service';

import { EmisionesComponent } from './emisiones.component';

describe('EmisionesComponent', () => {
  let component: EmisionesComponent;
  let fixture: ComponentFixture<EmisionesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmisionesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmisionesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose shared BehaviorSubject state as a signal', () => {
    const service = TestBed.inject(EmisionesService);
    service.setValue('Valor actualizado');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Valor actualizado');
  });

  it('should receive an EventEmitter message and publish it through the shared Subject', () => {
    fixture.nativeElement
      .querySelector('app-emisiones-emitter-demo button')
      .click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('¡Hola desde el componente hijo!');
    expect(fixture.nativeElement.textContent).toContain(
      'EventEmitter: ¡Hola desde el componente hijo!',
    );
  });

  it('should combine the latest values from both inputs', () => {
    const nameInput: HTMLInputElement = fixture.nativeElement.querySelector('#combine-name');
    const statusInput: HTMLInputElement = fixture.nativeElement.querySelector('#combine-status');

    expect(fixture.nativeElement.textContent).toContain('Ana está Disponible');

    nameInput.value = 'Luis';
    nameInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Luis está Disponible');

    statusInput.value = 'Ocupado';
    statusInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Luis está Ocupado');
  });
});
