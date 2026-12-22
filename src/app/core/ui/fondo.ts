import { Component, ElementRef, OnDestroy, effect, inject, input, viewChild } from '@angular/core';
import { Forma, particulas } from '../particulas';
import { Theme } from '../theme';

// Fondo de las páginas interiores: los puntos de la portada se juntan en una forma junto al título.
// Ocupa solo la cabecera: del menú al elemento marcado con data-corte, donde empieza el contenido.
// Es decorativo: sin WebGL la página se ve igual, sin fondo.
@Component({
  selector: 'app-fondo',
  template: `<canvas #lienzo aria-hidden="true" [attr.data-forma]="forma()"></canvas>`,
  styles: `
    canvas {
      position: absolute; inset: 0 0 auto; z-index: -1; width: 100%; height: 60svh; pointer-events: none;
      mask-image: linear-gradient(#000 80%, transparent);
    }
    /* En pantallas anchas, más tenue a la izquierda, donde está el texto */
    @media (min-width: 860px) {
      canvas {
        mask-image: linear-gradient(#000 80%, transparent), linear-gradient(90deg, rgb(0 0 0 / 0.3) 30%, #000 50%);
        mask-composite: intersect;
      }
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
  private raiz: HTMLElement = inject(ElementRef).nativeElement;
  private ro = new ResizeObserver(() => this.ajusta());
  private motor: ReturnType<typeof particulas> = null;

  constructor() {
    // Al pasar de un proyecto a otro la página se reutiliza: se cambia la forma sin crear otro lienzo
    effect(() => {
      const forma = this.forma();
      const lienzo = this.lienzo().nativeElement;
      lienzo.dataset['forma'] = forma;
      this.ajusta();
      if (this.motor) this.motor.cambia(forma);
      else this.motor = particulas({ lienzo, secciones: [lienzo], nombre: '', oscuro: () => this.theme.dark(), fondo: true });
    });
    this.ro.observe(document.body);
  }

  // Coloca el lienzo entre el menú y el comienzo del contenido
  private ajusta() {
    const pagina = this.raiz.parentElement;
    const corte = pagina?.querySelector('[data-corte]');
    if (!pagina || !corte) return;
    const lienzo = this.lienzo().nativeElement;
    const base = lienzo.offsetParent?.getBoundingClientRect().top ?? 0;
    const arriba = pagina.closest('main')?.getBoundingClientRect().top ?? base;
    lienzo.style.top = `${arriba - base}px`;
    lienzo.style.height = `${corte.getBoundingClientRect().top - arriba}px`;
  }

  ngOnDestroy() {
    this.ro.disconnect();
    this.motor?.para();
  }
}
