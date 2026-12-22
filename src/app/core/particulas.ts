// Motor de los puntos. En la portada (uno por pago) cambian de forma al hacer scroll;
// en las páginas interiores forman una sola figura junto al título (ver core/ui/fondo.ts).
// WebGL a pelo, sin librerías. Las cifras salen del README de banking-lakehouse-pyspark:
// 50.109 pagos válidos y, aparte, 746 filas en cuarentena, que solo se ven en la escena de limpieza.

export const PAGOS = 50109;
const SUCIAS = 746;
const ATAQUES = 13;
const TOTAL = PAGOS + SUCIAS;

export type Forma = 'nombre' | 'campo' | 'capas' | 'globo' | 'anillo' | 'rio' | 'ley' | 'horizonte' | 'punto' | 'nueve';
type Punto = number[]; // x, y, z, brillo (más de 2 = punto destacado, con halo)

const az = Math.random;
const TAU = Math.PI * 2;
const gauss = () => (az() + az() + az() + az() - 2) * 0.7;

// Orden de los puntos: primero los 13 ataques, luego las 746 filas sucias y después el resto.
const esSucia = (i: number) => i >= ATAQUES && i < ATAQUES + SUCIAS;

function crea(f: (i: number) => Punto, verSucias = false): Float32Array {
  const a = new Float32Array(TOTAL * 4);
  for (let i = 0; i < TOTAL; i++) {
    a.set(f(i), i * 4);
    if (!verSucias && esSucia(i)) a[i * 4 + 3] = 0;
  }
  return a;
}

function esfera(r: number): [number, number, number] {
  const u = az() * 2 - 1;
  const t = az() * TAU;
  const s = Math.sqrt(1 - u * u);
  return [r * s * Math.cos(t), r * u, r * s * Math.sin(t)];
}

const nube = () => crea(() => [...esfera(1 + az() * 2.6), 0.3 + az() * 0.5]);

// Dibuja el nombre en un lienzo oculto y reparte los puntos por la tinta
function nombre(texto: string): Float32Array {
  const ancho = innerWidth / innerHeight;
  const p = texto.split(' ');
  const lineas = ancho < 1 ? p : [p.slice(0, 2).join(' '), p.slice(2).join(' ')];
  const c = document.createElement('canvas');
  const x = c.getContext('2d', { willReadFrequently: true });
  if (!x) return nube();
  const T = 150;
  c.width = 1800;
  c.height = T * lineas.length * 1.1;
  x.font = `800 expanded ${T}px Archivo, sans-serif`;
  let w = 0;
  lineas.forEach((l, i) => {
    x.fillText(l, 10, T * (0.88 + i * 0.98));
    w = Math.max(w, x.measureText(l).width);
  });
  const d = x.getImageData(0, 0, c.width, c.height).data;
  const px: number[] = [];
  for (let j = 0; j < c.height; j += 2)
    for (let i = 0; i < c.width; i += 2) if (d[(j * c.width + i) * 4 + 3] > 120) px.push(i - 10, j);
  const medio = 1.25 * ancho * 0.925;
  const k = Math.min((medio * 2) / w, 1.55 / c.height);
  const n = px.length / 2;
  return crea(() => {
    const q = Math.floor(az() * n) * 2;
    return [(px[q] + az() * 2) * k - medio, 0.86 - (px[q + 1] + az() * 2) * k, gauss() * 0.012, 0.72 + az() * 0.5];
  });
}

const terreno = (y: number, brillo: number, extra: number) => () =>
  crea(() => [(Math.floor(az() * 183) / 182 - 0.5) * 9, y, 1.9 - az() * 6.5, brillo + az() * extra]);

// Bronze (desordenada), Silver (en rejilla) y Gold (en bloques), con la cuarentena caída debajo
const capas = () =>
  crea((i) => {
    if (esSucia(i)) return [gauss() * 1.1, -1.12 - az() * 0.06, gauss() * 1.1, 1.25];
    const a = az() * 2 - 1;
    const b = az() * 2 - 1;
    if (i % 3 === 0) return [a, 0.72 + gauss() * 0.13, b, 0.6];
    if (i % 3 === 1) return [Math.round(a * 26) / 26, 0.06, Math.round(b * 26) / 26, 0.42];
    const bloque = (v: number) => -1 + Math.floor((v + 1) * 2.5) * 0.4 + 0.04 + az() * 0.32;
    return [bloque(a), -0.6 + az() * 0.06, bloque(b), 0.62];
  }, true);

