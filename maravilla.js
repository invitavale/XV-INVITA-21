// Movimiento de la invitación: caída, reloj, naipes, sombrero, QR, conejo y gato
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// ---- Cosas que aparecen una sola vez al llegar ----
const alVer = (els, hacer, umbral = .35) => {
    const ob = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { ob.unobserve(e.target); hacer(e.target); }
    }), { threshold: umbral });
    els.forEach(e => ob.observe(e));
};
alVer($$('.sube'), e => e.classList.add('ya'), .15);
$$('.abanico img').forEach((im, i) => im.style.setProperty('--i', i));
alVer([$('#caja')], e => setTimeout(() => e.classList.add('ya'), 400), .7);
// El sombrero repite el efecto cada vez que vuelve a la pantalla
new IntersectionObserver(es => es.forEach(e => {
    if (e.intersectionRatio >= .75) e.target.classList.add('ya');
    else if (!e.isIntersecting) e.target.classList.remove('ya');
}), { threshold: [0, .75] }).observe($('#chistera'));

// ---- Naipes ----
$$('.naipe').forEach(n => {
    n.style.setProperty('--g', n.dataset.giro + 'deg');
    n.addEventListener('click', () => n.classList.toggle('cara-arriba'));
});
alVer($$('.naipe'), n => setTimeout(() => n.classList.add('cara-arriba'), 350), .55);

// ---- Reloj con la hora real ----
$('#numeros').innerHTML = ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].map((t, i) => {
    const a = i * Math.PI / 6;
    return `<text x="${233 + Math.sin(a) * 130}" y="${384 - Math.cos(a) * 142}">${t}</text>`;
}).join('');
const girar = (id, g) => $(id).setAttribute('transform', `rotate(${g} 233 384)`);
const hora = () => {
    const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60;
    girar('#mSeg', s * 6); girar('#mMin', m * 6); girar('#mHora', (d.getHours() % 12 + m / 60) * 30);
};
hora(); setInterval(hora, 1000);

// ---- Movimiento ligado al scroll ----
const caida = $('#caida'), objs = $$('.objetos img'), t1 = $('.t1'), t2 = $('.t2'), salida = $('.salida');
const espejos = $$('.espejo'), pista = $('#pista'), conejo = pista.firstElementChild, gato = $('#gato');
const ventana = (p, a, b, c, d) => lim((p - a) / (b - a)) * (1 - lim((p - c) / (d - c)));
let pedido = false;
function pintar() {
    pedido = false;
    const H = innerHeight, W = innerWidth, r = caida.getBoundingClientRect();
    if (r.bottom > -50 && r.top < H) {
        const p = quieto ? .3 : lim((H * .5 - r.top) / (r.height - H * .5));   // empieza cuando asoma
        for (const o of objs) {
            const t = (p - o.dataset.s * 1.05) / .36;
            if (t <= 0 || t >= 1) { o.style.opacity = 0; continue; }
            const z = .2 / (1.08 - t), k = Math.min(z, 3);
            o.style.opacity = lim(t * 5) * lim((1 - t) * 9);
            o.style.transform = `translate(-50%,-50%) translate(${o.dataset.x * W * .42 * k}px,${o.dataset.y * H * .4 * k}px) rotate(${(t * 150 - 60) * o.dataset.x}deg) scale(${k * 1.15})`;
        }
        t1.style.opacity = ventana(p, .12, .2, .34, .42);
        t2.style.opacity = ventana(p, .44, .52, .62, .7);
        t1.style.transform = `translateY(-50%) scale(${.8 + p * .8})`;
        t2.style.transform = `translateY(-50%) scale(${.6 + p * .6})`;
        salida.style.transform = `scale(${quieto ? 0 : lim((p - .69) / .16) ** 2 * 11})`;
    }
    for (const e of espejos) {
        const b = e.getBoundingClientRect();
        if (b.bottom < 0 || b.top > H) continue;
        const q = quieto ? 1 : lim((H - b.top) / (Math.min(H, b.height) * .85));
        e.style.setProperty('--rx', 24 + q * 54 + '%'); e.style.setProperty('--ry', 20 + q * 58 + '%');
    }
    const c = pista.getBoundingClientRect();
    if (c.bottom > 0 && c.top < H) {
        const q = quieto ? .5 : lim((H - c.top) / (H * .62)), x = (q - 1) * (W / 2 + 130), s = Math.abs(Math.sin(q * Math.PI * 4));
        conejo.style.transform = `translate(calc(-50% + ${x}px),${-s * 8 + 6}px) rotate(${s * 5 - 3}deg)`;
    }
    const falta = document.documentElement.scrollHeight - H - scrollY;   // al llegar al final solo queda la sonrisa (y una sombra del gato)
    gato.style.setProperty('--o', quieto ? 1 : lim((falta - 10) / 150, .13));
}
const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(pintar); } };
addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); addEventListener('load', pedir); pintar();

// ---- QR: los palos se barajan y lo forman ----
const cv = $('#qr'), x = cv.getContext('2d'), q = qrcode(0, 'M');
q.addData(PHOTOS_URL || 'https://invitavale.com/'); q.make();
const n = q.getModuleCount(), u = Math.floor(900 / n), o = (900 - n * u) / 2, piezas = [];
for (let f = 0; f < n; f++) for (let c = 0; c < n; c++) if (q.isDark(f, c))
    piezas.push({ c, f, a: Math.random() * 6.28, d: 200 + Math.random() * 240, r: Math.random() * .5, k: (c * 7 + f * 3) % 4 });
const palos = '♠♥♣♦';
function dibujar(p) {
    x.clearRect(0, 0, 900, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${u * 1.5}px serif`;
    for (const m of piezas) {
        const t = lim((p - m.r) / .5), e = t * t * (3 - 2 * t), g = m.a + p * 5 * (1 - e);
        const X = 450 + Math.cos(g) * m.d, Y = 450 + Math.sin(g) * m.d, fx = o + (m.c + .5) * u, fy = o + (m.f + .5) * u;
        const px = X + (fx - X) * e, py = Y + (fy - Y) * e;
        if (e < .97) { x.fillStyle = m.k % 2 ? '#B23A48' : '#22212b'; x.fillText(palos[m.k] + '\uFE0E', px, py); }
        else { x.fillStyle = '#1b2740'; x.fillRect(Math.round(px - u / 2), Math.round(py - u / 2), u, u); }
    }
}
let vuelta = 0;
function barajar() {
    if (quieto) return dibujar(1);
    const yo = ++vuelta; let t0;
    requestAnimationFrame(function paso(t) {
        t0 ??= t; const p = lim((t - t0) / 3200); dibujar(p);
        if (p < 1 && yo === vuelta) requestAnimationFrame(paso);
    });
}
dibujar(quieto ? 1 : 0); alVer([cv], barajar, .6); $('#cartaQr').addEventListener('click', barajar);
}
