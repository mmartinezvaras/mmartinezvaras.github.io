import { Component, ElementRef, OnDestroy, effect, inject, input, viewChild } from '@angular/core';
import { Forma, particulas } from '../particulas';
import { Theme } from '../theme';

// Fondo de las páginas interiores: los puntos de la portada se juntan en una forma junto al título.
// Es decorativo: sin WebGL la página se ve igual, sin fondo.
@Component({
  selector: 'app-fondo',
  template: `<canvas #lienzo aria-hidden="true" [attr.data-forma]="forma()"></canvas>`,
  styles: `
    canvas {
      position: absolute; inset: 0 0 auto; z-index: -1; width: 100%; height: 100svh; pointer-events: none;
      mask-image: linear-gradient(#000 60%, transparent);
    }
    /* En pantallas estrechas queda detrás del título: más tenue para que se lea */
    @media (max-width: 859px) { canvas { opacity: 0.4; } }
    @media print { canvas { display: none; } }
  `,
})
export class Fondo implements OnDestroy {
  forma = input.required<Forma>();
  private lienzo = viewChild.required<ElementRef<HTMLCanvasElement>>('lienzo');
  private theme = inject(Theme);
  private motor: ReturnType<typeof particulas> = null;

  constructor() {
    // Al pasar de un proyecto a otro la página se reutiliza: se cambia la forma sin crear otro lienzo
    effect(() => {
      const forma = this.forma();
      const lienzo = this.lienzo().nativeElement;
      lienzo.dataset['forma'] = forma;
      if (this.motor) this.motor.cambia(forma);
      else this.motor = particulas({ lienzo, secciones: [lienzo], nombre: '', oscuro: () => this.theme.dark(), fondo: true });
    });
  }

  ngOnDestroy() {
    this.motor?.para();
  }
}
