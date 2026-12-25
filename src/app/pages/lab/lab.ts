import { Component, inject } from '@angular/core';
import { I18n } from '../../core/i18n';
import { Reveal } from '../../core/reveal';
import { Fondo } from '../../core/ui/fondo';
import { notes } from '../../data/notes';
import { Caza } from './caza';

@Component({
  selector: 'app-lab',
  imports: [Fondo, Reveal, Caza],
  template: `
    <app-fondo forma="ley" />
    <section class="wrap pt-12 sm:pt-24">
      <p appReveal class="eyebrow">Lab</p>
      <h1 appReveal class="display mt-3 max-w-[14ch]" style="--i: 1">{{ t(text.title) }}</h1>
      <p appReveal class="lead mt-5 max-w-2xl" style="--i: 2">{{ t(text.lead) }}</p>
    </section>

    <div data-corte class="wrap mt-12 sm:mt-16">
      <app-caza class="block border-t pt-10 sm:pt-14" />

      <h2 appReveal class="mt-20 text-[clamp(1.75rem,5vw,2.5rem)] sm:mt-28">{{ t(text.notes) }}</h2>
      @for (n of notes; track n.slug) {
        <details appReveal class="nota mt-8 max-w-[42rem] border-t">
          <summary class="block cursor-pointer py-8">
            <span class="block text-sm text-muted">
              <time [attr.datetime]="n.isoDate">{{ t(n.date) }}</time> · {{ t(n.tags).join(' · ') }}
            </span>
            <h3 class="mt-3 text-2xl">{{ t(n.title) }}</h3>
            <span class="lead mt-3 block">{{ t(n.summary) }}</span>
            <span class="mas mt-4 inline-block font-medium underline underline-offset-4">{{ t(text.more) }}</span>
            <span class="menos mt-4 font-medium underline underline-offset-4">{{ t(text.less) }}</span>
          </summary>
          @for (p of t(n.body); track $index) {
            <p class="mb-5 text-[1.125rem] leading-relaxed">{{ p }}</p>
          }
        </details>
      }
    </div>
  `,
  styles: `
    summary::-webkit-details-marker { display: none; }
    .menos, details[open] .mas { display: none; }
    details[open] .menos { display: inline-block; }
  `,
})
export default class Lab {
  notes = notes;
  t = inject(I18n).t;
  text = {
    title: { es: 'Toca, rompe, prueba.', en: 'Touch, break, try.' },
    lead: {
      es: 'Lo que pruebo, lo que falla y lo que aprendo por el camino.',
      en: 'What I try, what breaks and what I learn along the way.',
    },
    notes: { es: 'Notas', en: 'Notes' },
    more: { es: 'Leer la nota', en: 'Read the note' },
    less: { es: 'Cerrar la nota', en: 'Close the note' },
  };
}
