import {
  CanvasTexture,
  createSystem,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  TextureLoader,
  RayInteractable,
  UIKit,
  UIKitMLAsset,
  Visibility,
  VisibilityState,
} from '@iwsdk/core';
import { enterXrButtonVisible, startLabel } from './enter-xr-visibility.js';
import { INTRO_LINES, ClipPlayer } from './intro.js';
import { CONTRIBUTIONS, PR2_VIDEO, contributionLine, contributionsText, drawCard, pr2Clip } from './contributions.js';
import { Overlays } from './overlay.js';

export type Screen = 'main' | 'levels' | 'level' | 'intro' | 'contrib' | 'video';

/** Read-only snapshot and action hooks that the e2e tests drive (window.__UJAM__). */
export interface UjamTestApi {
  ready: boolean;
  screen: Screen;
  level: number | null;
  xrButtonVisible: boolean;
  startLabel: string;
  levelCount: number;
  introLine: number;
  introSubtitle: string;
  introPlaying: boolean;
  videoLine: number;
  videoSubtitle: string;
  contribText: string;
  backdropVisible: boolean;
  actions: {
    openIntro: () => void;
    openContrib: () => void;
    openVideo: () => void;
    nextVideo: () => void;
    nextIntro: () => void;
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
export const GITHUB_URL = 'https://github.com/SoundGuyAI/UnitedXRGameJam';
const PANEL_IDS: Record<Screen, string> = {
  main: 'main-menu-panel',
  levels: 'level-select-panel',
  level: 'level-panel',
  intro: 'intro-panel',
  contrib: 'contrib-panel',
  video: 'video-panel',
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
  private intro = new ClipPlayer(() => this.syncIntro());
  private video = new ClipPlayer(
    () => this.syncVideo(),
    PR2_VIDEO.map((v) => v.text),
    pr2Clip,
  );
  private overlays = new Overlays(import.meta.env.BASE_URL);
  private photoTex: import('@iwsdk/core').Texture | null = null;
  private cardCanvas = document.createElement('canvas');
  private cardTex: CanvasTexture | null = null;
  private cardStart = 0;
  private backdrop: Mesh | null = null;
  private backdropImageAspect = 16 / 9;

  init(): void {
    const ua = navigator.userAgent;
    const main = this.panel('main');
    const levels = this.panel('levels');
    const level = this.panel('level');
    const intro = this.panel('intro');
    const contrib = this.panel('contrib');
    const video = this.panel('video');

    const click = (el: unknown, fn: () => void) => {
      const target = el as UIKit.Text | null | undefined;
      if (target == null) return;
      target.addEventListener('click', fn);
      this.cleanupFuncs.push(() => target.removeEventListener('click', fn));
    };

    click(main?.getElementById('start-button'), () => this.show('levels'));
    click(levels?.getElementById('back-to-menu-button'), () => this.show('main'));
    click(level?.getElementById('level-back-button'), () => this.show('main'));
    click(levels?.getElementById('intro-button'), () => this.openIntro());
    click(main?.getElementById('intro-main-button'), () => this.openIntro());
    click(main?.getElementById('github-button'), () => {
      window.open(GITHUB_URL, '_blank', 'noopener');
    });
    click(intro?.getElementById('intro-back-button'), () => this.show('main'));
    click(intro?.getElementById('intro-replay'), () => this.intro.start());
    click(intro?.getElementById('intro-skip'), () => this.intro.next());
    click(main?.getElementById('contrib-main-button'), () => this.show('contrib'));
    click(contrib?.getElementById('contrib-back-button'), () => this.show('main'));
    click(contrib?.getElementById('contrib-video-button'), () => this.openVideo());
    click(video?.getElementById('video-back-button'), () => this.show('contrib'));
    click(video?.getElementById('video-replay'), () => this.video.start());
    click(video?.getElementById('video-skip'), () => this.video.next());
    CONTRIBUTIONS.slice(0, 6).forEach((entry, i) => {
      (contrib?.getElementById(`contrib-entry-${i}`) as UIKit.Text | undefined)?.setProperties({
        text: contributionLine(entry),
        display: 'flex',
      });
    });
    this.cleanupFuncs.push(() => {
      this.intro.stop();
      this.video.stop();
      this.overlays.dispose();
    });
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
        if (this.backdrop != null) this.backdrop.visible = is2D;
        this.overlays.showQr(this.screen === 'main' && is2D);
        this.label = startLabel(is2D, ua);
        (startText as UIKit.Text | null)?.setProperties({ text: this.label });
        this.publish();
      };
      sync(this.world.visibilityState.value);
      this.cleanupFuncs.push(this.world.visibilityState.subscribe(sync));
    }

    this.makeBackdrop();
    this.show('main');
    window.__UJAM__ = {
      ready: true,
      screen: this.screen,
      level: this.level,
      xrButtonVisible: this.xrVisible,
      startLabel: this.label,
      levelCount: LEVEL_COUNT,
      introLine: -1,
      introSubtitle: '',
      introPlaying: false,
      videoLine: -1,
      videoSubtitle: '',
      contribText: contributionsText(),
      backdropVisible: this.backdrop?.visible ?? false,
      actions: {
        openIntro: () => this.openIntro(),
        openContrib: () => this.show('contrib'),
        openVideo: () => this.openVideo(),
        nextVideo: () => this.video.next(),
        nextIntro: () => this.intro.next(),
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
    api.backdropVisible = this.backdrop?.visible ?? false;
  }

  private syncIntro(): void {
    const api = window.__UJAM__;
    const line = this.intro.line;
    const text =
      line >= 0
        ? INTRO_LINES[line]
        : 'Press Replay to hear how this jam works.';
    if (api != null) {
      api.introLine = line;
      api.introSubtitle = line >= 0 ? text : '';
      api.introPlaying = this.intro.playing;
    }
    const sub = this.panel('intro')?.getElementById('intro-subtitle') as
      | UIKit.Text
      | undefined;
    sub?.setProperties({ text });
  }

  private syncVideo(): void {
    const api = window.__UJAM__;
    const line = this.video.line;
    const text = line >= 0 ? PR2_VIDEO[line].text : 'Press Replay to watch the PR 2 video.';
    if (api != null) {
      api.videoLine = line;
      api.videoSubtitle = line >= 0 ? text : '';
    }
    (this.panel('video')?.getElementById('video-subtitle') as UIKit.Text | undefined)?.setProperties({ text });
    this.cardStart = performance.now();
  }

  private openVideo(): void {
    this.show('video');
    this.video.start();
  }

  private openIntro(): void {
    this.show('intro');
    this.intro.start();
  }

  /** Flat-screen background: concept art drawn behind everything (hidden in XR). */
  private makeBackdrop(): void {
    const url = `${import.meta.env.BASE_URL}art/jam-background.jpg`;
    const material = new MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });
    const mesh = new Mesh(new PlaneGeometry(1, 1), material);
    mesh.renderOrder = -999_999_990; // just above the sky dome (-1e9)
    mesh.frustumCulled = false;
    mesh.name = 'jam-backdrop';
    mesh.position.set(0, 0, -60);
    mesh.visible = this.world.visibilityState.value === VisibilityState.NonImmersive;
    this.world.camera.add(mesh);
    this.backdrop = mesh;
    new TextureLoader().load(url, (tex) => {
      tex.colorSpace = SRGBColorSpace;
      this.photoTex = tex;
      material.map = this.screen === 'video' && this.cardTex != null ? this.cardTex : tex;
      material.opacity = 1;
      material.needsUpdate = true;
      this.backdropImageAspect = tex.image.width / tex.image.height;
    });
    this.cleanupFuncs.push(() => {
      this.world.camera.remove(mesh);
      material.map?.dispose();
      material.dispose();
      mesh.geometry.dispose();
    });
  }

