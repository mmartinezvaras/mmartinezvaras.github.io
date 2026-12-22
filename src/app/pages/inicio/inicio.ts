import { Component, ElementRef, OnDestroy, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n, L, ui } from '../../core/i18n';
import { Theme } from '../../core/theme';
import { projects } from '../../data/projects';
import { site } from '../../data/site';
import { Forma, Motor, particulas } from '../../core/particulas';

// Una escena = un proyecto contado con los puntos. El detalle completo está en /proyectos/<slug>.
interface Escena {
  forma: Forma;
  slug: string;
  titulo: L;
  cifra?: L;
  texto: L;
  nota?: L;
  abajo?: boolean;
}

@Component({
  selector: 'app-inicio',
  imports: [RouterLink],
  styleUrl: './inicio.css',
  host: { '[class.sin3d]': 'sin3d()' },
  template: `
    <canvas #lienzo aria-hidden="true"></canvas>

    <section class="escena portada" data-forma="nombre">
      <div class="marco">
        <h1 class="nombre">{{ site.name }}</h1>
        <div class="fila">
          <p class="rol">{{ t(text.rol) }}</p>
          <div class="enlaces">
            <a [href]="i18n.cv().main.href" [attr.download]="i18n.cv().main.file" class="btn btn-solid">{{ i18n.cv().main.label }}</a>
            <a href="inicio#escenas" class="btn btn-ghost" (click)="baja($event)">{{ t(text.ver) }}</a>
          </div>
        </div>
      </div>
    </section>

    <section class="escena" data-forma="campo">
      <div class="marco arriba">
        <div class="texto ancho">
          <h2>{{ t(text.punto) }}</h2>
          <p class="solo-ancho">{{ t(text.pagos) }}</p>
          <p class="solo-movil">{{ t(text.pagosMovil) }}</p>
        </div>
      </div>
    </section>

    @for (e of escenas; track e.forma) {
      <section class="escena" [id]="$first ? 'escenas' : null" [attr.data-forma]="e.forma">
        <div class="marco" [class.abajo]="e.abajo">
          <div class="texto" [class.ancho]="e.abajo">
            <h2>{{ t(e.titulo) }}</h2>
            @if (e.cifra) { <p class="cifra">{{ t(e.cifra) }}</p> }
            <p>{{ t(e.texto) }}</p>
            @if (e.nota) { <p class="nota">{{ t(e.nota) }}</p> }
            <div class="enlaces">
              @if (e.demo) {
                <a [href]="e.demo" target="_blank" rel="noopener" class="btn btn-solid">{{ t(text.demo) }}<span class="sr-only"> {{ t(e.titulo) }} {{ t(text.newTab) }}</span></a>
              }
              <a [routerLink]="['/proyectos', e.slug]" class="btn btn-ghost">{{ t(text.proyecto) }}<span class="sr-only">: {{ t(e.titulo) }}</span></a>
            </div>
          </div>
        </div>
      </section>
    }

    <section class="vida" data-forma="horizonte">
      <h2>{{ t(text.mas) }}</h2>
      <ul>
        @for (p of resto; track p.slug) {
          <li>
            <a [routerLink]="['/proyectos', p.slug]" class="linea">
              <span class="titulo">{{ t(p.name) }}</span>
              <span class="dato">{{ p.stack.slice(0, 3).join(', ') }}</span>
            </a>
          </li>
        }
      </ul>

      <h2 class="otra">{{ t(text.trayectoria) }}</h2>
      <ul>
        @for (h of hitos; track $index) {
          <li class="linea">
            <span class="titulo">{{ t(h.titulo) }}<small>{{ h.lugar }}</small></span>
            <span class="dato">{{ h.fecha }}</span>
          </li>
        }
      </ul>

      <div class="yo">
        <img src="avatar.webp" width="237" height="237" loading="lazy" [alt]="t(text.retrato)" class="avatar" />
        <p>{{ t(text.sobre) }}</p>
      </div>
    </section>

    <section class="fin" data-forma="punto">
      <h2>{{ t(text.hablamos) }}</h2>
      <a [href]="'mailto:' + site.email" class="correo">{{ site.email }}</a>
      <p>{{ t(site.seeking) }}</p>
    </section>
  `,
})
export default class Inicio implements OnDestroy {
  site = site;
  i18n = inject(I18n);
  t = this.i18n.t;
  sin3d = signal(false);
  private theme = inject(Theme);
  private host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private lienzo = viewChild.required<ElementRef<HTMLCanvasElement>>('lienzo');
  private motor: Motor | null = null;
  private destruido = false;

  text = {
    ...ui,
    rol: {
      es: 'Junior Data Engineer para banca. Busco prácticas o mi primer empleo en Madrid.',
      en: 'Junior Data Engineer for banking. Looking for an internship or my first job in Madrid.',
    },
    ver: { es: 'Ver proyectos', en: 'See projects' },
    punto: { es: 'Cada punto es un pago', en: 'Every dot is a payment' },
    pagos: {
      es: 'Hay 50.109 en pantalla, los mismos que analicé en mi proyecto de fraude: seis meses de compras de 1.000 clientes ficticios.',
      en: 'There are 50,109 on screen, the same ones I analysed in my fraud project: six months of purchases by 1,000 fictional customers.',
    },
    pagosMovil: {
      es: 'En el móvil ves la mitad de los 50.109 que analicé en mi proyecto de fraude: seis meses de compras de 1.000 clientes ficticios.',
      en: 'On a phone you see half of the 50,109 I analysed in my fraud project: six months of purchases by 1,000 fictional customers.',
    },
    demo: { es: 'Probar la demo', en: 'Try the demo' },
    proyecto: { es: 'Ver el proyecto', en: 'See the project' },
    mas: { es: 'Más proyectos', en: 'More projects' },
    trayectoria: { es: 'Trayectoria', en: 'Background' },
    retrato: { es: 'Retrato de Marcos', en: 'Portrait of Marcos' },
    sobre: {
      es: 'Me interesa la banca que no se ve: datos limpios, pagos que no se pierden y decisiones que se pueden explicar.',
      en: "I'm drawn to the side of banking nobody sees: clean data, payments that never get lost and decisions that can be explained.",
    },
    hablamos: { es: '¿Hablamos?', en: "Let's talk" },
  };

