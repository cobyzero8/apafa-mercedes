export function extraerDniDeQr(textoQr) {
  const limpio = String(textoQr || '').trim().toUpperCase();
  const match = limpio.match(/(\d{8})/);
  return match ? match[1] : null;
}

async function obtenerClaseHtml5Qrcode() {
  if (typeof window !== 'undefined' && window.Html5Qrcode) {
    return window.Html5Qrcode;
  }
  const mod = await import('https://esm.sh/html5-qrcode@2.3.8');
  return mod.Html5Qrcode;
}

export class EscanerQrMovil {
  constructor(contenedorId, alEscanear, alError) {
    this.contenedorId = contenedorId;
    this.alEscanear = alEscanear;
    this.alError = alError;
    this.scanner = null;
    this.activo = false;
    this.ultimoCodigo = '';
    this.ultimoTiempo = 0;
  }

  async iniciar() {
    if (this.activo) return;
    const Html5QrcodeCls = await obtenerClaseHtml5Qrcode();
    if (!this.scanner) {
      this.scanner = new Html5QrcodeCls(this.contenedorId);
    }
    await this.scanner.start(
      { facingMode: 'environment' },
      { fps: 15, qrbox: { width: 230, height: 230 }, aspectRatio: 1.0 },
      (decodedText) => {
        const ahora = Date.now();
        if (decodedText === this.ultimoCodigo && ahora - this.ultimoTiempo < 1800) return;
        this.ultimoCodigo = decodedText;
        this.ultimoTiempo = ahora;
        this.alEscanear?.(decodedText);
      },
      () => {}
    );
    this.activo = true;
  }

  async detener() {
    if (!this.activo || !this.scanner) return;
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
