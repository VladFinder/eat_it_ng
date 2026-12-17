import {
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { TourStep } from '../core/tours';

@Component({
  selector: 'app-tour',
  template: `
    <div class="shade" aria-hidden="true"></div>
    <div class="ring" aria-hidden="true"></div>
    <aside #tip role="region" aria-labelledby="tour-title" aria-live="polite" tabindex="-1">
      <header>
        <strong>{{ index() + 1 }} из {{ count() }}</strong>
        <button (click)="dismiss.emit()" aria-label="Закрыть обучение">Закрыть ×</button>
      </header>
      <h3 id="tour-title">{{ step().title }}</h3>
      <p>{{ step().text }}</p>
      <footer>
        @if (index()) {
          <button (click)="back.emit()" [disabled]="busy()">Назад</button>
        }
        <button
          class="advance"
          [class.skip]="step().action === 'wait'"
          (click)="next.emit()"
          [disabled]="busy()"
        >
          {{
            busy()
              ? 'Подождите…'
              : index() + 1 === count()
                ? 'Готово'
                : step().action === 'wait'
                  ? 'Пропустить'
                  : 'Далее'
          }}
        </button>
      </footer>
    </aside>
  `,
  styleUrl: './tour.component.scss',
})
export class TourComponent {
  readonly step = input.required<TourStep>();
  readonly index = input.required<number>();
  readonly count = input.required<number>();
  readonly busy = input(false);
  readonly next = output();
  readonly back = output();
  readonly dismiss = output();
  readonly missing = output();
  private readonly host = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly tip = viewChild.required<ElementRef<HTMLElement>>('tip');

  constructor() {
    afterRenderEffect((cleanup) => {
      const step = this.step();
      const tip = this.tip().nativeElement;
      const target = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`);
      if (!target) {
        const timer = window.setTimeout(() => this.missing.emit());
        cleanup(() => window.clearTimeout(timer));
        return;
      }

      const viewport = window.visualViewport;
      const controller = new AbortController();
      const signal = controller.signal;
      const inside = (event: Event) =>
        event.target instanceof Node && target.contains(event.target);
      const advance = () => {
        if (step.action === 'exit') this.dismiss.emit();
        else if (step.action !== 'wait') this.next.emit();
      };
      document.addEventListener(
        'click',
        (event) => {
          if (!inside(event)) return;
          if (event.target instanceof HTMLSelectElement) return;
          advance();
        },
        { signal },
      );
      target.addEventListener('change', advance, { signal });
      document.addEventListener(
        'keydown',
        (event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            this.dismiss.emit();
          }
          if (event.key !== 'Tab') return;
          const selector = 'button:enabled, input:enabled, select:enabled, [tabindex="0"]';
          const controls = [
            ...(target.matches(selector) ? [target] : []),
            ...target.querySelectorAll<HTMLElement>(selector),
            ...tip.querySelectorAll<HTMLElement>(selector),
          ];
          const i = controls.findIndex((el) => el === document.activeElement);
          event.preventDefault();
          controls[(i + (event.shiftKey ? -1 : 1) + controls.length) % controls.length]?.focus({
            preventScroll: true,
          });
        },
        { signal },
      );

      let frame = 0;
      const position = () => {
        if (!target.isConnected) {
          this.missing.emit();
          return;
        }
        const box = target.getBoundingClientRect();
        const top = (viewport?.offsetTop ?? 0) + 12;
        const bottom = top + (viewport?.height ?? innerHeight) - 24;
        const x = (viewport?.offsetLeft ?? 0) + 12;
        const right = x + (viewport?.width ?? innerWidth) - 24;
        const above = box.top - top > bottom - box.bottom;
        const space = above ? box.top - top : bottom - box.bottom;
        const center = box.left + box.width / 2;
        const left = Math.max(x, Math.min(center - tip.offsetWidth / 2, right - tip.offsetWidth));
        const set = (name: string, value: number) =>
          this.host.style.setProperty('--' + name, value + 'px');
        set('x', box.left - 4);
        set('y', box.top - 4);
        set('w', box.width + 8);
        set('h', box.height + 8);
        set('left', left);
        set('room', Math.max(64, space - 20));
        set('top', above ? box.top - 18 - tip.offsetHeight : box.bottom + 18);
        set('arrow', Math.max(20, Math.min(tip.offsetWidth - 20, center - left)));
        this.host.classList.toggle('above', above);
        this.host.classList.add('ready');
      };
      const schedule = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(position);
      };
      const centerTarget = () => {
        target.scrollIntoView?.({ block: 'center', inline: 'nearest', behavior: 'instant' });
        schedule();
      };
      const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
      observer?.observe(target);
      observer?.observe(tip);
      observer?.observe(document.body);
      window.addEventListener('resize', centerTarget, { signal });
      viewport?.addEventListener('resize', centerTarget, { signal });
      viewport?.addEventListener('scroll', schedule, { signal });
      document.addEventListener('scroll', schedule, { capture: true, signal });
      document.addEventListener('animationend', schedule, { capture: true, signal });
      tip.scrollTop = 0;
      centerTarget();
      position();
      tip.focus({ preventScroll: true });
      cleanup(() => {
        controller.abort();
        observer?.disconnect();
        cancelAnimationFrame(frame);
        this.host.classList.remove('ready');
      });
    });
  }
}