// Una luz por ataque detectado
const globo = () =>
  crea((i) => {
    if (i < ATAQUES) {
      const u = 1 - ((i + 0.5) * 2) / ATAQUES;
      const t = i * 2.39996;
      const s = Math.sqrt(1 - u * u);
      return [1.06 * s * Math.cos(t), 1.06 * u, 1.06 * s * Math.sin(t), 3];
    }
    const lat = Math.round((Math.asin(az() * 2 - 1) / Math.PI + 0.5) * 46) / 46;
    const u = Math.sin((lat - 0.5) * Math.PI);
    const t = az() * TAU;
    const s = Math.sqrt(1 - u * u);
    const r = az() < 0.8 ? 1 : 0.98 - az() * 0.5;
    return [r * s * Math.cos(t), r * u, r * s * Math.sin(t), 0.2 + az() * 0.28];
  });

// El 77 % del anillo encendido: los impagos que se evitarían
const anillo = () =>
  crea(() => {
    const t = az();
    const a = Math.PI / 2 - t * TAU;
    const b = az() * TAU;
    const g = 0.24 * Math.sqrt(0.35 + az() * 0.65);
    const R = 0.82 + g * Math.cos(b);
    const hueco = (t > 0.765 && t < 0.785) || t > 0.99 ? 0.02 : 1;
    return [R * Math.cos(a), R * Math.sin(a), g * Math.sin(b), (t < 0.77 ? 0.55 + az() * 0.3 : 0.09 + az() * 0.06) * hueco];
  });

const rio = () => crea(() => [az(), gauss(), gauss(), 0.3 + az() * 0.6]);

// Un documento con una sola línea iluminada: la que cita la respuesta
function ley(): Float32Array {
  const renglones = Array.from({ length: 25 }, (_, i) => ({
    y: 0.84 - i * 0.07,
    largo: i % 7 === 6 ? 0.35 + az() * 0.3 : 0.9 + az() * 0.1,
    huecos: Array.from({ length: 5 }, () => az()),
  }));
  return crea((i) => {
    const hoja = i % 5 < 3 ? 0 : (i % 5) - 2;
    const ox = hoja * 0.16;
    const oz = -hoja * 0.34;
    const bajo = hoja ? 0.4 : 1;
    if (az() < 0.07) {
      const q = az() * 4;
      const e = (q % 1) * 2 - 1;
      const v = q < 1 ? [e * 0.72, 1] : q < 2 ? [e * 0.72, -1] : q < 3 ? [-0.72, e] : [0.72, e];
      return [v[0] + ox, v[1] + ox * 0.4, oz, 0.7 * bajo];
    }
    const cita = !hoja && az() < 0.13;
    const r = renglones[cita ? 10 : Math.floor(az() * 25)];
    let t = az() * r.largo;
    if (!cita && r.huecos.some((h) => Math.abs(h - t) < 0.012)) t += t > 0.1 ? -0.03 : 0.03;
    return [-0.6 + t * 1.2 + ox, r.y + (az() - 0.5) * (cita ? 0.05 : 0.026) + ox * 0.4, oz + (cita ? 0.05 : 0), (cita ? 1.5 : 0.36) * bajo];
  });
}

const punto = () => crea(() => [...esfera(0.17 * Math.cbrt(az())), 0.5]);

// Nueve esferas: los nueve proyectos
const nueve = () =>
  crea((i) => {
    const n = i % 9;
    const [x, y, z] = esfera(0.2 + az() * 0.04);
    return [((n % 3) - 1) * 0.68 + x, (Math.floor(n / 3) - 1) * 0.68 + y, z, 0.3 + az() * 0.4];
  });

const formas: Record<Exclude<Forma, 'nombre'>, () => Float32Array> = {
  campo: terreno(-0.62, 0.5, 0.7),
  capas,
  globo,
  anillo,
  rio,
  ley,
  horizonte: terreno(-0.95, 0.1, 0.25),
  punto,
  nueve,
};

