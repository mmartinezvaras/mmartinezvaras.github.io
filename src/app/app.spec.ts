import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    document.documentElement.lang = 'es'; // i18n.spec lo deja en inglés si se ejecuta antes
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the skip link and both navigations', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('a[href="#contenido"]')?.textContent).toContain('Saltar al contenido');
    expect(compiled.querySelector('nav[aria-label="Principal"]')).toBeTruthy();
    expect(compiled.querySelector('nav[aria-label="Secciones"]')).toBeTruthy();
  });
});
