// Partículas de luz en un canvas superpuesto al tablero.
// Bucle propio con requestAnimationFrame: no pasa por el estado de React.

export class Particulas {
    constructor(canvas) {
        this.canvas = canvas;
        this.g = canvas.getContext('2d');
        this.lista = [];
        this.rayos = [];
        this.raf = 0;
        this.reducido = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    }

    ajustar(ancho, alto) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = Math.round(ancho * dpr);
        this.canvas.height = Math.round(alto * dpr);
        this.canvas.style.width = `${ancho}px`;
        this.canvas.style.height = `${alto}px`;
        this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.ancho = ancho; this.alto = alto;
    }

    estallido(x, y, color, n = 14) {
        if (this.reducido) n = Math.ceil(n / 3);
        for (let i = 0; i < n; i++) {
            const ang = Math.random() * Math.PI * 2;
            const v = 1.5 + Math.random() * 4;
            this.lista.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 1.2, vida: 1, dec: 0.018 + Math.random() * 0.025, r: 1.5 + Math.random() * 3, color });
        }
        this.arrancar();
    }

    // Haz de luz a lo largo de una fila o columna (ficha cargada)
    rayo(tipo, pos, tam, color) {
        this.rayos.push({ tipo, pos, tam, color, vida: 1 });
        this.arrancar();
    }

    arrancar() {
        if (!this.raf) this.raf = requestAnimationFrame(this.paso);
    }

    paso = () => {
        const g = this.g;
        g.clearRect(0, 0, this.ancho || 0, this.alto || 0);
        g.globalCompositeOperation = 'lighter';
        this.rayos = this.rayos.filter(r => (r.vida -= 0.05) > 0);
        this.rayos.forEach(r => {
            g.globalAlpha = r.vida * 0.8;
            g.fillStyle = r.color;
            const grueso = r.tam * (0.35 + (1 - r.vida) * 0.5);
            if (r.tipo === 'fila') g.fillRect(0, r.pos - grueso / 2, this.ancho, grueso);
            else g.fillRect(r.pos - grueso / 2, 0, grueso, this.alto);
        });
        this.lista = this.lista.filter(p => (p.vida -= p.dec) > 0);
        this.lista.forEach(p => {
            p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.vx *= 0.97;
            g.globalAlpha = Math.max(0, p.vida);
            g.fillStyle = p.color;
            g.beginPath();
            g.arc(p.x, p.y, p.r * (0.5 + p.vida * 0.5), 0, Math.PI * 2);
            g.fill();
        });
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'source-over';
        this.raf = (this.lista.length || this.rayos.length) ? requestAnimationFrame(this.paso) : 0;
    };

    parar() {
        if (this.raf) cancelAnimationFrame(this.raf);
        this.raf = 0;
        this.lista = []; this.rayos = [];
    }
}
