'use strict';
const $ = id => document.getElementById(id);

// Traducciones de la interfaz
const words = {
    es: {
        triangleNote: 'Los ángulos de un triangulo deben sumar los exteriores 360º y los interiores 180°.',
        brand: 'Balizadores',
        tag: 'HERRAMIENTA PARA BALIZADORES',
        intro: 'Calcula los rumbos de las balizas de tu recorrido de forma rápida y sencilla.',
        angleNote: 'Los ángulos exterior e interior deben sumar 180°. Si no se cumple, los rumbos dependientes del ángulo aparecerán como “---------”.',
        guidelines: 'Directrices RFEV - El Angulo exterior desde el viento, para barcos sin spi y winsurfer 110º - Para barcos con spi 120º',
        choose: 'Selecciona el recorrido',
        trapezoidal: 'Trapezoidal',
        triangulo: 'Triángulo equilátero',
        select: 'Seleccionar Recorrido',
        back: '← Volver',
        wind: 'Viento (°)',
        outer: 'Ángulo exterior de 1 a 2 (°)',
        inner: 'Ángulo interior de 1 a 2 (°)',
        results: 'Rumbos',
        reset: 'Restablecer valores',
        invalid: 'Introduce valores válidos. Los ángulos deben sumar 180°.',
        install: 'Instalar aplicación',
        offline: 'Disponible sin conexión',
        offlinePending: 'Disponible sin conexión*',
        offlineHint: 'Requiere una primera carga mediante HTTPS o localhost.',
        finish: 'Llegada',
        portGate: 'Puerta Babor',
        starboardGate: 'Puerta Estribor',
        to: 'a'
    },
    en: {
        triangleNote: 'The exterior angles of a triangular course must total 360°, and the interior angles 180°.',
        brand: 'Mark Layers',
        tag: 'TOOL FOR MARK LAYERS',
        intro: 'Quickly and easily work out the compass bearings between your race marks.',
        angleNote: 'The exterior and interior angles must total 180°. Otherwise, the affected leg bearings will be displayed as “---------”.',
        guidelines: 'RFEV guidelines – Exterior angle from the wind direction: non-spinnaker boats and windsurfers 110°; spinnaker boats 120°.',
        choose: 'Choose your race course',
        trapezoidal: 'Trapezoid Course',
        triangulo: 'Equilateral Triangular Course',
        select: 'Select Race Course',
        back: '← Back',
        wind: 'Wind Direction (°)',
        outer: 'Exterior angle, Mark 1 to Mark 2 (°)',
        inner: 'Interior angle, Mark 1 to Mark 2 (°)',
        results: 'Compass Bearings',
        reset: 'Reset course settings',
        invalid: 'Enter a valid wind direction and angles totalling 180°.',
        install: 'Install app',
        offline: 'Available offline',
        offlinePending: 'Available offline*',
        offlineHint: 'Requires an initial load over HTTPS or localhost.',
        finish: 'Finish',
        portGate: 'Port Gate',
        starboardGate: 'Starboard Gate',
        to: 'to'
    }
};

// Valores iniciales y recorridos
const defaults = {
    trapezoidal: [270, 110, 70],
    triangulo: [260, 120, 60]
};
const routes = {
    trapezoidal: ['4 1', '1 4', '1 2', '2 1', '2 3', '3 2', '3 4', '4 3', '3 finish', 'finish 3',
        'portGate starboardGate', 'starboardGate portGate'],
    triangulo: ['3 1', '1 3', '1 2', '2 1', '2 3', '3 2']
};

// Cálculo de rumbos
function bearings(mode, w, o, i) {
    const valid = Number.isFinite(w) && w >= 0 && w <= 360;
    const e = w < 180 ? w + 360 : w;
    const norm = x => x > 360 ? x - 360 : x;
    const rev = x => x > 180 ? x - 180 : x + 180;
    const a = valid ? norm(e) : null, b = a === null ? null : rev(a);
    const ok = valid && Number.isFinite(o) && Number.isFinite(i) && o >= 0 && i >= 0 && Math.abs(o + i - 180) < 1e-8;
    const c = ok ? norm(e - (o || Math.abs(i - 180))) : null, d = c === null ? null : rev(c), f = ok ? norm(e + (o || Math.abs(i - 180))) : null, g = f === null ? null : rev(f);
    // Rumbos de la puerta: independientes de los ángulos del recorrido.
    const compass = x => {
        const wrapped = ((x % 360) + 360) % 360;
        return wrapped === 0 ? 360 : wrapped;
    };
    const portToStarboard = valid ? compass(w + 90) : null;
    const starboardToPort = valid ? compass(w - 90) : null;

    return mode === 'trapezoidal'
        ? [a, b, c, d, b, a, d, c, f, g, portToStarboard, starboardToPort]
        : [a, b, c, d, f, g];

}
if (typeof module !== 'undefined')
    module.exports = { bearings };