// Movimiento y sitio de cada forma: [tipo, x, y, escala] en pantalla ancha y [x, y, escala] en estrecha
const modo: Record<Forma | 'nube', number[]> = {
  nube: [0, 0, 0, 1, 0, 0, 1],
  nombre: [0, 0, 0, 1, 0, 0, 1],
  campo: [1, 0, 0, 1, 0, 0.3, 1],
  capas: [2, 0.46, 0.02, 0.7, 0, 0.42, 0.42],
  globo: [3, 0.42, 0, 0.95, 0, 0.44, 0.5],
  anillo: [4, 0.42, 0, 0.95, 0, 0.44, 0.5],
  rio: [5, 0, 0.3, 1, 0, 0.42, 0.7],
  ley: [6, 0.42, 0, 0.92, 0, 0.44, 0.5],
  horizonte: [1, 0, 0, 1, 0, 0, 1],
  punto: [7, 0, 0.3, 1, 0, 0.3, 0.8],
  nueve: [6, 0.42, 0, 0.9, 0, 0.44, 0.5],
};

// En las páginas interiores el lienzo es la cabecera: a la derecha y centradas, salvo los paisajes
const sitioFondo = (f: Forma | 'nube'): number[] => {
  const m = modo[f];
  if (f === 'horizonte' || f === 'campo' || f === 'nube') return m;
  if (f === 'rio') return [5, 0, 0.05, 1.7, 0, 0, 1.1];
  if (f === 'punto') return [7, 0.55, 0, 3.4, 0.5, 0, 2.4];
  return [m[0], 0.56, 0, 0.92, 0.45, 0, 0.7];
};

const ajuste = (f: Forma | 'nube', bajo: number) => (['capas', 'globo', 'anillo', 'ley'].includes(f) ? 0.1 * bajo : 0);

const VERT = `
attribute vec4 aA,aB,aR; uniform float uT,uS,uAsp,uPx,uKA,uKB,uGiro; uniform vec3 uOA,uOB; uniform vec4 uM; varying float vB;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 sitio(vec4 p,float k){
  vec3 q=p.xyz;
  if(k>.5&&k<1.5){q.y+=.13*sin(q.x*1.7+uS*.6)+.1*sin(q.z*1.9-uS*.5+q.x)+.05*sin(q.x*5.+q.z*3.+uS);}
  else if(k<2.5&&k>1.5){q.xz*=rot(.75+uS*.09);q.yz*=rot(.5);}
  else if(k<3.5&&k>2.5){q.xz*=rot(uS*.16);q.xy*=rot(.3);q.yz*=rot(-.22);}
  else if(k<4.5&&k>3.5){q.xz*=rot(.42*sin(uS*.35));q.yz*=rot(-.18+.12*sin(uS*.28));}
  else if(k<5.5&&k>4.5){float s=fract(p.x+uS*(.025+.035*aR.w));float g=.09+.26*pow(abs(s-.5)*2.,1.6);float a=uS*.2+s*7.;
    vec2 o=rot(a)*vec2(p.y,p.z)*g*1.5;q=vec3((s-.5)*7.,.24*sin(s*8.+uS*.25)+o.x,.7*cos(s*5.)+o.y);}
  else if(k<6.5&&k>5.5){q.xz*=rot(-.38+.16*sin(uS*.3));q.yz*=rot(-.1);}
  else if(k>6.5){q*=1.+.07*sin(uS*1.4);}
  return q;}
vec4 proy(vec3 q,vec3 o){q*=o.z;float w=3.-q.z;return vec4(q.x*2.4/uAsp+o.x*w,q.y*2.4+o.y*w,0.,w);}
void main(){
  float t=clamp(uT*1.7-aR.x*.7,0.,1.);t=t*t*(3.-2.*t);
  vec4 a=proy(sitio(aA,uKA),uOA),b=proy(sitio(aB,uKB),uOB);
  vec4 p=vec4(mix(a.xy/a.w,b.xy/b.w,t),0.,mix(a.w,b.w,t));
  float lio=sin(3.14159*t)*uGiro;
  p.x+=lio*.2*sin(aR.y*6.283+p.y*3.+uS*.5)/max(uAsp,.6);p.y+=lio*.26*cos(aR.z*6.283+p.x*3.);
  vec2 d=(p.xy-uM.xy)*vec2(uAsp,1.);float f=exp(-dot(d,d)*22.)*uM.z;
  p.xy+=(normalize(d+1e-4)*.13+vec2(-d.y,d.x)*1.1)*f*(.5+aR.w)/vec2(uAsp,1.);
  p.xy+=.0025*vec2(sin(uS+aR.y*40.),cos(uS*.8+aR.z*40.));
  vB=mix(aA.w,aB.w,t);
  if(p.w<.15)vB=0.;
  float foco=smoothstep(2.,3.,vB);
  float tam=uPx*(.75+.8*aR.w)*3./max(p.w,.7)*(1.+f*.6);
  gl_PointSize=mix(tam,uPx*(24.+7.*sin(uS*2.+aR.y*30.)),foco);
  gl_Position=vec4(p.xy,0.,1.);}`;

