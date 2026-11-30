import {
  createSystem,
  RayInteractable,
  UIKit,
  UIKitMLAsset,
  Visibility,
  VisibilityState,
} from '@iwsdk/core';
import { enterXrButtonVisible, startLabel } from './enter-xr-visibility.js';

export type Screen = 'main' | 'levels' | 'level';

/** Read-only snapshot and action hooks that the e2e tests drive (window.__UJAM__). */
export interface UjamTestApi {
  ready: boolean;
  screen: Screen;
  level: number | null;
  xrButtonVisible: boolean;
  startLabel: string;
  levelCount: number;
  actions: {
    start: () => void;
    openLevel: (n: number) => void;
    backToMenu: () => void;
  };
}

declare global {
  interface Window {
    __UJAM__?: UjamTestApi;
  }
}

export const LEVEL_COUNT = 6;
const PANEL_IDS: Record<Screen, string> = {
  main: 'main-menu-panel',
  levels: 'level-select-panel',
  level: 'level-panel',
};

/**
 * Main menu -> level select -> (empty) level screens. Every screen is a UIKitML
 * panel at the same spot; only the current one is visible and ray-targetable.
 */
export class MenuSystem extends createSystem({}) {
  private screen: Screen = 'main';
  private level: number | null = null;
  private xrVisible = false;
  private label = 'Start Game';

  init(): void {
    const ua = navigator.userAgent;
    const main = this.panel('main');
    const levels = this.panel('levels');
    const level = this.panel('level');

    const click = (el: unknown, fn: () => void) => {
      const target = el as UIKit.Text | null | undefined;
      if (target == null) return;
      target.addEventListener('click', fn);
      this.cleanupFuncs.push(() => target.removeEventListener('click', fn));
    };

    click(main?.getElementById('start-button'), () => this.show('levels'));
    click(levels?.getElementById('back-to-menu-button'), () => this.show('main'));
    click(level?.getElementById('level-back-button'), () => this.show('main'));
    for (let i = 1; i <= LEVEL_COUNT; i++) {
      click(levels?.getElementById(`level-${i}`), () => this.openLevel(i));
    }

    const xrButton = main?.getElementById('xr-button');
    const exitButton = main?.getElementById('exit-button');
    const startText = main?.getElementById('start-label');
    if (xrButton != null && exitButton != null) {
      click(xrButton, () => this.world.launchXR());
      click(exitButton, () => this.world.exitXR());
      const sync = (state: VisibilityState) => {
        const is2D = state === VisibilityState.NonImmersive;
        const compact = window.innerWidth < 700;
        const showXr = enterXrButtonVisible(
          is2D,
          this.world.xrEnabled,
          compact,
          ua,
        );
        xrButton.setProperties({ display: showXr ? 'flex' : 'none' });
        exitButton.setProperties({
          display: this.world.xrEnabled && !is2D ? 'flex' : 'none',
        });
        this.xrVisible = showXr;
        this.label = startLabel(is2D, ua);
        (startText as UIKit.Text | null)?.setProperties({ text: this.label });
        this.publish();
      };
      sync(this.world.visibilityState.value);
      this.cleanupFuncs.push(this.world.visibilityState.subscribe(sync));
    }

    this.show('main');
    window.__UJAM__ = {
      ready: true,
      screen: this.screen,
      level: this.level,
      xrButtonVisible: this.xrVisible,
      startLabel: this.label,
      levelCount: LEVEL_COUNT,
      actions: {
        start: () => this.show('levels'),
        openLevel: (n) => this.openLevel(n),
        backToMenu: () => this.show('main'),
      },
    };
    this.publish();
  }

  private publish(): void {
    const api = window.__UJAM__;
    if (api == null) return;
    api.screen = this.screen;
    api.level = this.level;
    api.xrButtonVisible = this.xrVisible;
    api.startLabel = this.label;
  }

  private panel(screen: Screen): UIKitMLAsset | undefined {
    return this.world.getSceneObject<UIKitMLAsset>(PANEL_IDS[screen]) ?? undefined;
  }

  private openLevel(n: number): void {
    this.level = n;
    const title = this.panel('level')?.getElementById('level-title') as
      | UIKit.Text
      | undefined;
    title?.setProperties({ text: `Level ${n}` });
    this.show('level');
  }

  show(screen: Screen): void {
    this.screen = screen;
    if (screen !== 'level') this.level = null;
    this.publish();
    (Object.keys(PANEL_IDS) as Screen[]).forEach((s) => {
      const entity = this.world.getSceneEntity(PANEL_IDS[s]);
      if (entity == null) return;
      const visible = s === screen;
      entity.setValue(Visibility, 'isVisible', visible);
      // Hidden panels must not intercept the controller ray.
      if (visible && !entity.hasComponent(RayInteractable)) {
        entity.addComponent(RayInteractable);
      } else if (!visible && entity.hasComponent(RayInteractable)) {
        entity.removeComponent(RayInteractable);
      }
    });
  }
}
