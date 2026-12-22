/*
 * Paints the headline, the marker note and the names onto the wall.
 *
 * Letters are single-line pen strokes (SVG path data) rather than a font, so
 * they can be painted in the order a hand would paint them. Glyph space: the
 * baseline is y = 0, x-height is 50, ascenders reach -100.
 */
(() => {
    'use strict';

    // [advance width, ...strokes]
    const GLYPHS = {
        W: [106, 'M0 -96 C5 -60 13 -25 23 -2 C31 -22 39 -46 47 -68 C53 -42 61 -18 71 -2 C82 -34 92 -68 103 -104'],
        a: [54, 'M42 -42 C32 -55 14 -52 6 -36 C-2 -18 5 1 19 1 C32 0 40 -18 43 -45 C41 -24 42 -6 52 -2'],
        b: [52, 'M7 -102 C4 -66 4 -30 6 -2', 'M6 -28 C14 -52 37 -54 44 -36 C50 -18 40 2 22 2 C14 2 9 -1 5 -7'],
        c: [44, 'M39 -41 C34 -55 16 -53 8 -38 C0 -23 2 -5 14 0 C24 4 35 -2 42 -11'],
        e: [48, 'M4 -25 C18 -23 39 -27 41 -36 C42 -51 27 -55 17 -48 C3 -39 -1 -21 6 -9 C14 5 33 2 46 -11'],
        h: [52, 'M7 -102 C4 -66 6 -30 6 0', 'M6 -24 C13 -46 29 -55 38 -45 C45 -35 40 -14 46 0'],
        i: [18, 'M6 -50 C5 -32 5 -14 9 0', 'M7 -75 L8 -73'],
        j: [26, 'M17 -50 C19 -20 20 12 14 26 C8 38 -5 35 -12 25', 'M18 -76 L19 -74'],
        k: [50, 'M7 -102 C4 -66 5 -30 6 0', 'M43 -53 C32 -39 20 -28 8 -21 C20 -21 35 -10 48 4'],
        l: [26, 'M9 -102 C6 -66 3 -30 8 -8 C10 2 18 2 25 -5'],
        m: [76, 'M4 -51 C7 -34 6 -16 5 0', 'M5 -26 C10 -44 23 -55 31 -46 C37 -38 35 -18 35 -1', 'M35 -26 C41 -44 54 -55 62 -46 C69 -38 65 -14 71 0'],
        n: [52, 'M4 -51 C7 -34 6 -16 5 0', 'M5 -26 C12 -46 29 -55 38 -45 C45 -35 40 -14 46 0'],
        o: [52, 'M26 -51 C7 -51 0 -33 2 -18 C4 -1 18 4 31 0 C47 -6 50 -26 42 -40 C38 -48 29 -53 18 -48'],
        p: [52, 'M5 -51 C8 -12 6 18 3 40', 'M6 -28 C14 -53 38 -54 44 -35 C48 -15 37 1 22 2 C14 2 9 -1 6 -7'],
        r: [40, 'M4 -51 C7 -34 6 -16 6 0', 'M6 -24 C12 -43 24 -55 37 -46'],
        t: [42, 'M19 -84 C16 -56 14 -26 18 -8 C21 3 32 2 39 -7', 'M0 -52 C12 -55 26 -56 39 -57'],
        u: [52, 'M5 -50 C2 -30 0 -3 15 1 C29 3 38 -16 42 -49 C40 -28 40 -7 49 0'],
        w: [76, 'M2 -50 C4 -30 10 -12 19 -1 C26 -11 31 -24 36 -37 C41 -22 47 -9 55 -1 C63 -14 69 -32 74 -53'],
        '.': [12, 'M5 -4 L7 -3'],
        ',': [20, 'M9 -6 C10 3 6 9 1 15'],
        2: [54, 'M4 -72 C10 -93 41 -92 40 -68 C38 -46 16 -22 3 -2 C18 -6 34 -4 50 -3'],
        3: [50, 'M5 -84 C20 -95 43 -89 39 -68 C36 -54 24 -49 14 -47 C35 -49 47 -36 43 -18 C36 3 12 4 1 -9'],
        4: [58, 'M27 -90 C19 -66 10 -48 2 -33 C18 -31 35 -31 53 -34', 'M38 -60 C36 -36 35 -16 36 5'],
        '?': [46, 'M4 -72 C9 -95 43 -93 40 -68 C38 -50 22 -46 21 -24', 'M21 -4 L22 -2'],
        ' ': [30],
    };

    // Layouts, in glyph units. Keep `size` in sync with the CSS aspect ratios.
    // Drips are [x, y, length, width]; they start from the nearest bit of paint.
    const WIDE = {
        size: [900, 262],
        spray: [['Welcome', 22, 112, 1], ['back to the web.', 8, 244, 1]],
        note: { x: 556, y: 118, size: 0.298, tilt: -0.045, width: 3.6 },
        drips: [[45, 110, 66, 4.6], [198, 110, 30, 3.2], [312, 112, 34, 4.4], [330, 112, 20, 3], [30, 246, 44, 3.6],
            [103, 246, 84, 4.8], [330, 246, 34, 3], [478, 246, 42, 4.2], [662, 243, 84, 4.8], [672, 243, 40, 3.2],
            [790, 246, 54, 3.8]],
    };
    const NARROW = {
        size: [450, 440],
        spray: [['Welcome', 10, 104, 0.9], ['back to', 12, 234, 1], ['the web.', 10, 418, 1]],
        note: { x: 156, y: 300, size: 0.255, tilt: -0.045, width: 3.3 },
        drips: [[36, 102, 24, 4.4], [172, 104, 28, 3.4], [292, 103, 60, 4.2], [30, 236, 62, 4.4], [108, 236, 30, 3.4],
            [78, 420, 40, 3.8], [226, 418, 62, 4.8], [236, 418, 44, 3.4], [370, 420, 50, 4]],
    };
    const NAMES = {
        ember: {
            size: [270, 150],
            spray: [['ember', 4, 106, 0.84]],
            drips: [[76, 106, 30, 3.8], [150, 108, 20, 3]],
            r: 5.8,
        },
        juniper: {
            size: [316, 150],
            spray: [['juniper', 18, 100, 0.84]],
            drips: [[62, 101, 22, 3], [234, 98, 34, 3.8]],
            r: 5.8,
        },
    };

    const SPRAY = '#f4f2ec';
    const RED = '#e3142b';
    const SLANT = 0.17;
    const BLEED = 90; // units of canvas around the text for overspray and drips

    function random(seed) {
        return () => {
            seed = (seed + 0x6d2b79f5) | 0;
            let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    const gauss = (rnd) => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());

    // Evenly spaced points along an SVG path
    function sample(d, step, place) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', d);
        const length = path.getTotalLength();
        const count = Math.max(2, Math.ceil(length / step));
        const points = [];
        for (let i = 0; i <= count; i++) {
            const p = path.getPointAtLength((length * i) / count);
            points.push(place(p.x, p.y));
        }
        return points;
    }

    // Lays a line of text out as a list of strokes, each a list of points
    function write(text, x, y, scale, step, rnd, wobble, tilt = 0) {
        const strokes = [];
        let pen = 0;
        for (const char of text) {
            const [advance, ...paths] = GLYPHS[char];
            const dy = (rnd() - 0.5) * wobble;
            const angle = (rnd() - 0.5) * wobble * 0.012;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            const at = pen;
            for (const d of paths) {
                strokes.push(sample(d, step / scale, (px, py) => {
                    const gx = at + px * cos - py * sin - py * SLANT;
                    const gy = dy + px * sin + py * cos;
                    return [x + (gx - gy * tilt) * scale, y + (gy + gx * tilt) * scale];
                }));
            }
            pen += advance + 9;
        }
        return strokes;
    }

    // One puff of paint: a soft core with a fine mist around it
    function puff(radius, rnd) {
        const size = Math.ceil(radius * 8);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext('2d');
        const mid = size / 2;
        const core = ctx.createRadialGradient(mid, mid, 0, mid, mid, radius * 1.25);
        core.addColorStop(0, 'rgba(244,242,236,0.6)');
        core.addColorStop(0.62, 'rgba(244,242,236,0.5)');
        core.addColorStop(0.8, 'rgba(244,242,236,0.07)');
        core.addColorStop(1, 'rgba(244,242,236,0)');
        ctx.fillStyle = core;
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = SPRAY;
        for (let i = 0; i < 30; i++) {
            const angle = rnd() * Math.PI * 2;
            const distance = radius * (0.7 + Math.abs(gauss(rnd)) * 0.62);
            const dot = Math.max(0.35, radius * (0.02 + rnd() * rnd() * 0.05));
            ctx.globalAlpha = 0.25 + rnd() * 0.5;
            ctx.beginPath();
            ctx.arc(mid + Math.cos(angle) * distance, mid + Math.sin(angle) * distance, dot, 0, 7);
            ctx.fill();
        }
        return canvas;
    }

    // Each tool returns { start, duration, draw(progress) }; draw only ever adds paint.

    function sprayStrokes(ctx, scale, strokes, radius, start, duration, rnd) {
        const puffs = Array.from({ length: 14 }, () => puff(radius * scale, rnd));
        const spots = [];
        for (const stroke of strokes) {
            const phase = rnd() * 7;
            stroke.forEach((p, i) => {
                // Paint pools where the can starts; the line thins as it flicks away
                const left = stroke.length - 1 - i;
                const flick = stroke.length > 12 ? 0.3 * Math.exp(-left / 6) : 0;
                spots.push([p[0], p[1], 1 + 0.18 * Math.exp(-i / 5) - flick + 0.09 * Math.sin(i / 11 + phase)]);
            });
        }
        let done = 0;
        return {
            start,
            duration,
            draw(progress) {
                const until = Math.floor(progress * spots.length);
                for (; done < until; done++) {
                    const [x, y, size] = spots[done];
                    const image = puffs[Math.floor(rnd() * puffs.length)];
                    const w = (image.width / scale) * size;
                    ctx.save();
                    ctx.translate(x, y);
                    ctx.rotate(rnd() * 7);
                    ctx.drawImage(image, -w / 2, -w / 2, w, w);
                    ctx.restore();
                    // The odd fat droplet spat out by the nozzle
                    if (rnd() < 0.09) {
                        const angle = rnd() * 7;
                        const distance = radius * (1.4 + rnd() * rnd() * 4);
                        ctx.fillStyle = SPRAY;
                        ctx.globalAlpha = 0.55 + rnd() * 0.45;
                        ctx.beginPath();
                        ctx.arc(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance, 0.25 + rnd() * rnd() * 1.1, 0, 7);
                        ctx.fill();
                        ctx.globalAlpha = 1;
                    }
                }
            },
        };
    }

    function drip(ctx, [x, y, length, width], start, rnd) {
        const phase = rnd() * 7;
        const step = 0.35;
        const count = Math.ceil(length / step);
        let done = 0;
        return {
            start,
            duration: 900 + length * 26,
            draw(progress) {
                // Runs fast while wet, then slows to a stop
                const until = Math.floor((1 - (1 - progress) ** 3) * count);
                for (; done < until; done++) {
                    const t = done / count;
                    const neck = 1 - 0.5 * Math.min(1, t * 3);
                    const bulb = 0.42 * Math.exp(-(((t - 1) * length) ** 2) / (width * width * 1.6));
                    const r = (width / 2) * (neck + bulb);
                    const cx = x + Math.sin(phase + t * length * 0.06) * 0.5;
                    const cy = y + t * length;
                    // Shaded edge first, then the lit body, so the run looks raised
                    // (skipped while still inside the letter)
                    if (t * length > 8) {
                        ctx.fillStyle = '#b9b7b1';
                        ctx.beginPath();
                        ctx.arc(cx + r * 0.16, cy, r, 0, 7);
                        ctx.fill();
                    }
                    ctx.fillStyle = SPRAY;
                    ctx.beginPath();
                    ctx.arc(cx - r * 0.12, cy - r * 0.15, r * 0.84, 0, 7);
                    ctx.fill();
                }
            },
        };
    }

    // One angry back-and-forth line over whatever the points cover
    function scribblePath(points, rnd) {
        const xs = points.map((p) => p[0]);
        const left = Math.min(...xs) - 8;
        const right = Math.max(...xs) + 8;
        const near = (x) => {
            const ys = points.filter((p) => Math.abs(p[0] - x) < 30).map((p) => p[1]);
            return [Math.min(...ys), Math.max(...ys)];
        };
        const zigs = 11;
        let d = '';
        for (let i = 0; i <= zigs; i++) {
            const x = left + ((right - left) * (i + (rnd() - 0.5) * 0.5)) / zigs;
            const [top, bottom] = near(x);
            const y = i % 2 ? top + rnd() * 7 : bottom - rnd() * 7;
            // Lean each peak so the line slants like a quick wrist movement
            const px = x + (i % 2 ? 9 : -9);
            d += i ? ` S${px + (i % 2 ? -3 : 3)} ${y} ${px} ${y}` : `M${px} ${y} C${px} ${y} ${px} ${y} ${px} ${y}`;
        }
        // Then straight back through the middle
        const [t1, b1] = near(right);
        const [t2, b2] = near(left);
        const mid = (left + right) / 2;
        const m1 = (t1 + b1) / 2;
        const m2 = (t2 + b2) / 2;
        return `${d} C${right + 14} ${m1 - 6} ${mid + 60} ${m1 + 6} ${mid} ${(m1 + m2) / 2} S${left + 40} ${m2 + 4} ${left - 2} ${m2 + 1}`;
    }

    // Chisel-tip marker: parallel bristle lines with a little dry streaking
    function markerStrokes(ctx, strokes, width, start, duration, rnd) {
        const bristles = Array.from({ length: 9 }, (_, i) => {
            const o = (i / 8 - 0.5) * width;
            return { x: o * 0.62, y: -o * 0.78, alpha: 0.62 + rnd() * 0.38 };
        });
        const segments = [];
        for (const stroke of strokes) {
            for (let i = 1; i < stroke.length; i++) segments.push([stroke[i - 1], stroke[i]]);
        }
        let done = 0;
        return {
            start,
            duration,
            draw(progress) {
                const until = Math.floor(progress * segments.length);
                ctx.lineCap = 'round';
                ctx.strokeStyle = RED;
                for (; done < until; done++) {
                    const [a, b] = segments[done];
                    for (const bristle of bristles) {
                        ctx.globalAlpha = bristle.alpha * (0.8 + rnd() * 0.2);
                        ctx.lineWidth = width * 0.24;
                        ctx.beginPath();
                        ctx.moveTo(a[0] + bristle.x, a[1] + bristle.y);
                        ctx.lineTo(b[0] + bristle.x, b[1] + bristle.y);
                        ctx.stroke();
                    }
                }
                ctx.globalAlpha = 1;
            },
        };
    }

    // Sizes the canvas to its element (plus bleed) and maps glyph units onto it
    function prepare(element, layout) {
        const canvas = element.querySelector('canvas');
        const css = element.clientWidth / layout.size[0];
        const scale = css * Math.min(window.devicePixelRatio || 1, 2);
        const width = layout.size[0] + BLEED * 2;
        const height = layout.size[1] + BLEED * 2;
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        canvas.style.width = `${width * css}px`;
        canvas.style.height = `${height * css}px`;
        canvas.style.left = canvas.style.top = `${-BLEED * css}px`;
        const ctx = canvas.getContext('2d');
        ctx.setTransform(scale, 0, 0, scale, BLEED * scale, BLEED * scale);
        return { ctx, scale };
    }

    function sprayText(element, layout, start, duration, seed) {
        const rnd = random(seed);
        const { ctx, scale } = prepare(element, layout);
        const radius = layout.r || 7.2;
        const strokes = layout.spray.flatMap(([text, x, y, size]) => write(text, x, y, size, radius * 0.2, rnd, 5));
        const jobs = [sprayStrokes(ctx, scale, strokes, radius, start, duration, rnd)];
        // Each drip lets go shortly after the can has passed over it
        const points = strokes.flat();
        for (const d of layout.drips) {
            let nearest = 0;
            let best = Infinity;
            points.forEach((p, i) => {
                const distance = Math.hypot(p[0] - d[0], p[1] - d[1]);
                if (distance < best) [best, nearest] = [distance, i];
            });
            const [x, y] = points[nearest];
            jobs.push(drip(ctx, [x, y, d[2], d[3]], start + (nearest / points.length) * duration + 180 + rnd() * 350, rnd));
        }
        return { jobs, ctx, rnd };
    }

    const headline = document.getElementById('headline');
    const names = [...document.querySelectorAll('[data-paint]')];
    const narrow = window.matchMedia('(max-width: 600px)');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

    const T = { spray: 350, sprayFor: 3000, note: 3600, noteFor: 1300, scribble: 5150, scribbleFor: 700, button: 5900, names: 6100 };

    function plan() {
        const layout = narrow.matches ? NARROW : WIDE;
        const { jobs, ctx, rnd } = sprayText(headline, layout, T.spray, T.sprayFor, 11);

        const { x, y, size, tilt, width: nib } = layout.note;
        const note = write('Web2, Web3, Web4?', x, y, size, 0.8, rnd, 6, tilt);
        jobs.push(markerStrokes(ctx, note, nib, T.note, T.noteFor, rnd));
        const scribble = [sample(scribblePath(note.flat(), rnd), 1, (px, py) => [px, py])];
        jobs.push(markerStrokes(ctx, scribble, nib * 0.9, T.scribble, T.scribbleFor, rnd));

        names.forEach((element, i) => {
            jobs.push(...sprayText(element, NAMES[element.dataset.paint], T.names + i * 750, 700, 31 + i).jobs);
        });

        const show = (selector, start) => ({
            start,
            duration: 1,
            draw: () => document.querySelector(selector).classList.add('show'),
        });
        jobs.push(show('.btn', T.button), show('.made-by', T.names));
        names.forEach((element, i) => jobs.push(show(`[data-paint="${element.dataset.paint}"]`, T.names + 900 + i * 750)));
        return jobs;
    }

    let frame = 0;
    let began = 0;

    function run(elapsedAtStart) {
        cancelAnimationFrame(frame);
        let jobs = plan();
        began = performance.now() - elapsedAtStart;
        const tick = () => {
            const now = performance.now() - began;
            jobs = jobs.filter((job) => {
                if (now < job.start) return true;
                const progress = Math.min(1, (now - job.start) / job.duration);
                job.draw(progress);
                return progress < 1;
            });
            if (jobs.length) frame = requestAnimationFrame(tick);
        };
        tick();
    }

    run(calm.matches ? Infinity : 0);

    // Repaint at the new size, picking up wherever the animation had got to
    let width = headline.clientWidth;
    let timer = 0;
    window.addEventListener('resize', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
            if (headline.clientWidth === width) return;
            width = headline.clientWidth;
            run(performance.now() - began);
        }, 120);
    });
})();