// Alfa premultiplicado: tinta clara sobre negro o tinta oscura sobre blanco, según el tema
const FRAG = `
precision mediump float;varying float vB;uniform vec3 uTinta;
void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a;
  if(vB>2.)a=smoothstep(.26,.18,r)+.5*smoothstep(.09,0.,abs(r-.82))+.22*(1.-r);
  else a=vB*smoothstep(1.,.45,r);
  a=clamp(a,0.,1.);gl_FragColor=vec4(uTinta*a,a);}`;

export interface Opciones {
  lienzo: HTMLCanvasElement;
  secciones: HTMLElement[]; // cada una con data-forma
  nombre: string;
  oscuro: () => boolean;
  fondo?: boolean; // página interior: una sola forma, quieta en lo alto de la página
}

export interface Motor {
  para: () => void;
  cambia: (forma: Forma) => void; // solo con fondo: pasa a otra forma
}

/** Arranca la animación. Devuelve sus mandos, o null si no hay WebGL. */
export function particulas({ lienzo, secciones, nombre: texto, oscuro, fondo = false }: Opciones): Motor | null {
  const gl = lienzo.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const pr = gl.createProgram();
  for (const [tipo, fuente] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(tipo);
    if (!sh) return null;
    gl.shaderSource(sh, fuente);
    gl.compileShader(sh);
    gl.attachShader(pr, sh);
  }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const u = (n: string) => gl.getUniformLocation(pr, n);
  const U = { t: u('uT'), s: u('uS'), asp: u('uAsp'), px: u('uPx'), ka: u('uKA'), kb: u('uKB'), giro: u('uGiro'), oa: u('uOA'), ob: u('uOB'), m: u('uM'), tinta: u('uTinta') };
  const [lA, lB, lR] = ['aA', 'aB', 'aR'].map((n) => {
    const l = gl.getAttribLocation(pr, n);
    gl.enableVertexAttribArray(l);
    return l;
  });
  const sube = (datos: Float32Array, b: WebGLBuffer = gl.createBuffer()) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW);
    return b;
  };
  const une = (l: number, b: WebGLBuffer) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0);
  };

  const orden: (Forma | 'nube')[] = ['nube', ...secciones.map((s) => s.dataset['forma'] as Forma)];
  const buf = orden.map((f) => sube(f === 'nube' ? nube() : f === 'nombre' ? nombre(texto) : formas[f]()));
  const iNombre = orden.indexOf('nombre');
  une(lR, sube(crea(() => [az(), az(), az(), az()], true)));

  let W = 0;
  let H = 0;
  let dpr = 1;
  let estrecho = false;
  let topes: number[] = [];
  const mideTopes = () => (topes = secciones.map((s) => s.getBoundingClientRect().top + scrollY));
  const mide = () => {
    const w0 = W;
    const h0 = H;
    W = lienzo.clientWidth;
    H = lienzo.clientHeight;
    estrecho = W < 860;
    dpr = Math.min(devicePixelRatio || 1, estrecho ? 1.75 : 2);
    lienzo.width = W * dpr;
    lienzo.height = H * dpr;
    gl.viewport(0, 0, lienzo.width, lienzo.height);
    mideTopes();
    // El nombre depende de la proporción de la pantalla (no de la barra del navegador móvil)
    if (w0 && iNombre >= 0 && (w0 !== W || Math.abs(h0 - H) > 140)) sube(nombre(texto), buf[iNombre]);
  };
  mide();

  const fin = new AbortController();
  const o = { signal: fin.signal, passive: true };
  const ro = new ResizeObserver(mideTopes);
  ro.observe(document.body);
  // En las páginas interiores el alto del lienzo depende del texto de la cabecera
  const roLienzo = new ResizeObserver(() => {
    if (lienzo.clientWidth !== W || lienzo.clientHeight !== H) mide();
  });
  if (fondo) roLienzo.observe(lienzo);
  const raton = { x: 9, y: 9, X: 9, Y: 9, f: 0, F: 0 };
  addEventListener('resize', mide, o);
  addEventListener('pointermove', (e) => {
    raton.X = (e.clientX / W) * 2 - 1;
    raton.Y = 1 - ((e.clientY - lienzo.getBoundingClientRect().top) / H) * 2;
    if (raton.x > 5) { raton.x = raton.X; raton.y = raton.Y; }
    raton.F = 1;
  }, o);
  document.documentElement.addEventListener('pointerleave', () => (raton.F = 0), o);
  for (const ev of ['pointerup', 'pointercancel'] as const)
    addEventListener(ev, (e) => { if (e.pointerType !== 'mouse') raton.F = 0; }, o);

  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let t0 = performance.now();
  const sitio = (f: Forma | 'nube') => (fondo ? sitioFondo(f) : modo[f]);
  let antes = t0;
  let etapa: number | null = null;
  let id = 0;
  const dibuja = (marca: number) => {
    const ahora = Math.max(marca, t0);
    const dt = Math.min(Math.max(ahora - antes, 0) / 1000, 0.1);
    antes = ahora;
    // Fondo ya fuera de la vista: no se dibuja
    if (fondo && scrollY > H) {
      id = requestAnimationFrame(dibuja);
      return;
    }
    let meta = 0;
    for (let i = 1; i < topes.length; i++) {
      const v = Math.min(Math.max((scrollY - topes[i] + H) / H, 0), 1);
      if (v > 0) meta = i - 1 + v;
    }
    const calma = quieto.matches;
    etapa ??= meta > 0.02 || calma ? meta : -1;
    if (etapa < 0) etapa = meta > 0.02 ? 0 : Math.min((ahora - t0) / 2600, 1) - 1;
    else etapa = calma ? meta : etapa + (meta - etapa) * (1 - Math.exp(-dt * 7));
    if (Math.abs(etapa - meta) < 0.0005) etapa = meta;

    const g = Math.min(etapa + 1, orden.length - 1);
    const i = Math.min(Math.floor(g), orden.length - 2);
    raton.x += (raton.X - raton.x) * 0.14;
    raton.y += (raton.Y - raton.y) * 0.14;
    raton.f += (raton.F - raton.f) * 0.07;
    const a = sitio(orden[i]);
    const b = sitio(orden[i + 1]);
    const e = estrecho ? 4 : 1;
    // Pantallas estrechas y bajas (móviles pequeños): formas algo menores y más arriba
    const bajo = !fondo && estrecho && H < 760 ? 1 : 0;
    une(lA, buf[i]);
    une(lB, buf[i + 1]);
    gl.uniform1f(U.t, g - i);
    gl.uniform1f(U.s, calma ? 3 : (ahora - t0) / 1000);
    gl.uniform1f(U.asp, W / H);
    gl.uniform1f(U.px, dpr * (estrecho ? 1.35 : Math.max(1.5, W / 880)));
    gl.uniform1f(U.giro, calma ? 0 : 1);
    gl.uniform1f(U.ka, a[0]);
    gl.uniform1f(U.kb, b[0]);
    gl.uniform3f(U.oa, a[e], a[e + 1] + ajuste(orden[i], bajo), a[e + 2] * (1 - 0.22 * Math.sign(ajuste(orden[i], bajo))));
    gl.uniform3f(U.ob, b[e], b[e + 1] + ajuste(orden[i + 1], bajo), b[e + 2] * (1 - 0.22 * Math.sign(ajuste(orden[i + 1], bajo))));
    gl.uniform4f(U.m, raton.x, raton.y, calma ? 0 : raton.f, 0);
    const n = oscuro() ? 0.96 : 0;
    gl.uniform3f(U.tinta, n, n, n);
    gl.clear(gl.COLOR_BUFFER_BIT);
    // En pantallas estrechas se dibuja la mitad de los pagos, para que un móvil vaya fluido
    gl.drawArrays(gl.POINTS, 0, estrecho ? Math.ceil(PAGOS / 2) + SUCIAS : TOTAL);
    // En la última escena los puntos suben con la página, para no tapar el texto ni el pie
    if (!fondo) lienzo.style.transform = `translateY(${Math.min(topes[topes.length - 1] - scrollY, 0)}px)`;
    id = requestAnimationFrame(dibuja);
  };
  id = requestAnimationFrame(dibuja);

  return {
    para: () => {
      cancelAnimationFrame(id);
      fin.abort();
      ro.disconnect();
      roLienzo.disconnect();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
    cambia: (forma) => {
      if (!fondo || forma === 'nombre' || forma === orden[1]) return;
      orden[0] = orden[1];
      const libre = buf[0];
      buf[0] = buf[1];
      buf[1] = sube(formas[forma](), libre);
      orden[1] = forma;
      t0 = performance.now();
      etapa = -1;
    },
  };
}
