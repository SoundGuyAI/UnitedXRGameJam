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
        (startText as UIKit.Text | null)?.setProperties({
          text: startLabel(is2D, ua),
        });
      };
      sync(this.world.visibilityState.value);
      this.cleanupFuncs.push(this.world.visibilityState.subscribe(sync));
    }

    this.show('main');
  }

  private panel(screen: Screen): UIKitMLAsset | undefined {
    return this.world.getSceneObject<UIKitMLAsset>(PANEL_IDS[screen]) ?? undefined;
  }

  private openLevel(n: number): void {
    const title = this.panel('level')?.getElementById('level-title') as
      | UIKit.Text
      | undefined;
    title?.setProperties({ text: `Level ${n}` });
    this.show('level');
  }

  show(screen: Screen): void {
    this.screen = screen;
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