  private applyBackdropMap(): void {
    const mesh = this.backdrop;
    if (mesh == null) return;
    const mat = mesh.material as MeshBasicMaterial;
    if (this.screen === 'video') {
      if (this.cardTex == null) {
        this.cardCanvas.width = 1280;
        this.cardCanvas.height = 720;
        this.cardTex = new CanvasTexture(this.cardCanvas);
        this.cardTex.colorSpace = SRGBColorSpace;
      }
      mat.map = this.cardTex;
      mat.opacity = 1;
      this.backdropImageAspect = 16 / 9;
    } else if (this.photoTex != null) {
      mat.map = this.photoTex;
      const img = this.photoTex.image as { width: number; height: number };
      this.backdropImageAspect = img.width / img.height;
    }
    mat.needsUpdate = true;
  }

  update(): void {
    if (this.screen === 'video' && this.cardTex != null) {
      const ctx = this.cardCanvas.getContext('2d');
      if (ctx != null) {
        const line = Math.max(0, this.video.line);
        drawCard(ctx, 1280, 720, PR2_VIDEO[line].card, (performance.now() - this.cardStart) / 1000);
        this.cardTex.needsUpdate = true;
      }
    }
    const mesh = this.backdrop;
    if (mesh == null || !mesh.visible) return;
    const cam = this.world.camera;
    const dist = 60;
    const h = 2 * dist * Math.tan((cam.fov * Math.PI) / 360) * 1.02;
    const w = h * cam.aspect;
    const imgAspect = this.backdropImageAspect;
    // cover: fill the viewport, crop the overflow
    const height = w / h > imgAspect ? w / imgAspect : h;
    mesh.scale.set(height * imgAspect, height, 1);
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
    if (screen !== 'intro') this.intro.stop();
    if (screen !== 'video') this.video.stop();
    this.overlays.showQr(screen === 'main' && this.world.visibilityState.value === VisibilityState.NonImmersive);
    this.applyBackdropMap();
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
