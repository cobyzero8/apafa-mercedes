import { Html5Qrcode } from 'https://esm.sh/html5-qrcode@2.3.8';

export function extraerDniDeQr(textoQr) {
  const limpio = String(textoQr || '').trim().toUpperCase();
  const match = limpio.match(/(\d{8})/);
  return match ? match[1] : null;
}

export class EscanerQrMovil {
  constructor(contenedorId, alEscanear, alError) {
    this.contenedorId = contenedorId;
    this.alEscanear = alEscanear;
    this.alError = alError;
    this.scanner = new Html5Qrcode(contenedorId);
    this.activo = false;
    this.ultimoCodigo = '';
    this.ultimoTiempo = 0;
  }

  async iniciar() {
    if (this.activo) return;
    await this.scanner.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 230, height: 230 }, aspectRatio: 1.0 },
      (decodedText) => {
        const ahora = Date.now();
        if (decodedText === this.ultimoCodigo && ahora - this.ultimoTiempo < 2500) return;
        this.ultimoCodigo = decodedText;
        this.ultimoTiempo = ahora;
        this.alEscanear?.(decodedText);
      },
      () => {}
    );
    this.activo = true;
  }

  async detener() {
    if (!this.activo) return;
    try {
      await this.scanner.stop();
      await this.scanner.clear();
    } catch (e) {
      this.alError?.(e);
    } finally {
      this.activo = false;
    }
  }
}