  escenas = (
    [
      {
        forma: 'capas',
        slug: 'banking-lakehouse',
        titulo: { es: 'Primero, limpiar', en: 'First, clean up' },
        cifra: { es: '746', en: '746' },
        texto: {
          es: 'filas sucias, apartadas en cuarentena con su motivo. Los pagos válidos pasan por tres capas: una copia fiel, una versión limpia y unas tablas listas para analizar.',
          en: 'bad rows, set aside in quarantine with a reason. Valid payments go through three layers: a faithful copy, a clean version and tables ready for analysis.',
        },
        nota: { es: 'PySpark, Delta Lake, pytest', en: 'PySpark, Delta Lake, pytest' },
      },
      {
        forma: 'globo',
        slug: 'banking-lakehouse',
        titulo: { es: 'Después, encontrar el fraude', en: 'Then, find the fraud' },
        cifra: { es: '13/13', en: '13/13' },
        texto: {
          es: 'ataques detectados y el 99,9 % del dinero defraudado, frenado. La regla simple solo cazaba 4.',
          en: 'attacks detected and 99.9% of the stolen money stopped. The simple rule caught only 4.',
        },
        nota: {
          es: 'Límites: datos sintéticos, y de cada 100 alertas 43 son fraude de verdad.',
          en: 'Limits: synthetic data, and 43 out of every 100 alerts are real fraud.',
        },
      },
      {
        forma: 'anillo',
        slug: 'credit-scoring',
        titulo: { es: 'Un crédito que se explica', en: 'Credit that explains itself' },
        cifra: { es: '77 %', en: '77%' },
        texto: {
          es: 'de los impagos se evitarían revisando al 47 % de los clientes. Y cada decisión llega con sus motivos en lenguaje claro.',
          en: 'of defaults would be avoided by reviewing 47% of customers. And every decision comes with its reasons in plain language.',
        },
        nota: { es: 'LightGBM, SHAP, scikit-learn', en: 'LightGBM, SHAP, scikit-learn' },
      },
      {
        forma: 'rio',
        slug: 'pagos-tarjeta',
        abajo: true,
        titulo: { es: 'Pagos en tiempo real, 0 perdidos', en: 'Real-time payments, 0 lost' },
        texto: {
          es: 'Probado con 102.000 mensajes, también al matar el programa que los guarda en mitad del tráfico.',
          en: 'Tested with 102,000 messages, even when the program that stores them is killed mid-traffic.',
        },
        nota: { es: 'Kafka, HDFS, Hive, Docker', en: 'Kafka, HDFS, Hive, Docker' },
      },
      {
        forma: 'ley',
        slug: 'rag-pdfs',
        titulo: { es: 'Una IA que cita la ley', en: 'An AI that cites the law' },
        texto: {
          es: 'Pregunta al Estatuto de los Trabajadores y responde con el artículo y la página exacta del BOE. Si no está en la ley, lo dice en lugar de inventar.',
          en: "Ask the Spanish Workers' Statute and it answers with the exact article and page. If the law doesn't cover it, it says so instead of making things up.",
        },
        nota: { es: 'LangChain, ChromaDB, BM25, Gemini', en: 'LangChain, ChromaDB, BM25, Gemini' },
      },
    ] as Escena[]
  ).map((e) => ({ ...e, demo: e.forma === 'capas' ? undefined : projects.find((p) => p.slug === e.slug)?.demo }));

  resto = projects.filter((p) => !this.escenas.some((e) => e.slug === p.slug));
  hitos = [
    { titulo: site.education[0].title, lugar: site.education[0].center, fecha: site.education[0].period },
    { titulo: site.experience[0].title, lugar: site.experience[0].company, fecha: site.experience[0].period },
    { titulo: site.education[1].title, lugar: site.education[1].center, fecha: site.education[1].period },
  ];

  constructor() {
    afterNextRender(async () => {
      // El nombre se dibuja con la letra Archivo: se espera a que cargue, como mucho 1,5 s
      await Promise.race([
        document.fonts.load('800 100px Archivo', site.name).catch(() => []),
        new Promise((r) => setTimeout(r, 1500)),
      ]);
      if (this.destruido) return;
      this.motor = particulas({
        lienzo: this.lienzo().nativeElement,
        secciones: [...this.host.querySelectorAll<HTMLElement>('[data-forma]')],
        nombre: site.name,
        oscuro: () => this.theme.dark(),
      });
      this.sin3d.set(!this.motor);
    });
  }

  baja(e: Event) {
    e.preventDefault();
    const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('escenas')?.scrollIntoView({ behavior: calma ? 'auto' : 'smooth' });
  }

  ngOnDestroy() {
    this.destruido = true;
    this.motor?.para();
  }
}
