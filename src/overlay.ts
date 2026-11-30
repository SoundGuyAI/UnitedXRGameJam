/** Flat-screen DOM overlay: QR code on the main page. */
const STYLE = `
#ujam-qr{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:20;display:none;align-items:center;gap:10px;background:#fff;color:#111;border-radius:12px;padding:6px 12px 6px 6px;font:600 13px/1.2 system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.45)}
#ujam-qr img{width:84px;height:84px;image-rendering:pixelated;display:block}
#ujam-qr small{display:block;font-weight:400;color:#444}
@media (min-width:700px){#ujam-qr{left:16px;bottom:16px;transform:none}#ujam-qr img{width:120px;height:120px}}
`;
export const QR_URL = 'https://soundguyai.github.io/UnitedXRGameJam/';

export class Overlays {
  private qr: HTMLElement;

  constructor(base: string) {
    const style = document.createElement('style');
    style.textContent = STYLE;
    document.head.appendChild(style);
    this.qr = document.createElement('div');
    this.qr.id = 'ujam-qr';
    this.qr.innerHTML = `<img alt="QR code for ${QR_URL}" src="${base}art/qr.png"><span>Scan to play<small>soundguyai.github.io/<wbr>UnitedXRGameJam</small></span>`;
    document.body.append(this.qr);
  }

  showQr(on: boolean): void {
    this.qr.style.display = on ? 'flex' : 'none';
  }

  dispose(): void {
    this.qr.remove();
  }
}