// Interfaz y eventos del navegador
if (typeof document !== 'undefined') {
    let lang = 'es';
    try {
        lang = localStorage.getItem('rumbos-language') === 'en' ? 'en' : 'es';
    }
    catch { }
    let mode = null;
    const t = k => words[lang][k];
    const vals = {
        trapezoidal: [...defaults.trapezoidal],
        triangulo: [...defaults.triangulo]
    };

    // Actualización del idioma y portada
    function render() {
        document.documentElement.lang = lang;
        document.title = t('brand');
        updateOfflineStatus();
        document.querySelectorAll('[data-t]').forEach(el => el.textContent = t(el.dataset.t));
        for (const l of ['es', 'en'])
            $(l).setAttribute('aria-pressed', String(l === lang));
        $('cards').replaceChildren();
        for (const m of Object.keys(defaults)) {
            const card = document.createElement('article');
            card.className = 'course';
            const h = document.createElement('h2');
            h.textContent = t(m);
            const img = new Image();
            img.src = 'images/' + m + '.png';
            img.alt = t(m);
            const btn = document.createElement('button');
            btn.textContent = t('select');
            btn.onclick = () => open(m);
            card.append(h, img, btn);
            $('cards').append(card);
        }
        if (mode)
            drawFields();
    }

    // Selección del recorrido
    function open(m) {
        mode = m;
        $('home').hidden = true;
        $('calc').hidden = false;
        drawFields();
        window.scrollTo(0, 0);
    }

    // Campos de entrada
    function drawFields() {
        $('angleNote').textContent = t(mode === 'triangulo' ? 'triangleNote' : 'angleNote');
        $('guidelines').hidden = mode === 'triangulo';
        $('guidelines').textContent = t('guidelines');
        $('courseTitle').textContent = t(mode);
        $('diagram').src = 'images/' + mode + '.png';
        $('diagram').alt = t(mode);
        $('fields').replaceChildren();
        ['wind', 'outer', 'inner'].forEach((k, j) => {
            const label = document.createElement('label');
            label.className = 'field';
            label.textContent = t(k);
            const input = document.createElement('input');
            input.type = 'number';
            input.inputMode = 'decimal';
            input.min = 0;
            input.max = j ? 180 : 360;
            input.step = 'any';
            input.value = vals[mode][j];
            input.oninput = () => {
                vals[mode][j] = input.value;
                calculate();
            };
            label.append(input);
            $('fields').append(label);
        });
        calculate();
    }

    // Estado de disponibilidad sin conexión
    function updateOfflineStatus() {
        const status = $('offline');
        const ready = status.dataset.ready === 'true';
        status.textContent = t(ready ? 'offline' : 'offlinePending');
        status.title = ready ? '' : t('offlineHint');
    }

    // Presentación de resultados
    function calculate() {
        const [w, o, i] = vals[mode].map(v => v === '' ? NaN : Number(v));
        const b = bearings(mode, w, o, i);
        $('warning').textContent = b.includes(null) ? t('invalid') : '';
        $('results').replaceChildren();
        for (let j = 0; j < b.length; j += 2) {
            const row = document.createElement('div');
            row.className = 'pair';
            for (let k = j; k < j + 2; k++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                const label = document.createElement('span');
                label.textContent = routes[mode][k]
                    .split(' ')
                    .map(mark => t(mark) || mark)
                    .join(' ' + t('to') + ' ');
                const value = document.createElement('strong');
                value.textContent = b[k] === null ? '---------' : Number(b[k].toFixed(8)) + '°';
                cell.append(label, value);
                row.append(cell);
            }
            $('results').append(row);
        }
    }
    for (const l of ['es', 'en'])
        $(l).onclick = () => {
            lang = l;
            try {
                localStorage.setItem('rumbos-language', l);
            }
            catch { }
            render();
        };
    $('back').onclick = () => {
        mode = null;
        $('calc').hidden = true;
        $('home').hidden = false;
    };
    $('reset').onclick = () => {
        vals[mode] = [...defaults[mode]];
        drawFields();
    };
    let prompt;
    render();
    window.addEventListener('beforeinstallprompt', e => {
        e.preventDefault();
        prompt = e;
        $('install').hidden = false;
    });
    $('install').onclick = async () => {
        if (prompt) {
            await prompt.prompt();
            prompt = null;
            $('install').hidden = true;
        }
    };
    if ('serviceWorker' in navigator && location.protocol !== 'file:')
        navigator.serviceWorker.register('./sw.js')
            .then(() => navigator.serviceWorker.ready)
            .then(() => {
                $('offline').dataset.ready = 'true';
                updateOfflineStatus();
            })
            .catch(() => { });
}
