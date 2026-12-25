import { Component, ElementRef, OnDestroy, ViewEncapsulation, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n, ui } from '../../core/i18n';
import { Theme } from '../../core/theme';
import { Caso, Pago, ataques, compras, enganan, viajes } from '../../data/caza';

// Juego del Lab: caen clientes con sus tres últimos pagos y hay que bloquear las tarjetas robadas.
// El marcador compara al jugador con las reglas reales de banking-lakehouse-pyspark (src/app/data/caza.ts).

const CLIENTES = 15;
const ATAQUES = 8;
const VIDA = 4.1; // segundos que tarda una tarjeta en llegar abajo
const CADA = (15 - VIDA) / (CLIENTES - 1); // entre una tarjeta y la siguiente, para que todo dure 15 segundos

interface Carta extends Caso { tocada: boolean; pasada: boolean }
interface Viva { c: Carta; el: HTMLButtonElement; i: number; t0: number; fin: number; x: number; y: number; w: number }
interface Chispa { x: number; y: number; vx: number; vy: number; l: number }

function baraja<T>(a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

@Component({
  selector: 'app-caza',
  imports: [RouterLink],
  encapsulation: ViewEncapsulation.None, // las tarjetas se crean a mano y también necesitan estos estilos
  template: `
    <section #raiz class="caza" aria-labelledby="caza-t">
      <h2 id="caza-t" class="max-w-[17ch] text-[clamp(1.75rem,5vw,3rem)]">{{ t(tx.titulo) }}</h2>
      <p class="lead mt-4 max-w-2xl">{{ t(tx.lead) }}</p>

      <div [hidden]="fase() === 'fin'">
        <div class="caza-hud">
          <div><span>{{ t(tx.tu) }}</span><b class="impact">{{ cazados() }}</b></div>
          <div><span>{{ t(tx.algo) }}</span><b class="impact">{{ delAlgoritmo() }}</b></div>
          <div><span>{{ t(tx.falsas) }}</span><b class="impact">{{ falsas() }}</b></div>
          <div><span>{{ t(tx.seg) }}</span><b class="impact">{{ quedan() }}</b></div>
        </div>
        <div #pista class="caza-pista">
          <canvas #lienzo aria-hidden="true"></canvas>
          @if (fase() === 'espera') {
            <div class="caza-intro">
              <p>{{ t(tx.ojo) }}</p>
              <button type="button" class="btn btn-solid" (click)="empezar()">{{ t(tx.empezar) }}</button>
            </div>
          } @else if (fase() === 'cuenta') {
            <div class="caza-intro"><b class="impact caza-321">{{ cuenta() }}</b></div>
          }
        </div>
        <p class="caza-aviso" role="status">{{ aviso() }}</p>
      </div>

      @if (fase() === 'fin') {
        <div #final tabindex="-1" class="caza-fin">
          <h3 class="caza-veredicto">{{ veredicto() }}</h3>
          <table>
            <thead>
              <tr>
                <td></td>
                <th scope="col">{{ t(tx.tu) }}</th>
                <th scope="col">{{ t(tx.algo) }}</th>
                <th scope="col">{{ t(tx.simple) }}</th>
              </tr>
            </thead>
            <tbody>
              @for (f of filas(); track $index) {
                <tr><th scope="row">{{ f[0] }}</th><td>{{ f[1] }}</td><td>{{ f[2] }}</td><td>{{ f[3] }}</td></tr>
              }
            </tbody>
          </table>
          <div class="mt-7 flex flex-wrap gap-3">
            <button type="button" class="btn btn-solid" (click)="empezar()">{{ t(tx.otra) }}</button>
            <button type="button" class="btn btn-ghost" (click)="copiar()">{{ t(copia()) }}</button>
            <a class="btn btn-ghost" href="https://fraude-lakehouse-marcos.streamlit.app/" target="_blank" rel="noopener">{{ t(tx.demo) }}<span class="sr-only"> {{ t(nueva) }}</span></a>
            <a class="btn btn-ghost" routerLink="/proyectos/banking-lakehouse">{{ t(tx.proyecto) }}</a>
          </div>
          <h3 class="mt-12 text-2xl">{{ t(tx.claves) }}</h3>
          <p class="mt-2 max-w-2xl text-muted">{{ t(tx.orden) }}</p>
          <ul class="caza-lista">
            @for (c of fraudes(); track c.c) {
              <li><b>{{ t(tx.cliente) }} {{ c.c }}<span>{{ t(c.tocada ? tx.cazado : tx.colado) }}</span></b>{{ clave(c) }}</li>
            }
          </ul>
          <h3 class="mt-12 text-2xl">{{ t(tx.parecian) }}</h3>
          <ul class="caza-lista">
            @for (c of honrados(); track c.c) {
              <li><b>{{ t(tx.cliente) }} {{ c.c }}<span>{{ t(c.tocada ? tx.bloqueado : tx.pasado) }}</span></b>{{ clave(c) }}</li>
            }
          </ul>
          <p class="mt-10 max-w-2xl text-[0.9375rem] text-muted">{{ t(tx.nota) }}</p>
        </div>
      }
    </section>
  `,
  styles: `
    .caza { scroll-margin-top: 5rem; }
    .caza-hud { display: flex; align-items: end; gap: clamp(1rem, 5vw, 3.5rem); margin: 1.75rem 0 0.75rem; }
    .caza-hud div { display: flex; flex-direction: column; gap: 0.25rem; }
    .caza-hud span { font-size: 0.875rem; line-height: 1.2; color: var(--muted); }
    .caza-hud b { font-size: clamp(1.6rem, 5vw, 2.4rem); }
    .caza-hud div:last-child { margin-left: auto; text-align: right; }
    .caza-pista { position: relative; height: min(66svh, 640px); min-height: 470px; overflow: hidden; border-block: 1px solid var(--line); background: var(--bg); }
    .caza-pista canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
    .caza-intro { position: absolute; inset: 0; z-index: 3; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1.25rem; padding: 1rem; text-align: center; }
    .caza-intro p { max-width: 26rem; background: var(--bg); padding: 0.25rem 0.5rem; }
    .caza-321 { font-size: clamp(5rem, 20vw, 10rem); }
    .caza-aviso { min-height: 3.2rem; padding-top: 0.7rem; color: var(--muted); }

    .caza-c { position: absolute; top: 0; left: 0; display: flex; flex-direction: column; justify-content: space-between; height: 150px; padding: 0.7rem 0.85rem; border: 1px solid var(--control); border-radius: 14px; background: var(--card); color: var(--fg); text-align: left; cursor: pointer; will-change: transform; }
    @media (hover: hover) { .caza-c:hover { border-color: var(--fg); box-shadow: 0 0 0 1px var(--fg); } }
    .caza-c b { display: flex; justify-content: space-between; gap: 0.5rem; font-size: 0.875rem; font-weight: 600; line-height: 1.3; }
    .caza-c i { font-style: normal; font-weight: 400; color: var(--muted); }
    .caza-c > span { display: flex; justify-content: space-between; align-items: baseline; gap: 0.5rem; font-size: 0.875rem; line-height: 1.3; color: var(--muted); }
    .caza-c em { overflow: hidden; font-style: normal; white-space: nowrap; text-overflow: ellipsis; }
    .caza-c strong { flex: none; font-weight: 600; font-variant-numeric: tabular-nums; color: var(--fg); }
    .caza-c > span:last-child { color: var(--fg); }
    .caza-c > span:last-child strong { font-size: 1.125rem; font-weight: 700; }
    .caza-c.si, .caza-c.no { align-items: center; justify-content: center; gap: 0.35rem; text-align: center; cursor: default; transition: opacity 300ms ease 600ms; }
    .caza-c.si { border-color: var(--fg); background: var(--fg); color: var(--bg); }
    .caza-c.no { border: 2px dashed var(--control); background: var(--bg); }
    .caza-c.si > *, .caza-c.no > * { color: inherit !important; font-size: 0.875rem !important; }
    .caza-c.si b, .caza-c.no b { font-family: var(--font-display); font-stretch: 118%; font-size: 1.35rem !important; letter-spacing: -0.02em; }

    /* Con una sola columna (móvil) la tarjeta solo lleva los tres pagos: así caben sin pisarse */
    .una .caza-c { height: 92px; padding: 0.5rem 0.85rem; }
    .una .caza-c:not(.si, .no) b { display: none; }

    .caza-fin { padding-top: 2.5rem; outline: none; }
    .caza-fin h3 { font-family: var(--font-display); font-stretch: 118%; font-weight: 700; letter-spacing: -0.025em; }
    .caza-veredicto { max-width: 16ch; font-size: clamp(1.9rem, 6vw, 4rem); line-height: 1.02; }
    .caza table { width: 100%; max-width: 60rem; margin-top: 2rem; border-collapse: collapse; table-layout: fixed; }
    .caza th { padding: 0.8rem 0.6rem 0.8rem 0; text-align: left; line-height: 1.2; }
    .caza thead th { font-weight: 600; vertical-align: bottom; }
    .caza tbody tr { border-top: 1px solid var(--line); }
    .caza tbody th { font-weight: 400; color: var(--muted); }
    .caza tbody td { padding: 0.8rem 0.35rem 0.8rem 0; font-family: var(--font-display); font-stretch: 110%; font-weight: 700; font-size: clamp(1rem, 3.6vw, 2.25rem); line-height: 1; letter-spacing: -0.03em; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .caza tbody td:nth-child(n + 3) { color: var(--muted); }
    @media (max-width: 560px) { .caza th { font-size: 0.8125rem; padding-right: 0.35rem; } .caza tbody td { font-stretch: 100%; } }
    .caza-lista { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 21rem), 1fr)); gap: 0 2.5rem; margin-top: 1rem; }
    .caza-lista li { padding: 0.85rem 0; border-top: 1px solid var(--line); }
    .caza-lista b { display: flex; justify-content: space-between; gap: 1rem; font-weight: 600; }
    .caza-lista span { font-weight: 400; color: var(--muted); }
  `,
})
export class Caza implements OnDestroy {
  private i18n = inject(I18n);
  private theme = inject(Theme);
  t = this.i18n.t;
  nueva = ui.newTab;

  private raiz = viewChild.required<ElementRef<HTMLElement>>('raiz');
  private pista = viewChild.required<ElementRef<HTMLElement>>('pista');
  private lienzo = viewChild.required<ElementRef<HTMLCanvasElement>>('lienzo');
  private final = viewChild<ElementRef<HTMLElement>>('final');

  fase = signal<'espera' | 'cuenta' | 'juego' | 'fin'>('espera');
  cuenta = signal(3);
  quedan = signal(15);
  aviso = signal('');
  private mazo = signal<Carta[]>([]);

  fraudes = computed(() => this.mazo().filter((c) => c.f).sort((a, b) => +a.tocada - +b.tocada || b.tot! - a.tot!));
  honrados = computed(() => this.mazo().filter((c) => !c.f).sort((a, b) => +b.tocada - +a.tocada));
  cazados = computed(() => this.fraudes().filter((c) => c.tocada).length);
  falsas = computed(() => this.honrados().filter((c) => c.tocada).length);
  // Mis reglas detectan los 13 ataques: suma en cuanto el ataque se resuelve, para no dar pistas
  delAlgoritmo = computed(() => this.fraudes().filter((c) => c.tocada || c.pasada).length);
  private falsasAlgoritmo = computed(() => this.honrados().filter((c) => c.r).length);

  veredicto = computed(() => {
    const d = ATAQUES - this.cazados();
    const f = this.falsas() - this.falsasAlgoritmo();
    if (d === 0 && f < 0) return this.t(this.tx.ganas);
    if (d === 0 && f === 0) return this.t(this.tx.empate);
    if (d === 0) return this.t(this.tx.pasado4);
    if (d === 1) return this.t(this.tx.porUno);
    return this.t({ es: `Mi algoritmo te gana por ${d} ataques.`, en: `My algorithm beats you by ${d} attacks.` });
  });

  filas = computed(() => {
    const F = this.fraudes();
    const suma = (a: Carta[], k: 'e' | 'ne' | 'nb') => a.reduce((s, c) => s + (c[k] ?? 0), 0);
    const de = (n: number) => `${n}/${ATAQUES}`;
    return [
      [this.t(this.tx.atq), de(this.cazados()), de(ATAQUES), de(suma(F, 'nb'))],
      [this.t(this.tx.falsas), this.falsas(), this.falsasAlgoritmo(), this.honrados().filter((c) => c.n).length],
      [this.t(this.tx.dinero), this.eur(suma(F.filter((c) => c.tocada), 'e'), 0), this.eur(suma(F, 'e'), 0), this.eur(suma(F, 'ne'), 0)],
    ];
  });

  tx = {
    titulo: { es: '¿Cazas el fraude antes que mi algoritmo?', en: 'Can you spot the fraud before my algorithm?' },
    lead: {
      es: 'Cada tarjeta es un cliente con sus tres últimos pagos. Tienes 15 segundos para tocar las que creas robadas. Hay 8 ataques entre 15 clientes.',
      en: 'Each card is a customer with their last three payments. You have 15 seconds to tap the ones you think are stolen. There are 8 attacks among 15 customers.',
    },
    ojo: {
      es: 'Ojo: un pago grande en el extranjero no siempre es un robo. A veces es solo un hotel.',
      en: "Careful: a big payment abroad isn't always theft. Sometimes it's just a hotel.",
    },
    empezar: { es: 'Empezar', en: 'Start' },
    tu: { es: 'Tú', en: 'You' },
    algo: { es: 'Mi algoritmo', en: 'My algorithm' },
    simple: { es: 'Regla simple (más de 900 €)', en: 'Simple rule (over €900)' },
    falsas: { es: 'Falsas alarmas', en: 'False alarms' },
    seg: { es: 'Segundos', en: 'Seconds' },
    atq: { es: 'Ataques cazados', en: 'Attacks caught' },
    dinero: { es: 'Dinero salvado', en: 'Money saved' },
    ganas: { es: 'Has ganado a mi algoritmo.', en: 'You beat my algorithm.' },
    empate: { es: 'Empate con mi algoritmo.', en: 'A draw with my algorithm.' },
    pasado4: { es: 'Los has cazado todos, pero con más falsas alarmas.', en: 'You caught them all, but with more false alarms.' },
    porUno: { es: 'Te ha ganado por un solo ataque.', en: 'It beat you by just one attack.' },
    otra: { es: 'Jugar otra vez', en: 'Play again' },
    copiar: { es: 'Copiar resultado', en: 'Copy result' },
    copiado: { es: 'Copiado', en: 'Copied' },
    noCopia: { es: 'No se ha podido copiar', en: "Couldn't copy" },
    demo: { es: 'Probar la demo', en: 'Try the demo' },
    proyecto: { es: 'Ver el proyecto', en: 'See the project' },
    claves: { es: 'Qué delataba a cada ataque', en: 'What gave each attack away' },
    orden: {
      es: 'El importe no basta. La pista está en el orden: primero prueban la tarjeta con pagos mínimos y, si funciona, van a por el dinero.',
      en: 'The amount is not enough. The clue is the order: first they test the card with tiny payments and, if it works, they go for the money.',
    },
    parecian: { es: 'Los que no eran fraude', en: 'The ones that were not fraud' },
    cliente: { es: 'Cliente', en: 'Customer' },
    cazado: { es: 'Cazado', en: 'Caught' },
    colado: { es: 'Se te coló', en: 'Got past you' },
    bloqueado: { es: 'Lo bloqueaste', en: 'You blocked it' },
    pasado: { es: 'Lo dejaste pasar', en: 'You let it through' },
    parado: { es: 'Fraude parado', en: 'Fraud stopped' },
    alarma: { es: 'Falsa alarma', en: 'False alarm' },
    honrado: { es: 'Era un cliente honrado', en: 'It was an honest customer' },
    nota: {
      es: 'Los datos son sintéticos: salen de los 50.109 pagos de mi proyecto de fraude. Cada partida elige 8 de sus 13 ataques y 7 clientes honrados, dos de ellos entre los que engañan a mis reglas. En el conjunto completo, mis reglas cazan los 13 ataques, pero de cada 100 alertas solo 43 son pagos fraudulentos.',
      en: 'The data is synthetic: it comes from the 50,109 payments in my fraud project. Each game picks 8 of its 13 attacks and 7 honest customers, two of them among those that fool my rules. On the full dataset my rules catch all 13 attacks, but only 43 out of every 100 alerts are fraudulent payments.',
    },
  };
  copia = signal(this.tx.copiar);

  // ---------- Animación ----------
  private quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private vida = this.quieto ? CADA * 4.9 : VIDA; // sin movimiento hay al menos 5 huecos fijos: no pueden solaparse
  private g: CanvasRenderingContext2D | null = null;
  private W = 0;
  private A = 0;
  private carriles = 1;
  private alto = 150; // alto de la tarjeta, igual que en el CSS
  private vivas: Viva[] = [];
  private chispas: Chispa[] = [];
  private puntos = Array.from({ length: 420 }, () => ({ x: Math.random(), y: Math.random(), v: 0.02 + Math.random() * 0.07, r: Math.random() < 0.12 ? 2.2 : 1.3 }));
  private sig = 0;
  private reloj = 0;
  private antes = 0;
  private raf = 0;
  private espera: ReturnType<typeof setTimeout> | undefined;
  private ro = new ResizeObserver(() => this.medir());

  constructor() {
    afterNextRender(() => {
      this.g = this.lienzo().nativeElement.getContext('2d');
      this.ro.observe(this.pista().nativeElement);
      this.raf = requestAnimationFrame(this.paso);
    });
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.raf);
    clearTimeout(this.espera);
    this.ro.disconnect();
  }

  empezar() {
    const honrados: Caso[] = [];
    // Un mismo cliente puede estar en varias listas: solo sale una vez por partida
    const elige = (lista: Caso[], n: number) =>
      honrados.push(...baraja(lista).filter((c) => !honrados.some((h) => h.c === c.c)).filter((c, i, a) => a.findIndex((x) => x.c === c.c) === i).slice(0, n));
    elige(enganan, 2);
    elige(viajes, 3);
    elige(compras, 2);
    this.mazo.set(baraja([...baraja(ataques).slice(0, ATAQUES), ...honrados]).map((c) => ({ ...c, tocada: false, pasada: false })));
    this.orden = this.mazo();
    this.sig = this.reloj = 0;
    this.aviso.set('');
    this.quedan.set(Math.round(this.total()));
    this.cuenta.set(3);
    this.fase.set('cuenta');
    setTimeout(() => this.pista().nativeElement.scrollIntoView({ block: 'center', behavior: this.quieto ? 'auto' : 'smooth' }));
    const tic = () => {
      if (this.cuenta() > 1) {
        this.cuenta.update((n) => n - 1);
        this.espera = setTimeout(tic, 650);
      } else this.fase.set('juego');
    };
    this.espera = setTimeout(tic, 650);
  }
  private orden: Carta[] = [];
  private total = () => (this.orden.length - 1) * CADA + this.vida;

  private medir() {
    const p = this.pista().nativeElement;
    const c = this.lienzo().nativeElement;
    if (!p.clientWidth || !this.g) return;
    this.W = p.clientWidth;
    this.A = p.clientHeight;
    this.carriles = this.W >= 900 ? 3 : this.W >= 600 ? 2 : 1;
    this.alto = this.carriles === 1 ? 92 : 150;
    p.classList.toggle('una', this.carriles === 1);
    const d = Math.min(devicePixelRatio || 1, 2);
    c.width = this.W * d;
    c.height = this.A * d;
    this.g.setTransform(d, 0, 0, d, 0, 0);
    this.vivas.forEach((v) => this.colocar(v));
  }

  private colocar(v: Viva) {
    const n = this.carriles;
    v.w = Math.min(330, (this.W - 16 * (n - 1)) / n);
    v.x = n > 1 ? ((this.W - v.w) / (n - 1)) * (v.i % n) : (this.W - v.w) / 2;
    v.el.style.width = `${v.w}px`;
  }

  private hueco(i: number) {
    const filas = this.carriles === 1 ? 5 : 3;
    return ((Math.floor(i / this.carriles) % filas) * (this.A - this.alto)) / (filas - 1);
  }

  private crear(c: Carta, i: number) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'caza-c';
    const ps = c.p.slice(-3);
    const cliente = `${this.t(this.tx.cliente)} ${c.c}`;
    const media = c.m ? `${this.t({ es: 'media', en: 'average' })} ${this.eur(c.m, 0)}` : '';
    // Todo sale de src/app/data/caza.ts, sin texto de fuera
    el.innerHTML =
      `<b>${cliente}<i>${media}</i></b>` +
      ps.map((p, k) => `<span><em>${k < 2 ? this.hace(p[3]) : this.t({ es: 'Ahora', en: 'Now' })} · ${this.sitio(ps, k)}</em><strong>${this.eur(p[2])}</strong></span>`).join('');
    el.setAttribute('aria-label', `${this.t({ es: 'Bloquear', en: 'Block' })}: ${cliente}. ${ps.map((p, k) => `${this.sitio(ps, k)} ${this.eur(p[2])}`).join('; ')}`);
    const v: Viva = { c, el, i, t0: this.reloj, fin: 0, x: 0, y: -this.alto, w: 0 };
    this.colocar(v);
    el.addEventListener('click', () => this.tocar(v));
    this.pista().nativeElement.appendChild(el);
    this.vivas.push(v);
  }

  private marcar(c: Carta, cambio: Partial<Carta>) {
    this.mazo.update((m) => m.map((x) => (x.c === c.c && x.f === c.f ? { ...x, ...cambio } : x)));
  }

  private tocar(v: Viva) {
    if (this.fase() !== 'juego' || v.fin) return;
    v.fin = this.reloj || 0.001;
    this.marcar(v.c, { tocada: true });
    const f = !!v.c.f;
    const titulo = this.t(f ? this.tx.parado : this.tx.alarma);
    const detalle = f ? this.t({ es: `${this.eur(v.c.e!)} a salvo`, en: `${this.eur(v.c.e!)} saved` }) : this.t(this.tx.honrado);
    v.el.className = `caza-c ${f ? 'si' : 'no'}`;
    v.el.innerHTML = `<b>${titulo}</b><span>${detalle}</span>`;
    v.el.setAttribute('aria-disabled', 'true');
    v.el.setAttribute('aria-label', `${titulo}. ${detalle}`);
    v.el.style.opacity = '1';
    requestAnimationFrame(() => requestAnimationFrame(() => (v.el.style.opacity = '0')));
    this.aviso.set(`${titulo}. ${detalle}.`);
    if (f && !this.quieto)
      for (let i = 0; i < 90; i++) {
        const a = Math.random() * 6.28;
        const s = 60 + Math.random() * 340;
        this.chispas.push({ x: v.x + Math.random() * v.w, y: v.y + Math.random() * this.alto, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 1 });
      }
  }

  private paso = (ms: number) => {
    this.raf = requestAnimationFrame(this.paso);
    const dt = Math.min(0.05, (ms - this.antes) / 1000 || 0);
    this.antes = ms;
    const g = this.g;
    if (!g || this.fase() === 'fin') return;
    const jugando = this.fase() === 'juego';
    g.clearRect(0, 0, this.W, this.A);
    g.fillStyle = this.theme.dark() ? '#f5f5f7' : '#1d1d1f';
    g.globalAlpha = 0.35;
    for (const p of this.puntos) {
      if (!this.quieto) p.y = (p.y + p.v * dt * (jugando ? 1.8 : 1)) % 1;
      g.fillRect(p.x * this.W, p.y * this.A, p.r, p.r);
    }
    this.chispas = this.chispas.filter((p) => (p.l -= dt * 1.3) > 0);
    for (const p of this.chispas) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 300 * dt;
      g.globalAlpha = p.l;
      g.fillRect(p.x, p.y, 2.6, 2.6);
    }
    if (!jugando) return;

    this.reloj += dt;
    while (this.sig < this.orden.length && this.reloj >= this.sig * CADA) this.crear(this.orden[this.sig], this.sig++);
    this.vivas = this.vivas.filter((v) => {
      const k = (this.reloj - v.t0) / this.vida;
      if (v.fin ? this.reloj - v.fin > 0.95 : k >= 1) {
        if (!v.fin) {
          this.marcar(v.c, { pasada: true });
          if (v.c.f) this.aviso.set(this.t({ es: `Se te ha colado uno: cliente ${v.c.c}, ${this.eur(v.c.tot!)}.`, en: `One got past you: customer ${v.c.c}, ${this.eur(v.c.tot!)}.` }));
        }
        // Con teclado, el foco pasa a la siguiente tarjeta en lugar de perderse
        if (document.activeElement === v.el) this.vivas.find((o) => o !== v && !o.fin && o.el.isConnected)?.el.focus({ preventScroll: true });
        v.el.remove();
        return false;
      }
      // Las tocadas siguen cayendo: si se pararan, la siguiente se les echaría encima
      v.y = this.quieto ? this.hueco(v.i) : -this.alto + k * (this.A + this.alto);
      v.el.style.transform = `translate(${v.x}px, ${v.y}px)`;
      return true;
    });
    this.quedan.set(Math.max(0, Math.ceil(this.total() - this.reloj)));
    if (this.sig === this.orden.length && !this.vivas.length) this.acabar();
  };

  private acabar() {
    this.fase.set('fin');
    setTimeout(() => {
      this.final()?.nativeElement.focus({ preventScroll: true });
      this.raiz().nativeElement.scrollIntoView({ block: 'start', behavior: this.quieto ? 'auto' : 'smooth' });
    });
  }

  async copiar() {
    const url = 'https://mmartinezvaras.github.io/lab/';
    const [a, f, g] = [this.cazados(), this.falsas(), this.falsasAlgoritmo()];
    try {
      await navigator.clipboard.writeText(
        this.t({
          es: `Fraudes cazados: ${a} de ${ATAQUES}. Falsas alarmas: ${f}. El algoritmo de Marcos: ${ATAQUES} de ${ATAQUES}, con ${g}. ¿Le ganas? ${url}`,
          en: `Frauds caught: ${a} of ${ATAQUES}. False alarms: ${f}. Marcos's algorithm: ${ATAQUES} of ${ATAQUES}, with ${g}. Can you beat it? ${url}`,
        })
      );
      this.copia.set(this.tx.copiado);
    } catch {
      this.copia.set(this.tx.noCopia);
    }
    setTimeout(() => this.copia.set(this.tx.copiar), 1800);
  }

  // ---------- Textos ----------
  private eur(n: number, d = 2) {
    const en = this.i18n.lang() === 'en';
    const s = n.toLocaleString(en ? 'en-GB' : 'es-ES', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' } as unknown as Intl.NumberFormatOptions);
    return en ? `€${s}` : `${s}\u00a0€`;
  }

  private tiempo(s: number) {
    if (s < 60) return `${s} s`;
    if (s < 3600) return `${Math.round(s / 60)} min`;
    if (s < 86400) return `${Math.round(s / 3600)} h`;
    const d = Math.round(s / 86400);
    return this.t(d === 1 ? { es: '1 día', en: '1 day' } : { es: `${d} días`, en: `${d} days` });
  }
  private hace = (s: number) => this.t({ es: `${this.tiempo(s)} antes`, en: `${this.tiempo(s)} earlier` });

  // No se dice qué país es: las reglas solo miran si es extranjero y si cambia
  private sitio(ps: Pago[], k: number) {
    const p = ps[k];
    const donde =
      p[0] === 'ES'
        ? { es: 'España', en: 'Spain' }
        : ps.slice(0, k).some((q) => q[0] !== 'ES' && q[0] !== p[0])
          ? { es: 'Otro país', en: 'Other country' }
          : { es: 'Extranjero', en: 'Abroad' };
    const como =
      p[4] === 'w' ? { es: 'cajero', en: 'ATM' }
      : p[4] === 'd' ? { es: 'ingreso', en: 'deposit' }
      : p[4] === 't' ? { es: 'transferencia', en: 'transfer' }
      : p[1] === 'online' ? { es: 'online', en: 'online' }
      : { es: 'tienda', en: 'shop' };
    return `${this.t(donde)}, ${this.t(como)}`;
  }

  clave(c: Carta): string {
    const u = this.eur(c.p[c.p.length - 1][2]);
    if (c.f) {
      const minis = c.p.filter((x) => x[2] < 5 && x[0] !== 'ES');
      const n = minis.length;
      if (c.p[c.p.length - 1][2] < 5) {
        const min = Math.ceil(minis[0][3] / 60);
        return this.t({
          es: `${n} pagos de menos de 3 € en el extranjero en ${min} minutos. Estaban probando la tarjeta.`,
          en: `${n} payments under €3 abroad within ${min} minutes. They were testing the card.`,
        });
      }
      const q = this.tiempo(c.p[c.p.length - 2][3]);
      const h = c.r.includes('h');
      return this.t({
        es: `${n === 1 ? 'Un pago' : n + ' pagos'} de menos de 3 € y, ${q} después, ${u}${h ? ' desde otro país' : ''}.`,
        en: `${n === 1 ? 'One payment' : n + ' payments'} under €3 and, ${q} later, ${u}${h ? ' from another country' : ''}.`,
      });
    }
    if (c.r.includes('t'))
      return this.t({
        es: `Un cobro pequeño y luego ${u}: la tienda comprobaba la tarjeta antes de cobrar. A mi algoritmo también le engaña.`,
        en: `A small charge and then ${u}: the shop was checking the card before charging. It fools my algorithm too.`,
      });
    if (c.r)
      return this.t({
        es: 'Varias compras online seguidas en el extranjero. A mi algoritmo también le engaña.',
        en: 'Several online purchases abroad in a row. It fools my algorithm too.',
      });
    if (c.n)
      return this.t({
        es: `${u} en el extranjero, sin pagos de prueba antes. La regla simple salta; mi algoritmo, no.`,
        en: `${u} abroad, with no test payments before. The simple rule goes off; my algorithm doesn't.`,
      });
    return this.t({ es: `${u} de golpe, sin nada raro antes. Una compra grande y ya está.`, en: `${u} in one go, with nothing odd before. Just a big purchase.` });
  }
}
