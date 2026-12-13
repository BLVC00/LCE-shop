window.CustomModules = (() => {
    let sharedTvAudioCtx = null;
    function getSharedTvAudioCtx() {
        const A = window.AudioContext || window.webkitAudioContext;
        if (!A) return null;
        if (!sharedTvAudioCtx) sharedTvAudioCtx = new A();
        if (sharedTvAudioCtx.state === 'suspended') sharedTvAudioCtx.resume().catch(() => {});
        return sharedTvAudioCtx;
    }

    // =========================================================================
    // 1. РЕЕСТР ОРИГИНАЛЬНЫХ МОДУЛЕЙ + КРАН, СЛИВ И ПЕРЕРАБОТЧИК
    // =========================================================================
    const MODULES_REGISTRY = [
        {
            id: 'unified-monitor-unit',
            title: 'TV',
            sub: 'Нажмите, чтобы переключить канал или радиостанцию.',
            code: 'MOD • TV',
            accent: '#4af626',
            basePrice: 180,
            w: 240,
            h: 168,
            setupInstance(el) {
                el.style.cursor = 'pointer';
                el.innerHTML = '';

                const rotInner = document.createElement('div');
                rotInner.className = 'module-rot-inner';
                const canvas = document.createElement('canvas');
                canvas.width = 240;
                canvas.height = 168;
                canvas.style.cssText = 'width:100%;height:100%;display:block;filter:drop-shadow(3px 6px 10px rgba(0,0,0,.9));';
                rotInner.appendChild(canvas);
                el.appendChild(rotInner);

                const ctx = canvas.getContext('2d');
                const MEDIA_MODES = [
                    { channel: 'ВЕСТНИК КРЫЛА', freq: 'РАДИО ВЫКЛ', radio: false },
                    {
                        channel: 'ШКАТУЛКА БИБЛИОТЕКИ',
                        freq: 'FM 94.2 • ЧЕЛЕСТА И СТЕКЛО',
                        radio: true,
                        stepMs: 255,
                        leadWave: 'triangle',
                        harmonicMult: 2,
                        harmonicGain: 0.22,
                        cutoff: 2650,
                        echoDelay: 0.13,
                        bass: [146.83, 0, 220.00, 0, 116.54, 0, 174.61, 0, 130.81, 0, 196.00, 0, 110.00, 0, 138.59, 0],
                        lead: [587.33, 698.46, 880.00, 1174.66, 932.33, 880.00, 698.46, 659.25, 523.25, 659.25, 783.99, 1046.50, 880.00, 698.46, 554.37, 440.00]
                    },
                    {
                        channel: 'ПОЛЁТ ВАЛЬКИРИЙ',
                        freq: 'FM 88.5 • ВАГНЕР',
                        radio: true,
                        stepMs: 145,
                        leadWave: 'sawtooth',
                        harmonicMult: 0.5,
                        harmonicGain: 0.28,
                        cutoff: 1900,
                        echoDelay: 0.11,
                        bass: [123.47, 185.00, 246.94, 123.47, 185.00, 246.94, 123.47, 185.00, 246.94, 123.47, 185.00, 246.94, 110.00, 164.81, 220.00, 110.00, 164.81, 220.00, 123.47, 185.00, 246.94, 123.47, 185.00, 246.94],
                        lead: [493.88, 369.99, 493.88, 587.33, 0, 0, 493.88, 0, 0, 587.33, 493.88, 587.33, 739.99, 0, 0, 587.33, 0, 0, 739.99, 587.33, 739.99, 880.00, 0, 0, 440.00, 0, 0, 587.33, 440.00, 587.33, 739.99, 0, 0, 493.88, 0, 0]
                    },
                    {
                        channel: 'ТЕАТР ПОРТРЕТОВ',
                        freq: 'FM 91.7 • МИНОРНЫЙ КЛАВЕСИН',
                        radio: true,
                        stepMs: 215,
                        leadWave: 'sawtooth',
                        harmonicMult: 2,
                        harmonicGain: 0.16,
                        cutoff: 1950,
                        echoDelay: 0.10,
                        bass: [130.81, 0, 196.00, 130.81, 103.83, 0, 155.56, 103.83, 116.54, 0, 174.61, 116.54, 98.00, 123.47, 146.83, 196.00],
                        lead: [523.25, 622.25, 783.99, 622.25, 415.30, 523.25, 622.25, 523.25, 466.16, 587.33, 698.46, 587.33, 493.88, 587.33, 783.99, 987.77]
                    },
                    {
                        channel: 'ДОЖДЬ НАД ПЕРЕУЛКАМИ',
                        freq: 'FM 101.8 • НОЧНОЕ ФОРТЕПИАНО',
                        radio: true,
                        stepMs: 350,
                        leadWave: 'sine',
                        harmonicMult: 2,
                        harmonicGain: 0.14,
                        cutoff: 1750,
                        echoDelay: 0.18,
                        bass: [87.31, 130.81, 174.61, 207.65, 65.41, 130.81, 155.56, 196.00, 69.30, 138.59, 174.61, 207.65, 65.41, 123.47, 146.83, 196.00],
                        lead: [523.25, 0, 622.25, 698.46, 783.99, 0, 622.25, 587.33, 554.37, 0, 698.46, 830.61, 783.99, 0, 587.33, 493.88]
                    },
                    {
                        channel: 'ЧАСЫ ПОСЛЕДНЕГО ПОЕЗДА',
                        freq: 'FM 106.4 • ПУЛЬС КРЫЛА',
                        radio: true,
                        stepMs: 225,
                        leadWave: 'triangle',
                        harmonicMult: 0.5,
                        harmonicGain: 0.24,
                        cutoff: 2100,
                        echoDelay: 0.15,
                        bass: [110.00, 110.00, 164.81, 110.00, 87.31, 87.31, 130.81, 87.31, 98.00, 98.00, 146.83, 98.00, 82.41, 123.47, 164.81, 207.65],
                        lead: [659.25, 0, 659.25, 698.46, 659.25, 587.33, 523.25, 587.33, 659.25, 0, 783.99, 698.46, 659.25, 587.33, 493.88, 415.30]
                    },
                    {
                        channel: 'КОЛЫБЕЛЬНАЯ БЕЗ СНА',
                        freq: 'FM 83.6 • ТИХИЙ ПЕРЕЗВОН',
                        radio: true,
                        stepMs: 330,
                        leadWave: 'sine',
                        harmonicMult: 3,
                        harmonicGain: 0.08,
                        cutoff: 2400,
                        echoDelay: 0.20,
                        bass: [146.83, 0, 220.00, 0, 130.81, 0, 196.00, 0, 116.54, 0, 174.61, 0, 110.00, 0, 164.81, 0],
                        lead: [880.00, 698.46, 587.33, 659.25, 783.99, 587.33, 523.25, 587.33, 698.46, 587.33, 466.16, 523.25, 659.25, 554.37, 440.00, 554.37]
                    }
                ];

                const instState = {
                    mediaIdx: 0,
                    phase: 0,
                    radioStep: 0,
                    lastFrameTs: 0,
                    lastAudioTs: 0,
                    rafId: null
                };

                function playMiliNote(f, d, p, t = 'triangle', dl = 0, cutoff = 2200, harmMult = 2, harmGain = 0.16) {
                    if (document.hidden || !f) return;
                    const ctx = getSharedTvAudioCtx();
                    if (!ctx) return;
                    const n = ctx.currentTime + dl;
                    const o = ctx.createOscillator();
                    const o2 = ctx.createOscillator();
                    const fl = ctx.createBiquadFilter();
                    const g = ctx.createGain();
                    const g2 = ctx.createGain();
                    o.type = t;
                    o.frequency.setValueAtTime(f, n);
                    o2.type = 'sine';
                    o2.frequency.setValueAtTime(f * harmMult, n);
                    g2.gain.setValueAtTime(harmGain, n);
                    fl.type = 'lowpass';
                    fl.frequency.setValueAtTime(t === 'sine' && f < 260 ? 460 : cutoff, n);
                    fl.frequency.exponentialRampToValueAtTime(t === 'sine' && f < 260 ? 210 : Math.max(420, cutoff * 0.32), n + d);
                    g.gain.setValueAtTime(1e-4, n);
                    g.gain.linearRampToValueAtTime(p, n + 0.010);
                    g.gain.exponentialRampToValueAtTime(1e-4, n + d);
                    o.connect(fl);
                    o2.connect(g2);
                    g2.connect(fl);
                    fl.connect(g);
                    g.connect(ctx.destination);
                    o.start(n);
                    o2.start(n);
                    o.stop(n + d + 0.03);
                    o2.stop(n + d + 0.03);
                }

                function drawMonitor() {
                    const W = 240, H = 168;
                    const isPowerOff = document.body.classList.contains('lights-off');
                    const m = MEDIA_MODES[instState.mediaIdx];
                    if (!isPowerOff) {
                        instState.phase = (instState.phase + 0.14) % (Math.PI * 20);
                    }
                    ctx.clearRect(0, 0, W, H);
                    ctx.fillStyle = '#2b3136';
                    ctx.fillRect(W / 2 - 18, H - 16, 36, 16);
                    ctx.strokeStyle = '#c9923e';
                    ctx.lineWidth = 1.5;
                    ctx.strokeRect(W / 2 - 18, H - 16, 36, 16);
                    ctx.fillStyle = '#362015';
                    ctx.beginPath();
                    ctx.roundRect(4, 3, W - 8, H - 18, 4);
                    ctx.fill();
                    ctx.strokeStyle = '#88939c';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                    ctx.fillStyle = isPowerOff ? '#050706' : '#09120d';
                    ctx.beginPath();
                    ctx.roundRect(12, 10, W - 24, H - 32, 3);
                    ctx.fill();

                    if (isPowerOff) {
                        ctx.fillStyle = '#3a423d';
                        ctx.font = 'bold 12px Share Tech Mono, monospace';
                        ctx.textAlign = 'center';
                        ctx.fillText('НЕТ ПИТАНИЯ', W / 2, 78);
                        return;
                    }

                    ctx.strokeStyle = 'rgba(74,246,38,0.08)';
                    ctx.lineWidth = 1;
                    for (let sy = 14; sy < H - 24; sy += 4) {
                        ctx.beginPath();
                        ctx.moveTo(14, sy);
                        ctx.lineTo(W - 14, sy);
                        ctx.stroke();
                    }
                    ctx.fillStyle = '#ff9d2e';
                    ctx.font = 'bold 13.5px Chakra Petch, sans-serif';
                    ctx.textAlign = 'center';
                    ctx.fillText(m.channel, W / 2, 29);
                    ctx.strokeStyle = m.radio ? '#4af626' : '#384f3c';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.arc(W / 2, 65, 17 + (m.radio ? Math.sin(instState.phase) * 2 : 0), 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.strokeStyle = 'rgba(74, 246, 38, 0.35)';
                    ctx.lineWidth = 1.2;
                    ctx.beginPath();
                    ctx.moveTo(20, 96);
                    ctx.lineTo(W - 20, 96);
                    ctx.stroke();
                    ctx.fillStyle = m.radio ? '#4af626' : '#5c7861';
                    ctx.font = 'bold 11px Share Tech Mono, monospace';
                    ctx.textAlign = 'left';
                    ctx.fillText(m.freq, 20, 116);
                    for (let i = 0; i < 6; i++) {
                        const bH = m.radio ? 4 + Math.abs(Math.sin(instState.phase * 1.8 + i)) * 11 : 3;
                        ctx.fillStyle = m.radio ? '#ff9d2e' : '#2b382e';
                        ctx.fillRect(W - 58 + i * 6, 118 - bH, 3.5, bH);
                    }
                }

                el.addEventListener('click', () => {
                    if (document.body.classList.contains('module-edit-mode')) return;
                    if (document.body.classList.contains('lights-off')) {
                        drawMonitor();
                        if (window.BoothModules && typeof window.BoothModules.playTone === 'function') {
                            window.BoothModules.playTone('err');
                        }
                        return;
                    }
                    instState.mediaIdx = (instState.mediaIdx + 1) % MEDIA_MODES.length;
                    instState.radioStep = 0;
                    drawMonitor();
                    if (window.BoothModules && typeof window.BoothModules.playTone === 'function') {
                        window.BoothModules.playTone('click');
                    }
                });

                function startLoop() {
                    if (instState.rafId !== null) return;
                    function tick(now) {
                        if (!el.isConnected) {
                            instState.rafId = null;
                            return;
                        }
                        if (!document.hidden) {
                            if (now - instState.lastFrameTs >= 33.33) {
                                instState.lastFrameTs = now;
                                drawMonitor();
                            }
                            const isPowerOff = document.body.classList.contains('lights-off');
                            const m = MEDIA_MODES[instState.mediaIdx];
                            const stepMs = m.stepMs || 290;
                            if (!isPowerOff && m.radio && now - instState.lastAudioTs >= stepMs) {
                                instState.lastAudioTs = now;
                                const step = instState.radioStep++;
                                const lf = m.lead[step % m.lead.length];
                                const bf = m.bass[step % m.bass.length];
                                const wave = m.leadWave || 'triangle';
                                const cut = m.cutoff || 2200;
                                const echo = m.echoDelay || 0.14;
                                const harmMult = m.harmonicMult || 2;
                                const harmGain = typeof m.harmonicGain === 'number' ? m.harmonicGain : 0.16;
                                const gain = wave === 'sawtooth' ? 0.016 : 0.024;
                                if (bf) playMiliNote(bf, 0.82, 0.026, 'sine', 0, 460, 2, 0);
                                if (lf) {
                                    playMiliNote(lf, 0.56, gain, wave, 0, cut, harmMult, harmGain);
                                    playMiliNote(lf, 0.52, gain * 0.36, 'sine', echo, cut * 0.72, 2, 0.05);
                                }
                            }
                        }
                        instState.rafId = requestAnimationFrame(tick);
                    }
                    instState.rafId = requestAnimationFrame(tick);
                }

                el._onPack = () => {
                    if (instState.rafId !== null) {
                        cancelAnimationFrame(instState.rafId);
                        instState.rafId = null;
                    }
                };
                el._onUnpack = () => {
                    drawMonitor();
                    startLoop();
                };

                drawMonitor();
                startLoop();
            }
        },
        {
            id: 'wall-showcase-niche',
            title: 'Витрина',
            sub: 'Стеклянная витрина для демонстрации товаров посетителям.',
            code: 'MOD • BOX',
            accent: '#4ad4f6',
            basePrice: 150,
            w: 216,
            h: 312,
            reflowGrid: true,
            editOnlyTip: true,
            setupInstance(el, uniqueId) {
                el.innerHTML = '';
                const inner = document.createElement('div');
                inner.className = 'showcase-inner drop-zone';
                inner.dataset.zone = uniqueId;
                inner.dataset.baseZw = '216';
                inner.dataset.baseZh = '312';
                el.appendChild(inner);
            }
        },
        {
            id: 'wall-trash-hatch',
            title: 'Мусорка',
            sub: 'Сбросьте сюда лишние предметы или нажмите, чтобы открыть люк.',
            code: 'MOD • BIN',
            accent: '#b8251e',
            basePrice: 95,
            w: 144,
            h: 96,
            setupInstance(el, uniqueId, instanceIndex) {
                el.style.cursor = 'pointer';
                el.innerHTML = '';

                const rotInner = document.createElement('div');
                rotInner.className = 'module-rot-inner';
                const canvas = document.createElement('canvas');
                canvas.width = 144;
                canvas.height = 96;
                canvas.style.cssText = 'width:100%;height:100%;display:block;filter:drop-shadow(0 5px 9px rgba(0,0,0,.9));';
                rotInner.appendChild(canvas);
                el.appendChild(rotInner);

                const ctx = canvas.getContext('2d');
                const lazyMenuId = `trash-popup-${uniqueId}`;
                const binState = {
                    hover: false,
                    anim: 0,
                    isOpen: false,
                    storedProps: [],
                    rafId: null
                };

                function drawHatch() {
                    const W = 144, H = 96, r = binState.anim;
                    const count = binState.storedProps.length;
                    ctx.clearRect(0, 0, W, H);
                    ctx.fillStyle = '#252b30';
                    ctx.strokeStyle = '#88939c';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.roundRect(1, 1, W - 2, H - 2, 3);
                    ctx.fill();
                    ctx.stroke();
                    ctx.fillStyle = '#362015';
                    ctx.fillRect(10, 5, W - 20, 15);
                    ctx.fillStyle = r > 0.2 ? '#4af626' : count > 0 ? '#ff9d2e' : '#6c7780';
                    ctx.beginPath();
                    ctx.arc(19, 12.5, 2.8, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#ebd8be';
                    ctx.font = 'bold 9.5px Chakra Petch, sans-serif';
                    ctx.textAlign = 'center';
                    ctx.fillText(`МУСОРКА #${instanceIndex}`, W / 2 + 5, 16);
                    const cX = 12, cY = 22, cW = W - 24, cH = H - 30;
                    ctx.fillStyle = '#0c0e10';
                    ctx.fillRect(cX, cY, cW, cH);
                    const dT = cY + r * (cH * 0.44), dB = cY + cH, fl = r * 8, dH = dB - dT;
                    ctx.fillStyle = '#394147';
                    ctx.strokeStyle = '#121517';
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.moveTo(cX - fl, dT);
                    ctx.lineTo(cX + cW + fl, dT);
                    ctx.lineTo(cX + cW, dB);
                    ctx.lineTo(cX, dB);
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();
                    const sY = Math.max(0.45, 1 - r * 0.55);
                    const gw = 46, gh = Math.max(4, Math.round(7 * sY));
                    const gx = Math.round(W / 2 - gw / 2), gy = Math.round(dT + Math.max(4, dH * 0.16));
                    ctx.fillStyle = '#1f2428';
                    ctx.beginPath();
                    ctx.roundRect(gx, gy, gw, gh, 2);
                    ctx.fill();
                    ctx.strokeStyle = '#0d0f10';
                    ctx.lineWidth = 1.1;
                    ctx.stroke();
                    ctx.strokeStyle = '#c9923e';
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(gx + 2, gy + gh + 0.5);
                    ctx.lineTo(gx + gw - 2, gy + gh + 0.5);
                    ctx.stroke();
                    ctx.fillStyle = '#2b3136';
                    ctx.fillRect(gx + 5, gy + 1.5, gw - 10, Math.max(1.5, gh - 3));
                }

                function ensureTrashLazyMenu() {
                    if (!window.BoothModules || typeof window.BoothModules.registerLazyMenu !== 'function') return;
                    window.BoothModules.registerLazyMenu(lazyMenuId, () => {
                        const stage = document.getElementById('booth-stage');
                        const popup = document.createElement('div');
                        popup.className = 'draggable-popup';
                        popup.style.cssText = `left:${Math.min(1260, 220 + (instanceIndex - 1) * 40)}px;top:${Math.min(680, 480 + (instanceIndex - 1) * 30)}px;width:268px;height:174px;`;

                        const bar = document.createElement('div');
                        bar.className = 'popup-bar';
                        const titleSpan = document.createElement('span');
                        const closeBtn = document.createElement('button');
                        closeBtn.className = 'popup-x';
                        closeBtn.textContent = '✕';
                        bar.appendChild(titleSpan);
                        bar.appendChild(closeBtn);

                        const inner = document.createElement('div');
                        inner.className = 'popup-inner grid-drop-zone drop-zone';
                        inner.dataset.zone = `${uniqueId}-bin`;
                        inner.dataset.baseZw = '264';
                        inner.dataset.baseZh = '144';

                        popup.appendChild(bar);
                        popup.appendChild(inner);
                        if (stage) stage.appendChild(popup);

                        function syncTitle() {
                            const c = inner.querySelectorAll('.stage-prop').length;
                            titleSpan.textContent = c > 0
                                ? `УТИЛИЗАТОР #${instanceIndex} (ВНУТРИ: ${c})`
                                : `УТИЛИЗАТОР #${instanceIndex} (ПУСТО)`;
                            drawHatch();
                        }

                        const obs = new MutationObserver(() => {
                            binState.storedProps = Array.from(inner.querySelectorAll('.stage-prop'));
                            syncTitle();
                        });
                        obs.observe(inner, { childList: true });

                        function closePopup() {
                            binState.isOpen = false;
                            binState.hover = false;
                            binState.anim = 0;
                            popup.classList.remove('open');
                            drawHatch();
                        }

                        closeBtn.addEventListener('click', () => {
                            if (window.BoothModules && typeof window.BoothModules.playTone === 'function') {
                                window.BoothModules.playTone('click');
                            }
                            closePopup();
                        });

                        return {
                            open() {
                                binState.isOpen = true;
                                binState.storedProps.forEach(p => {
                                    if (p.parentElement !== inner) inner.appendChild(p);
                                });
                                syncTitle();
                                popup.classList.add('open');
                                drawHatch();
                            },
                            close: closePopup,
                            getStoredProps() {
                                return binState.storedProps.filter(p => p && (p.parentElement === inner || !p.isConnected));
                            },
                            acceptItem(propEl) {
                                const w = +(propEl.dataset.w || 48);
                                const h = +(propEl.dataset.h || 48);
                                const cols = Math.max(1, Math.floor(264 / 24));
                                const rows = Math.max(1, Math.floor(144 / 24));
                                for (let r = 0; r < rows; r++) {
                                    for (let c = 0; c < cols; c++) {
                                        const tx = c * 24;
                                        const ty = r * 24;
                                        if (tx + w > 264 || ty + h > 144) continue;
                                        const busy = Array.from(inner.querySelectorAll('.stage-prop')).some(other => {
                                            const ox = parseFloat(other.style.left) || 0;
                                            const oy = parseFloat(other.style.top) || 0;
                                            const ow = +(other.dataset.w || 48);
                                            const oh = +(other.dataset.h || 48);
                                            return !(tx + w <= ox || ox + ow <= tx || ty + h <= oy || oy + oh <= ty);
                                        });
                                        if (!busy) {
                                            propEl.style.left = `${tx}px`;
                                            propEl.style.top = `${ty}px`;
                                            inner.appendChild(propEl);
                                            binState.storedProps = Array.from(inner.querySelectorAll('.stage-prop'));
                                            syncTitle();
                                            return true;
                                        }
                                    }
                                }
                                return false;
                            }
                        };
                    });
                }

                ensureTrashLazyMenu();

                el._getContainedProps = () => binState.storedProps.slice();

                el.addEventListener('mouseenter', () => {
                    if (!document.body.classList.contains('module-edit-mode')) {
                        binState.hover = true;
                    }
                });
                el.addEventListener('mouseleave', () => { binState.hover = false; });
                el.addEventListener('click', () => {
                    if (document.body.classList.contains('module-edit-mode')) return;
                    if (window.BoothModules && typeof window.BoothModules.playTone === 'function') {
                        window.BoothModules.playTone('click');
                    }
                    if (!binState.isOpen) {
                        window.BoothModules.openLazyMenu(lazyMenuId);
                    } else {
                        window.BoothModules.closeLazyMenu(lazyMenuId);
                    }
                });

                el._onDropOverModule = grabbed => {
                    if (!grabbed || grabbed.dataset.packedModule) return false;
                    const inst = window.BoothModules.openLazyMenu(lazyMenuId);
                    if (inst && typeof inst.acceptItem === 'function') {
                        const wasOpen = binState.isOpen;
                        const accepted = inst.acceptItem(grabbed);
                        if (!wasOpen) {
                            window.BoothModules.closeLazyMenu(lazyMenuId);
                        }
                        if (accepted) {
                            if (window.BoothModules && typeof window.BoothModules.playTone === 'function') {
                                window.BoothModules.playTone('drop');
                            }
                            return true;
                        }
                    }
                    return false;
                };

                function startHatchLoop() {
                    if (binState.rafId !== null) return;
                    function tickHatch() {
                        if (!el.isConnected) {
                            binState.rafId = null;
                            return;
                        }
                        if (!document.hidden) {
                            const target = (!document.body.classList.contains('module-edit-mode') && (binState.hover || binState.isOpen)) ? 1 : 0;
                            if (Math.abs(target - binState.anim) > 0.005) {
                                binState.anim += (target - binState.anim) * 0.25;
                                drawHatch();
                            }
                        }
                        binState.rafId = requestAnimationFrame(tickHatch);
                    }
                    binState.rafId = requestAnimationFrame(tickHatch);
                }

                el._onPack = () => {
                    binState.isOpen = false;
                    binState.hover = false;
                    binState.anim = 0;
                    if (binState.rafId !== null) {
                        cancelAnimationFrame(binState.rafId);
                        binState.rafId = null;
                    }
                    if (window.BoothModules && typeof window.BoothModules.closeLazyMenu === 'function') {
                        window.BoothModules.closeLazyMenu(lazyMenuId);
                    }
                    drawHatch();
                };

                el._onUnpack = () => {
                    binState.isOpen = false;
                    binState.hover = false;
                    binState.anim = 0;
                    drawHatch();
                    startHatchLoop();
                };

                drawHatch();
                startHatchLoop();
            }
        },
        {
            id: 'mod-shelf-1',
            title: 'Полка',
            sub: 'Настенный стеллаж для запасов и инвентаря.',
            code: 'MOD • RACK',
            accent: '#c9923e',
            basePrice: 110,
            w: 312,
            h: 168,
            reflowGrid: true,
            editOnlyTip: true,
            className: 'shelf-module',
            setupInstance(el, uniqueId) {
                el.innerHTML = '';
                const zone = document.createElement('div');
                zone.id = `shelf-zone-${uniqueId}`;
                zone.className = 'cabinet-shelf-zone grid-drop-zone drop-zone';
                zone.dataset.zone = uniqueId;
                zone.dataset.baseZw = '288';
                zone.dataset.baseZh = '144';
                el.appendChild(zone);
            }
        },
        {
            id: 'mod-faucet-1',
            title: 'Кран',
            sub: 'Поднесите пустую или водную капсулу, чтобы набрать чистую воду.',
            code: 'MOD • TAP',
            accent: '#3498db',
            basePrice: 135,
            w: 72,
            h: 72,
            setupInstance(el) {
                el.innerHTML = '';

                const rotInner = document.createElement('div');
                rotInner.className = 'module-rot-inner';
                const canvas = document.createElement('canvas');
                canvas.width = 144;
                canvas.height = 144;
                canvas.style.cssText = 'width:100%;height:100%;display:block;filter:drop-shadow(0 5px 8px rgba(0,0,0,.92));';
                rotInner.appendChild(canvas);
                el.appendChild(rotInner);

                const ctx = canvas.getContext('2d');
                let accumMs = 0;
                let lastTs = 0;
                let rafId = null;

                function drawFaucet() {
                    const W = 144, H = 144, cx = 72;
                    ctx.clearRect(0, 0, W, H);
                    ctx.strokeStyle = '#0e1114';
                    ctx.lineWidth = 3.2;
                    ctx.lineJoin = 'round';
                    ctx.lineCap = 'round';

                    const plateGrad = ctx.createRadialGradient(cx - 12, 34, 6, cx, 42, 48);
                    plateGrad.addColorStop(0, '#a6b1ba');
                    plateGrad.addColorStop(0.55, '#59636b');
                    plateGrad.addColorStop(1, '#262b30');
                    ctx.fillStyle = plateGrad;
                    ctx.beginPath();
                    ctx.ellipse(cx, 44, 46, 32, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();

                    ctx.strokeStyle = '#c9923e';
                    ctx.lineWidth = 2.4;
                    ctx.beginPath();
                    ctx.ellipse(cx, 44, 37, 25, 0, 0, Math.PI * 2);
                    ctx.stroke();

                    ctx.fillStyle = '#e6c384';
                    [[cx - 29, 32], [cx + 29, 32], [cx - 29, 56], [cx + 29, 56]].forEach(([bx, by]) => {
                        ctx.beginPath();
                        ctx.arc(bx, by, 2.8, 0, Math.PI * 2);
                        ctx.fill();
                    });

                    const neckGrad = ctx.createLinearGradient(cx - 24, 0, cx + 24, 0);
                    neckGrad.addColorStop(0, '#384047');
                    neckGrad.addColorStop(0.35, '#c2ccd4');
                    neckGrad.addColorStop(0.75, '#727d87');
                    neckGrad.addColorStop(1, '#272c30');
                    ctx.fillStyle = neckGrad;
                    ctx.strokeStyle = '#0e1114';
                    ctx.lineWidth = 3.2;
                    ctx.beginPath();
                    ctx.roundRect(cx - 22, 30, 44, 38, 10);
                    ctx.fill();
                    ctx.stroke();

                    ctx.fillStyle = '#c9923e';
                    ctx.fillRect(cx - 8, 12, 16, 18);
                    ctx.strokeRect(cx - 8, 12, 16, 18);

                    ctx.fillStyle = '#b8251e';
                    ctx.beginPath();
                    ctx.roundRect(cx - 34, 8, 68, 11, 5);
                    ctx.fill();
                    ctx.stroke();
                    ctx.fillStyle = '#ff9d2e';
                    ctx.beginPath();
                    ctx.arc(cx, 13.5, 6.5, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();

                    const bodyGrad = ctx.createRadialGradient(cx - 10, 62, 6, cx, 72, 34);
                    bodyGrad.addColorStop(0, '#dce4eb');
                    bodyGrad.addColorStop(0.5, '#7e8994');
                    bodyGrad.addColorStop(1, '#2c3238');
                    ctx.fillStyle = bodyGrad;
                    ctx.beginPath();
                    ctx.arc(cx, 72, 30, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();

                    const spoutGrad = ctx.createLinearGradient(cx - 22, 0, cx + 22, 0);
                    spoutGrad.addColorStop(0, '#343b42');
                    spoutGrad.addColorStop(0.4, '#b8c3cc');
                    spoutGrad.addColorStop(1, '#23282c');
                    ctx.fillStyle = spoutGrad;
                    ctx.beginPath();
                    ctx.moveTo(cx - 17, 94);
                    ctx.lineTo(cx + 17, 94);
                    ctx.lineTo(cx + 24, 122);
                    ctx.lineTo(cx - 24, 122);
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();

                    ctx.fillStyle = '#c9923e';
                    ctx.fillRect(cx - 25, 117, 50, 7);
                    ctx.strokeRect(cx - 25, 117, 50, 7);

                    ctx.fillStyle = '#121619';
                    ctx.beginPath();
                    ctx.ellipse(cx, 127, 23, 7, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                }

                function startLoop() {
                    if (rafId !== null) return;
                    lastTs = performance.now();
                    function tickFaucet(now) {
                        if (!el.isConnected) {
                            rafId = null;
                            accumMs = 0;
                            return;
                        }
                        if (!document.hidden) {
                            const dt = lastTs ? Math.min(200, now - lastTs) : 0;
                            lastTs = now;

                            const grabbed = document.querySelector('.stage-prop.grabbed');
                            if (grabbed && grabbed.dataset.isContainer === '1') {
                                const r = el.getBoundingClientRect();
                                const gr = grabbed.getBoundingClientRect();
                                const overlaps = !(gr.right < r.left || gr.left > r.right || gr.bottom < r.top || gr.top > r.bottom);
                                if (overlaps) {
                                    accumMs += dt;
                                    const steps = Math.floor(accumMs / 60);
                                    if (steps >= 1) {
                                        accumMs -= steps * 60;
                                        const maxMl = Math.max(1, Math.round(Number(grabbed.dataset.maxMl || 50)));
                                        const addMl = steps * Math.max(1, Math.round(maxMl / 45));
                                        if (window.LootModule && typeof window.LootModule.fillContainerWithLiquid === 'function') {
                                            window.LootModule.fillContainerWithLiquid(grabbed, 'water', addMl);
                                        }
                                    }
                                } else {
                                    accumMs = 0;
                                }
                            } else {
                                accumMs = 0;
                            }
                        } else {
                            lastTs = now;
                        }
                        rafId = requestAnimationFrame(tickFaucet);
                    }
                    rafId = requestAnimationFrame(tickFaucet);
                }

                el._onPack = () => {
                    if (rafId !== null) {
                        cancelAnimationFrame(rafId);
                        rafId = null;
                    }
                    accumMs = 0;
                };
                el._onUnpack = () => {
                    drawFaucet();
                    startLoop();
                };

                drawFaucet();
                startLoop();
            }
        },
        {
            id: 'mod-drain-1',
            title: 'Слив',
            sub: 'Поднесите капсулу с жидкостью к решётке, чтобы слить содержимое.',
            code: 'MOD • DRAIN',
            accent: '#7f8c8d',
            basePrice: 80,
            w: 72,
            h: 48,
            setupInstance(el) {
                el.innerHTML = '';

                const rotInner = document.createElement('div');
                rotInner.className = 'module-rot-inner';
                const canvas = document.createElement('canvas');
                canvas.width = 144;
                canvas.height = 96;
                canvas.style.cssText = 'width:100%;height:100%;display:block;filter:drop-shadow(0 4px 7px rgba(0,0,0,.9));';
                rotInner.appendChild(canvas);
                el.appendChild(rotInner);

                const ctx = canvas.getContext('2d');
                let drainGlowColor = null;
                let accumMs = 0;
                let lastTs = 0;
                let rafId = null;

                function drawDrain() {
                    const W = 144, H = 96;
                    ctx.clearRect(0, 0, W, H);
                    ctx.strokeStyle = '#0d0f10';
                    ctx.lineWidth = 3.2;

                    const plateGrad = ctx.createLinearGradient(0, 8, 0, H - 8);
                    plateGrad.addColorStop(0, '#78828a');
                    plateGrad.addColorStop(0.5, '#464e54');
                    plateGrad.addColorStop(1, '#262b30');
                    ctx.fillStyle = plateGrad;
                    ctx.beginPath();
                    ctx.roundRect(10, 10, W - 20, H - 20, 8);
                    ctx.fill();
                    ctx.stroke();

                    ctx.fillStyle = '#0a0c0e';
                    ctx.beginPath();
                    ctx.roundRect(22, 22, W - 44, H - 44, 4);
                    ctx.fill();

                    if (drainGlowColor) {
                        ctx.fillStyle = drainGlowColor;
                        ctx.globalAlpha = 0.72;
                        ctx.fillRect(24, 24, W - 48, H - 48);
                        ctx.globalAlpha = 1;
                    }

                    ctx.fillStyle = '#32383e';
                    const slotX = [32, 54, 76, 98];
                    for (let i = 0; i < slotX.length; i++) {
                        ctx.beginPath();
                        ctx.roundRect(slotX[i], 24, 12, H - 48, 3);
                        ctx.fill();
                        ctx.stroke();
                    }
                }

                function startLoop() {
                    if (rafId !== null) return;
                    lastTs = performance.now();
                    function tickDrain(now) {
                        if (!el.isConnected) {
                            rafId = null;
                            accumMs = 0;
                            return;
                        }
                        if (!document.hidden) {
                            const dt = lastTs ? Math.min(200, now - lastTs) : 0;
                            lastTs = now;

                            const grabbed = document.querySelector('.stage-prop.grabbed');
                            if (grabbed && grabbed.dataset.isContainer === '1') {
                                const r = el.getBoundingClientRect();
                                const gr = grabbed.getBoundingClientRect();
                                const overlaps = !(gr.right < r.left || gr.left > r.right || gr.bottom < r.top || gr.top > r.bottom);
                                if (overlaps) {
                                    const ml = Math.max(0, Math.round(Number(grabbed.dataset.liquidMl || 0)));
                                    const liqType = grabbed.dataset.liquidType || '';
                                    if (ml > 0 && liqType) {
                                        accumMs += dt;
                                        const steps = Math.floor(accumMs / 50);
                                        if (steps >= 1) {
                                            accumMs -= steps * 50;
                                            const maxMl = Math.max(1, Math.round(Number(grabbed.dataset.maxMl || 50)));
                                            const drainMl = steps * Math.max(1, Math.round(maxMl / 35));
                                            if (window.LootModule && typeof window.LootModule.drainContainerLiquid === 'function') {
                                                window.LootModule.drainContainerLiquid(grabbed, drainMl);
                                            }
                                        }
                                        const nextColor = liqType === 'enkephalin' ? '#2ecc71' : '#3498db';
                                        if (drainGlowColor !== nextColor) {
                                            drainGlowColor = nextColor;
                                            drawDrain();
                                        }
                                    } else if (drainGlowColor !== null) {
                                        drainGlowColor = null;
                                        drawDrain();
                                    }
                                } else {
                                    accumMs = 0;
                                    if (drainGlowColor !== null) {
                                        drainGlowColor = null;
                                        drawDrain();
                                    }
                                }
                            } else {
                                accumMs = 0;
                                if (drainGlowColor !== null) {
                                    drainGlowColor = null;
                                    drawDrain();
                                }
                            }
                        } else {
                            lastTs = now;
                        }
                        rafId = requestAnimationFrame(tickDrain);
                    }
                    rafId = requestAnimationFrame(tickDrain);
                }

                el._onPack = () => {
                    if (rafId !== null) {
                        cancelAnimationFrame(rafId);
                        rafId = null;
                    }
                    accumMs = 0;
                    drainGlowColor = null;
                };
                el._onUnpack = () => {
                    drawDrain();
                    startLoop();
                };

                drawDrain();
                startLoop();
            }
        },
        {
            id: 'mod-recycler-1',
            title: 'Переработчик',
            sub: 'Перерабатывает Странное мясо в Энкифалин (1 шт. ➔ +50 мл в тару), E.G.O-материал (2 шт.) или Странную ткань (2 шт.).',
            code: 'MOD • RECYC',
            accent: '#4af626',
            basePrice: 250,
            w: 288,
            h: 192,
            setupInstance(el, uniqueId, instanceIndex) {
                el.style.cursor = 'pointer';
                el.innerHTML = '';

                const rotInner = document.createElement('div');
                rotInner.className = 'module-rot-inner';

                const canvas = document.createElement('canvas');
                canvas.width = 288;
                canvas.height = 192;
                canvas.style.cssText = 'width:288px;height:192px;display:block;filter:drop-shadow(3px 6px 10px rgba(0,0,0,.92));';
                rotInner.appendChild(canvas);
                el.appendChild(rotInner);

                const ctx = canvas.getContext('2d');
                const lazyMenuId = `recycler-popup-${uniqueId}`;

                const recState = {
                    mode: 0,
                    meatCount: 0,
                    maxMeat: 10,
                    processing: false,
                    progress: 0,
                    phase: 0,
                    durationMs: 1400,
                    lastTs: 0,
                    lastLightOff: document.body.classList.contains('lights-off'),
                    rafId: null,
                    isOpen: false,
                    slotEl: null,
                    outZoneEl: null
                };

                const MODES = [
                    { title: 'РЕЖИМ I: ЭНКИФАЛИН (1 ➔ +50 МЛ)', short: 'ЭНКИФАЛИН', meatCost: 1 },
                    { title: 'РЕЖИМ II: E.G.O-МАТЕРИАЛ (2 ➔ 1)', short: 'E.G.O-МАТЕРИАЛ', meatCost: 2 },
                    { title: 'РЕЖИМ III: СТРАННАЯ ТКАНЬ (2 ➔ 1)', short: 'СТРАННАЯ ТКАНЬ', meatCost: 2 }
                ];

                function placePropWithoutOverlap(propEl) {
                    if (!propEl) return;
                    propEl.style.transform = '';
                    propEl.style.transformOrigin = '';
                    const w = Math.max(24, Number(propEl.dataset.w) || 48);
                    const h = Math.max(24, Number(propEl.dataset.h) || 48);

                    const candidateZones = [
                        document.getElementById('counter-near-surface'),
                        ...Array.from(document.querySelectorAll('.cabinet-shelf-zone.drop-zone')),
                        ...Array.from(document.querySelectorAll('.showcase-inner.drop-zone'))
                    ].filter(Boolean);

                    for (const z of candidateZones) {
                        const zw = Number(z.dataset.zw || z.dataset.baseZw || z.clientWidth || 600);
                        const zh = Number(z.dataset.zh || z.dataset.baseZh || z.clientHeight || 144);
                        if (w > zw || h > zh) continue;
                        const cols = Math.floor((zw - w) / 24) + 1;
                        const rows = Math.floor((zh - h) / 24) + 1;
                        const others = Array.from(z.querySelectorAll('.stage-prop')).filter(o => o !== propEl);

                        for (let r = 0; r < rows; r++) {
                            for (let c = 0; c < cols; c++) {
                                const tx = c * 24;
                                const ty = r * 24;
                                const overlaps = others.some(o => {
                                    const ox = parseFloat(o.style.left) || 0;
                                    const oy = parseFloat(o.style.top) || 0;
                                    const ow = Number(o.dataset.w) || 48;
                                    const oh = Number(o.dataset.h) || 48;
                                    return !(tx + w <= ox || ox + ow <= tx || ty + h <= oy || oy + oh <= ty);
                                });
                                if (!overlaps) {
                                    propEl.style.left = `${tx}px`;
                                    propEl.style.top = `${ty}px`;
                                    z.appendChild(propEl);
                                    return;
                                }
                            }
                        }
                    }

                    const fallback = document.getElementById('counter-near-surface');
                    if (fallback) {
                        propEl.style.left = '0px';
                        propEl.style.top = '0px';
                        fallback.appendChild(propEl);
                    }
                }

                function getInsertedCapsule() {
                    const slot = recState.slotEl || document.getElementById(`${uniqueId}-slot`);
                    if (!slot) return null;
                    const prop = slot.querySelector('.stage-prop');
                    if (!prop || prop.dataset.isContainer !== '1') return null;
                    const st = (window.LootModule && typeof window.LootModule.getContainerState === 'function')
                        ? window.LootModule.getContainerState(prop)
                        : null;
                    return st ? { el: prop, state: st } : null;
                }

                el._getInsertedCapsule = getInsertedCapsule;
                el._onInsertedCapsuleChanged = () => {
                    drawRecycler();
                    if (recState._syncPopup) recState._syncPopup();
                };

                function centerAndScaleInMenuSlot(propEl) {
                    if (!recState.slotEl || !propEl || propEl.parentElement !== recState.slotEl) return;
                    const pw = Math.max(24, Number(propEl.dataset.w) || 48);
                    const ph = Math.max(24, Number(propEl.dataset.h) || 48);
                    const fitScale = Math.min(1, 88 / Math.max(pw, ph));
                    propEl.style.left = `${Math.round((96 - pw) / 2)}px`;
                    propEl.style.top = `${Math.round((96 - ph) / 2)}px`;
                    if (fitScale < 1) {
                        propEl.style.transform = `scale(${fitScale.toFixed(3)})`;
                        propEl.style.transformOrigin = 'center center';
                    } else {
                        propEl.style.transform = '';
                        propEl.style.transformOrigin = '';
                    }
                }

                function insertContainerIntoMenuSlot(propEl) {
                    if (!propEl || propEl.dataset.isContainer !== '1' || propEl.dataset.visitorStock === '1') return false;
                    if (!recState.slotEl) {
                        window.BoothModules.openLazyMenu(lazyMenuId);
                        window.BoothModules.closeLazyMenu(lazyMenuId);
                    }
                    if (!recState.slotEl || recState.slotEl.querySelector('.stage-prop')) return false;
                    if (propEl.parentElement) propEl.parentElement.removeChild(propEl);
                    recState.slotEl.appendChild(propEl);
                    centerAndScaleInMenuSlot(propEl);
                    return true;
                }

                function spawnIntoOutputStorage(itemKey) {
                    if (!recState.outZoneEl) {
                        window.BoothModules.openLazyMenu(lazyMenuId);
                        window.BoothModules.closeLazyMenu(lazyMenuId);
                    }
                    const outZone = recState.outZoneEl;
                    if (!outZone || !window.BoothModules) return null;

                    const zId = outZone.dataset.zone;
                    outZone.classList.add('drop-zone');
                    const spawned = window.BoothModules.spawnProp(zId, itemKey, 0, 0);
                    outZone.classList.remove('drop-zone');
                    if (spawned) {
                        spawned.dataset.recyclerOutItem = '1';
                        return spawned;
                    }
                    return window.BoothModules.spawnProp('counter-near', itemKey, 0, 0);
                }

                function drawRecycler() {
                    const W = 288, H = 192;
                    const isOff = document.body.classList.contains('lights-off');
                    const cap = getInsertedCapsule();
                    const outCount = recState.outZoneEl ? recState.outZoneEl.querySelectorAll('.stage-prop').length : 0;
                    ctx.clearRect(0, 0, W, H);

                    const shakeX = (recState.processing && !isOff) ? Math.sin(recState.phase * 34) * 2.5 : 0;
                    const shakeY = (recState.processing && !isOff) ? Math.cos(recState.phase * 40) * 1.8 : 0;

                    ctx.save();
                    ctx.translate(shakeX, shakeY);
                    const hopX = 44, hopY = 4, hopW = 200, hopH = 32;
                    ctx.fillStyle = '#2c2926';
                    ctx.strokeStyle = '#0d0f10';
                    ctx.lineWidth = 2.2;
                    ctx.beginPath();
                    ctx.moveTo(hopX - 8, hopY);
                    ctx.lineTo(hopX + hopW + 8, hopY);
                    ctx.lineTo(hopX + hopW, hopY + hopH);
                    ctx.lineTo(hopX, hopY + hopH);
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();

                    ctx.fillStyle = '#110c0d';
                    ctx.fillRect(hopX + 10, hopY + 5, hopW - 20, 14);
                    const bite = (recState.processing && !isOff) ? Math.abs(Math.sin(recState.phase * 7)) * 5 : 0;
                    ctx.fillStyle = '#636c73';
                    ctx.fillRect(hopX + 14, hopY + 6, (hopW - 28) / 2 - 4 + bite, 8);
                    ctx.fillRect(hopX + hopW / 2 + 4 - bite, hopY + 6, (hopW - 28) / 2 - 4 + bite, 8);

                    if (recState.processing && !isOff) {
                        for (let d = 0; d < 9; d++) {
                            const t = (recState.phase * 1.6 + d * 0.29) % 1;
                            const dir = d % 2 === 0 ? 1 : -1;
                            const spread = (t - 0.15) * (18 + (d % 4) * 7) * dir;
                            const dx = hopX + 32 + ((d * 41) % (hopW - 64)) + spread;
                            const arcH = 12 + (d % 3) * 4;
                            const dy = hopY + 13 - Math.sin(t * Math.PI) * arcH;
                            const r = d % 3 === 0 ? 3.2 : 2.3;

                            ctx.save();
                            ctx.translate(dx, dy);
                            ctx.rotate(dir * (t - 0.5) * 1.1);
                            ctx.fillStyle = d % 2 === 0 ? '#9e131b' : '#cf232e';
                            ctx.strokeStyle = '#1f0406';
                            ctx.lineWidth = 0.9;
                            ctx.beginPath();
                            ctx.moveTo(0, -r * 1.65);
                            ctx.bezierCurveTo(r * 1.15, -r * 0.3, r * 1.1, r * 1.1, 0, r * 1.15);
                            ctx.bezierCurveTo(-r * 1.1, r * 1.1, -r * 1.15, -r * 0.3, 0, -r * 1.65);
                            ctx.closePath();
                            ctx.fill();
                            ctx.stroke();

                            ctx.fillStyle = 'rgba(255, 195, 195, 0.75)';
                            ctx.beginPath();
                            ctx.arc(-r * 0.32, r * 0.15, r * 0.32, 0, Math.PI * 2);
                            ctx.fill();
                            ctx.restore();
                        }
                    }
                    ctx.restore();

                    const mX = 38, mY = 34, mW = 212, mH = 154;
                    [10, 254].forEach(sideX => {
                        ctx.fillStyle = '#141618';
                        ctx.strokeStyle = '#0d0f10';
                        ctx.lineWidth = 1.8;
                        ctx.fillRect(sideX, 36, 24, 150);
                        ctx.strokeRect(sideX, 36, 24, 150);
                        for (let row = 0; row < 5; row++) {
                            const ry = 41 + row * 28;
                            const rg = ctx.createLinearGradient(sideX, ry, sideX + 24, ry);
                            rg.addColorStop(0, '#3a3e42');
                            rg.addColorStop(0.5, '#585e63');
                            rg.addColorStop(1, '#2b2e32');
                            ctx.fillStyle = rg;
                            ctx.beginPath();
                            ctx.roundRect(sideX + 2, ry, 20, 24, 3);
                            ctx.fill();
                            ctx.stroke();
                        }
                    });

                    const bodyGrad = ctx.createLinearGradient(mX, mY, mX, mY + mH);
                    bodyGrad.addColorStop(0, '#8f8477');
                    bodyGrad.addColorStop(0.5, '#786e63');
                    bodyGrad.addColorStop(1, '#544d45');
                    ctx.fillStyle = bodyGrad;
                    ctx.strokeStyle = '#121314';
                    ctx.lineWidth = 2.4;
                    ctx.beginPath();
                    ctx.roundRect(mX, mY, mW, mH, 3);
                    ctx.fill();
                    ctx.stroke();
                    ctx.strokeStyle = '#b5a898';
                    ctx.lineWidth = 1.2;
                    ctx.strokeRect(mX + 3, mY + 3, mW - 6, mH - 6);

                    const sX = mX + 12, sY = mY + 10, sW = mW - 24, sH = 82;
                    ctx.fillStyle = '#262422';
                    ctx.fillRect(sX - 2, sY - 2, sW + 4, sH + 4);
                    const scrGrad = ctx.createRadialGradient(sX + sW / 2, sY + sH / 2, 12, sX + sW / 2, sY + sH / 2, sW * 0.65);
                    if (isOff) {
                        scrGrad.addColorStop(0, '#141716');
                        scrGrad.addColorStop(1, '#080a09');
                    } else {
                        scrGrad.addColorStop(0, '#f2efe9');
                        scrGrad.addColorStop(0.75, '#dcd7cd');
                        scrGrad.addColorStop(1, '#a8a298');
                    }
                    ctx.fillStyle = scrGrad;
                    ctx.beginPath();
                    ctx.roundRect(sX, sY, sW, sH, 6);
                    ctx.fill();

                    if (!isOff) {
                        ctx.save();
                        ctx.translate(sX + sW / 2, sY + sH / 2 + 2);
                        ctx.fillStyle = 'rgba(130, 124, 115, 0.24)';
                        [-0.65, 0.65].forEach(rot => {
                            ctx.save();
                            ctx.rotate(rot);
                            ctx.fillRect(-2.5, -24, 5, 48);
                            ctx.fillRect(-11, -24, 22, 8);
                            ctx.restore();
                        });
                        ctx.restore();
                        ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
                        ctx.lineWidth = 1;
                        for (let ly = sY + 3; ly < sY + sH - 2; ly += 3) {
                            ctx.beginPath();
                            ctx.moveTo(sX + 2, ly);
                            ctx.lineTo(sX + sW - 2, ly);
                            ctx.stroke();
                        }
                        ctx.fillStyle = '#1f1e1c';
                        ctx.textAlign = 'center';
                        ctx.font = 'bold 9.5px Chakra Petch, sans-serif';
                        ctx.fillText(MODES[recState.mode].title, sX + sW / 2, sY + 18);

                        const capInfo = cap ? `${cap.state.ml}/${cap.state.maxMl} МЛ` : 'НЕТ ТАРЫ';
                        ctx.font = 'bold 10.5px Chakra Petch, sans-serif';
                        ctx.fillText(
                            recState.processing
                                ? `ПЕРЕРАБОТКА (${recState._batchCount || 1} ШТ.)... ${Math.round(recState.progress * 100)}%`
                                : `МЯСО: ${recState.meatCount}/${recState.maxMeat}  •  ТАРА: ${capInfo}`,
                            sX + sW / 2,
                            sY + 36
                        );

                        ctx.fillStyle = 'rgba(30,28,26,0.22)';
                        ctx.fillRect(sX + 18, sY + 46, sW - 36, 9);
                        if (recState.processing) {
                            ctx.fillStyle = '#b8251e';
                            ctx.fillRect(sX + 18, sY + 46, Math.round((sW - 36) * recState.progress), 9);
                        }

                        ctx.fillStyle = '#1a241e';
                        ctx.fillRect(sX + 18, sY + 61, sW - 36, 9);
                        if (cap && cap.state.ml > 0) {
                            ctx.fillStyle = cap.state.liquidType === 'enkephalin' ? '#1ec85c' : '#3498db';
                            ctx.fillRect(sX + 19, sY + 62, Math.round((sW - 38) * (cap.state.ml / cap.state.maxMl)), 7);
                        }
                    }

                    const bX = mX + 12, bY = mY + 98, bW = 46, bH = 38;
                    ctx.fillStyle = '#2d3136';
                    ctx.fillRect(bX - 2, bY - 2, bW + 4, bH + 4);
                    const btnGrad = ctx.createLinearGradient(bX, bY, bX, bY + bH);
                    if (isOff) {
                        btnGrad.addColorStop(0, '#3e474f');
                        btnGrad.addColorStop(1, '#272d33');
                    } else {
                        btnGrad.addColorStop(0, recState.processing ? '#a3621a' : '#8fb1cc');
                        btnGrad.addColorStop(1, recState.processing ? '#6b3e0d' : '#587894');
                    }
                    ctx.fillStyle = btnGrad;
                    ctx.fillRect(bX, bY, bW, bH);
                    ctx.strokeStyle = '#181a1c';
                    ctx.lineWidth = 1.4;
                    ctx.strokeRect(bX + 3, bY + 3, bW - 6, bH - 6);
                    ctx.fillStyle = isOff ? '#1b1f22' : '#11161a';
                    ctx.font = 'bold 8.5px Chakra Petch, sans-serif';
                    ctx.textAlign = 'center';
                    ctx.fillText(recState.processing ? 'РАБОТА' : 'ПУСК', bX + bW / 2, bY + 22);

                    ctx.save();
                    ctx.beginPath();
                    ctx.rect(bX - 2, bY + bH + 4, bW + 4, 8);
                    ctx.clip();
                    ctx.fillStyle = '#4a433b';
                    ctx.fillRect(bX - 2, bY + bH + 4, bW + 4, 8);
                    ctx.strokeStyle = '#181614';
                    ctx.lineWidth = 2;
                    for (let hx = bX - 8; hx < bX + bW + 8; hx += 6) {
                        ctx.beginPath();
                        ctx.moveTo(hx, bY + bH + 12);
                        ctx.lineTo(hx + 6, bY + bH + 4);
                        ctx.stroke();
                    }
                    ctx.restore();

                    for (let i = 0; i < 3; i++) {
                        const slotX = mX + 64 + i * 36, slotY = mY + 98, active = recState.mode === i && !isOff;
                        ctx.fillStyle = active ? '#b5a898' : '#7a7065';
                        ctx.strokeStyle = active ? '#4af626' : '#262422';
                        ctx.lineWidth = active ? 2 : 1.5;
                        ctx.fillRect(slotX, slotY, 32, 34);
                        ctx.strokeRect(slotX, slotY, 32, 34);
                        const cx = slotX + 16, cy = slotY + 17;
                        ctx.fillStyle = '#2b2623';
                        ctx.beginPath();
                        ctx.arc(cx, cy, 11, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.save();
                        ctx.translate(cx, cy);
                        if (i === 0) {
                            ctx.strokeStyle = isOff ? '#13592c' : '#1ec85c';
                            ctx.lineWidth = 2;
                            ctx.beginPath();
                            ctx.moveTo(-4, 5);
                            ctx.lineTo(4, -5);
                            ctx.stroke();
                            ctx.fillStyle = isOff ? '#1d7a3e' : '#58f288';
                            ctx.beginPath();
                            ctx.arc(3, -3, 3.5, 0, Math.PI * 2);
                            ctx.fill();
                        } else if (i === 1) {
                            ctx.strokeStyle = isOff ? '#6e1f26' : '#ff4757';
                            ctx.lineWidth = 2;
                            ctx.beginPath();
                            ctx.moveTo(-4, 5);
                            ctx.lineTo(4, -4);
                            ctx.stroke();
                            ctx.fillStyle = isOff ? '#802830' : '#ff6b81';
                            ctx.fillRect(-1, -7, 7, 4);
                        } else {
                            ctx.strokeStyle = isOff ? '#11634e' : '#1dd1a1';
                            ctx.lineWidth = 1.8;
                            ctx.beginPath();
                            ctx.arc(0, 2, 4.5, 0, Math.PI * 2);
                            ctx.stroke();
                            ctx.beginPath();
                            ctx.moveTo(0, -2.5);
                            ctx.lineTo(0, -7);
                            ctx.stroke();
                        }
                        ctx.restore();
                    }

                    const barX = mX + 64, barY = mY + 136, barW = 104, barH = 10;
                    ctx.fillStyle = '#242220';
                    ctx.fillRect(barX, barY, barW, barH);
                    ctx.strokeStyle = '#121314';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(barX, barY, barW, barH);

                    const hasReadyOutput = outCount > 0 && !isOff;
                    const lampX = barX + barW - 14, lampY = barY + barH / 2;
                    if (hasReadyOutput) {
                        ctx.save();
                        ctx.shadowColor = '#ff9d2e';
                        ctx.shadowBlur = 8;
                        ctx.fillStyle = '#ffb44c';
                        ctx.beginPath();
                        ctx.arc(lampX, lampY, 3.6, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.restore();
                    } else {
                        ctx.fillStyle = '#3a3530';
                        ctx.beginPath();
                        ctx.arc(lampX, lampY, 3.2, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }

                function startProcess() {
                    const costPerUnit = MODES[recState.mode].meatCost || 1;
                    if (recState.processing || document.body.classList.contains('lights-off') || recState.meatCount < costPerUnit) {
                        if (window.BoothModules) window.BoothModules.playTone('err');
                        return false;
                    }

                    let batchUnits = Math.floor(recState.meatCount / costPerUnit);

                    if (recState.mode === 0) {
                        const cap = getInsertedCapsule();
                        if (!cap) {
                            if (window.BoothModules) window.BoothModules.playTone('err');
                            return false;
                        }
                        if (cap.state.ml > 0 && cap.state.liquidType && cap.state.liquidType !== 'enkephalin') {
                            if (window.BoothModules) window.BoothModules.playTone('err');
                            return false;
                        }
                        const freeMl = cap.state.maxMl - cap.state.ml;
                        const maxFitPieces = Math.floor(freeMl / 50);
                        if (maxFitPieces <= 0) {
                            if (window.BoothModules) window.BoothModules.playTone('err');
                            return false;
                        }
                        batchUnits = Math.min(batchUnits, maxFitPieces);
                    }

                    const meatSpent = batchUnits * costPerUnit;
                    recState.meatCount -= meatSpent;
                    recState._batchCount = batchUnits;
                    recState._meatSpent = meatSpent;
                    recState.processing = true;
                    recState.progress = 0;
                    recState._activeMode = recState.mode;
                    if (window.BoothModules) window.BoothModules.playTone('click');
                    drawRecycler();
                    return true;
                }

                function finishProcess() {
                    recState.processing = false;
                    recState.progress = 0;
                    const finishedMode = recState._activeMode;
                    const count = Math.max(1, recState._batchCount || 1);
                    const spentMeat = Math.max(1, recState._meatSpent || count);
                    recState._batchCount = 0;
                    recState._meatSpent = 0;

                    if (finishedMode === 0) {
                        const cap = getInsertedCapsule();
                        if (cap && window.LootModule && typeof window.LootModule.fillContainerWithLiquid === 'function') {
                            window.LootModule.fillContainerWithLiquid(cap.el, 'enkephalin', count * 50);
                            if (window.BoothModules) window.BoothModules.playTone('ok');
                            if (recState._syncPopup) recState._syncPopup();
                        } else {
                            recState.meatCount = Math.min(recState.maxMeat, recState.meatCount + spentMeat);
                            if (window.BoothModules) window.BoothModules.playTone('err');
                        }
                    } else {
                        const outKey = finishedMode === 1 ? 'ego_material' : 'strange_fabric';
                        let spawnedAny = false;
                        for (let i = 0; i < count; i++) {
                            const sp = spawnIntoOutputStorage(outKey);
                            if (sp) spawnedAny = true;
                        }
                        if (window.BoothModules) window.BoothModules.playTone(spawnedAny ? 'ok' : 'pack');
                    }
                    drawRecycler();
                }

                function ensureRecyclerLazyMenu() {
                    if (!window.BoothModules || typeof window.BoothModules.registerLazyMenu !== 'function') return;
                    window.BoothModules.registerLazyMenu(lazyMenuId, () => {
                        const stage = document.getElementById('booth-stage');
                        const popup = document.createElement('div');
                        popup.className = 'draggable-popup';
                        popup.style.cssText = `left:${Math.min(1180, 240 + (instanceIndex - 1) * 40)}px;top:${Math.min(460, 320 + (instanceIndex - 1) * 30)}px;width:360px;height:395px;`;
                        popup.innerHTML = `
                            <div class="popup-bar"><span>ПЕРЕРАБОТЧИК #${instanceIndex}</span><button class="popup-x">✕</button></div>
                            <div style="flex:1;padding:10px;background:#121517;display:flex;flex-direction:column;justify-content:space-between;gap:8px;">
                                <div id="rec-status-box" style="font:700 12px 'Chakra Petch',sans-serif;color:#ffb44c;text-align:center;"></div>
                                <div style="display:flex;gap:6px;">
                                    <button class="rec-mode-btn" data-m="0" style="padding:5px 6px;background:#1e2620;border:1.5px solid #4af626;border-radius:3px;color:#58f288;font:700 10.5px 'Chakra Petch',sans-serif;cursor:pointer;text-align:left;">1. Энкифалин (1 ➔ +50 мл)</button>
                                    <button class="rec-mode-btn" data-m="1" style="padding:5px 6px;background:#261a1c;border:1.5px solid #ff4757;border-radius:3px;color:#ff6b81;font:700 10.5px 'Chakra Petch',sans-serif;cursor:pointer;text-align:left;">2. E.G.O-материал (2 ➔ 1 шт.)</button>
                                    <button class="rec-mode-btn" data-m="2" style="padding:5px 6px;background:#182624;border:1.5px solid #1dd1a1;border-radius:3px;color:#1dd1a1;font:700 10.5px 'Chakra Petch',sans-serif;cursor:pointer;text-align:left;">3. Странная ткань (2 ➔ 1 шт.)</button>
                                </div>
                                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;background:#181c20;padding:8px;border:1px solid #3c434a;border-radius:4px;">
                                    <div id="rec-menu-slot" class="drop-zone" data-zone="${uniqueId}-slot" data-base-zw="96" data-base-zh="96" style="position:relative;width:96px;height:96px;background:rgba(10,14,12,0.94);border:2px solid #4af626;border-radius:4px;box-shadow:inset 0 0 12px rgba(74,246,38,0.22);display:flex;align-items:center;justify-content:center;flex-shrink:0;"></div>
                                    <div style="font:11.5px/1.35 'Chakra Petch',sans-serif;color:#c7b8a1;">Перетащите в зелёную ячейку любой контейнер для жидкостей.<br><br>Странное мясо закидывается на модуль или в окно.</div>
                                </div>
                                <div>
                                    <div style="font:700 11px 'Chakra Petch',sans-serif;color:#b8ad9e;margin-bottom:4px;">ЛОТОК ГОТОВОЙ ПРОДУКЦИИ (ТОЛЬКО ВЫДАЧА):</div>
                                    <div id="rec-output-zone" class="popup-inner grid-drop-zone" data-zone="${uniqueId}-out" data-base-zw="336" data-base-zh="96" style="position:relative;width:336px;height:96px;border:1.5px solid #c9923e;border-radius:3px;"></div>
                                </div>
                                <button id="rec-start-btn" style="padding:7px;background:linear-gradient(180deg,#286b24 0%,#174214 100%);border:1.5px solid #c9923e;border-radius:3px;color:#e4ffe3;font:700 12px 'Chakra Petch',sans-serif;cursor:pointer;">⚙ ПЕРЕРАБОТАТЬ ВСЁ</button>
                            </div>`;
                        if (stage) stage.appendChild(popup);

                        const slotBox = popup.querySelector('#rec-menu-slot');
                        const outZone = popup.querySelector('#rec-output-zone');
                        recState.slotEl = slotBox;
                        recState.outZoneEl = outZone;

                        const slotObserver = new MutationObserver(() => {
                            const props = Array.from(slotBox.querySelectorAll('.stage-prop'));
                            props.forEach((prop, idx) => {
                                if (prop.dataset.isContainer !== '1' || idx > 0) {
                                    placePropWithoutOverlap(prop);
                                    if (window.BoothModules) window.BoothModules.playTone('err');
                                } else {
                                    centerAndScaleInMenuSlot(prop);
                                }
                            });
                            drawRecycler();
                            syncPopup();
                        });
                        slotObserver.observe(slotBox, { childList: true });

                        const outObserver = new MutationObserver(() => {
                            Array.from(outZone.querySelectorAll('.stage-prop')).forEach(prop => {
                                if (prop.dataset.recyclerOutItem !== '1') {
                                    placePropWithoutOverlap(prop);
                                    if (window.BoothModules) window.BoothModules.playTone('err');
                                }
                            });
                            drawRecycler();
                            syncPopup();
                        });
                        outObserver.observe(outZone, { childList: true });

                        outZone.addEventListener('mousedown', e => {
                            const prop = e.target.closest('.stage-prop');
                            if (prop) delete prop.dataset.recyclerOutItem;
                        }, true);

                        slotBox.addEventListener('mousedown', e => {
                            const prop = e.target.closest('.stage-prop');
                            if (prop) {
                                prop.style.transform = '';
                                prop.style.transformOrigin = '';
                            }
                        }, true);

                        window.addEventListener('mouseup', e => {
                            if (!recState.isOpen) return;
                            const grabbed = document.querySelector('.stage-prop.grabbed');
                            if (!grabbed) return;
                            if (grabbed.dataset.type === 'strange_meat' && grabbed.dataset.visitorStock !== '1') {
                                const pr = popup.getBoundingClientRect();
                                if (e.clientX >= pr.left && e.clientX <= pr.right && e.clientY >= pr.top && e.clientY <= pr.bottom && recState.meatCount < recState.maxMeat) {
                                    if (grabbed.parentElement) grabbed.parentElement.removeChild(grabbed);
                                    recState.meatCount++;
                                    if (window.BoothModules) window.BoothModules.playTone('drop');
                                    drawRecycler();
                                    syncPopup();
                                }
                            }
                        }, true);

                        const statusBox = popup.querySelector('#rec-status-box');
                        function syncPopup() {
                            const cap = getInsertedCapsule();
                            const capTxt = cap ? `${cap.state.ml}/${cap.state.maxMl} мл` : 'нет тары';
                            statusBox.textContent = `Странное мясо: ${recState.meatCount}/${recState.maxMeat} | Контейнер: ${capTxt}`;
                            popup.querySelectorAll('.rec-mode-btn').forEach(b => {
                                const active = Number(b.dataset.m) === recState.mode;
                                b.style.outline = active ? '2px solid #fff' : 'none';
                            });
                        }
                        popup.querySelectorAll('.rec-mode-btn').forEach(b => {
                            b.addEventListener('click', () => {
                                recState.mode = Number(b.dataset.m);
                                if (window.BoothModules) window.BoothModules.playTone('click');
                                drawRecycler();
                                syncPopup();
                            });
                        });
                        popup.querySelector('.popup-x').addEventListener('click', () => {
                            recState.isOpen = false;
                            popup.classList.remove('open');
                        });
                        popup.querySelector('#rec-start-btn').addEventListener('click', () => {
                            startProcess();
                            syncPopup();
                        });
                        recState._syncPopup = syncPopup;
                        return {
                            open() { recState.isOpen = true; syncPopup(); popup.classList.add('open'); },
                            close() { recState.isOpen = false; popup.classList.remove('open'); }
                        };
                    });
                }

                ensureRecyclerLazyMenu();
                el._getContainedProps = () => {
                    const list = [];
                    const cap = getInsertedCapsule();
                    if (cap) list.push(cap.el);
                    if (recState.outZoneEl) {
                        recState.outZoneEl.querySelectorAll('.stage-prop').forEach(p => list.push(p));
                    }
                    return list;
                };
                el._onDropOverModule = grabbed => {
                    if (!grabbed || grabbed.dataset.visitorStock === '1') return false;

                    if (grabbed.dataset.isContainer === '1') {
                        if (insertContainerIntoMenuSlot(grabbed)) {
                            if (window.BoothModules) window.BoothModules.playTone('drop');
                            drawRecycler();
                            if (recState._syncPopup) recState._syncPopup();
                            return true;
                        }
                        return false;
                    }

                    if (grabbed.dataset.type === 'strange_meat') {
                        if (recState.meatCount >= recState.maxMeat) return false;
                        if (grabbed.parentElement) grabbed.parentElement.removeChild(grabbed);
                        recState.meatCount++;
                        if (window.BoothModules) window.BoothModules.playTone('drop');
                        drawRecycler();
                        if (recState._syncPopup) recState._syncPopup();
                        return true;
                    }

                    return false;
                };

                function getLocalClickCoords(e) {
                    const r = el.getBoundingClientRect();
                    const nx = (e.clientX - r.left) / r.width;
                    const ny = (e.clientY - r.top) / r.height;
                    const deg = ((Number(el.dataset.deg) || 0) % 360 + 360) % 360;
                    if (deg === 90) return { lx: ny * 288, ly: (1 - nx) * 192 };
                    if (deg === 180) return { lx: (1 - nx) * 288, ly: (1 - ny) * 192 };
                    if (deg === 270) return { lx: (1 - ny) * 288, ly: nx * 192 };
                    return { lx: nx * 288, ly: ny * 192 };
                }

                el.addEventListener('click', e => {
                    if (document.body.classList.contains('module-edit-mode')) return;
                    const { lx, ly } = getLocalClickCoords(e);
                    if (ly >= 130 && ly <= 174) {
                        if (lx >= 48 && lx <= 98) {
                            startProcess();
                            if (recState._syncPopup) recState._syncPopup();
                            return;
                        }
                        if (lx >= 100 && lx <= 135) {
                            recState.mode = 0;
                            if (window.BoothModules) window.BoothModules.playTone('click');
                            drawRecycler();
                            if (recState._syncPopup) recState._syncPopup();
                            return;
                        }
                        if (lx >= 136 && lx <= 171) {
                            recState.mode = 1;
                            if (window.BoothModules) window.BoothModules.playTone('click');
                            drawRecycler();
                            if (recState._syncPopup) recState._syncPopup();
                            return;
                        }
                        if (lx >= 172 && lx <= 207) {
                            recState.mode = 2;
                            if (window.BoothModules) window.BoothModules.playTone('click');
                            drawRecycler();
                            if (recState._syncPopup) recState._syncPopup();
                            return;
                        }
                    }
                    if (window.BoothModules) window.BoothModules.playTone('click');
                    if (!recState.isOpen) window.BoothModules.openLazyMenu(lazyMenuId);
                    else window.BoothModules.closeLazyMenu(lazyMenuId);
                });

                const lightObserver = new MutationObserver(() => {
                    const nowOff = document.body.classList.contains('lights-off');
                    if (nowOff !== recState.lastLightOff) {
                        recState.lastLightOff = nowOff;
                        drawRecycler();
                    }
                });
                lightObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

                function startAnimLoop() {
                    if (recState.rafId !== null) return;
                    recState.lastTs = performance.now();
                    function tick(now) {
                        if (!el.isConnected) {
                            recState.rafId = null;
                            return;
                        }
                        const dt = Math.min(100, now - recState.lastTs);
                        recState.lastTs = now;
                        const isOff = document.body.classList.contains('lights-off');
                        if (isOff !== recState.lastLightOff) {
                            recState.lastLightOff = isOff;
                            drawRecycler();
                        }
                        if (!document.hidden && !isOff && recState.processing) {
                            recState.phase += dt * 0.014;
                            recState.progress = Math.min(1, recState.progress + dt / recState.durationMs);
                            drawRecycler();
                            if (recState._syncPopup && recState.isOpen) recState._syncPopup();
                            if (recState.progress >= 1) {
                                finishProcess();
                                if (recState._syncPopup) recState._syncPopup();
                            }
                        }
                        recState.rafId = requestAnimationFrame(tick);
                    }
                    recState.rafId = requestAnimationFrame(tick);
                }

                el._onPack = () => {
                    recState.isOpen = false;
                    if (recState.rafId !== null) {
                        cancelAnimationFrame(recState.rafId);
                        recState.rafId = null;
                    }
                    if (window.BoothModules) window.BoothModules.closeLazyMenu(lazyMenuId);
                };
                el._onUnpack = () => {
                    drawRecycler();
                    startAnimLoop();
                };
                drawRecycler();
                startAnimLoop();
            }
        },
        {
            id: 'mod-crafter-1',
            title: 'Верстак',
            sub: 'Загрузите чип-рецепты, подтяните ресурсы или детали и соберите снаряжение.',
            code: 'MOD • CRAFT',
            accent: '#ffb44c',
            basePrice: 240,
            w: 288,
            h: 192,
            setupInstance(el, uniqueId, instanceIndex) {
                el.style.cursor = 'pointer';
                el.innerHTML = '';
                const rotInner = document.createElement('div');
                rotInner.className = 'module-rot-inner';
                const canvas = document.createElement('canvas');
                canvas.width = 288; canvas.height = 192;
                canvas.style.cssText = 'width:288px;height:192px;display:block;filter:drop-shadow(3px 6px 10px rgba(0,0,0,.92));';
                rotInner.appendChild(canvas);
                el.appendChild(rotInner);
                const ctx = canvas.getContext('2d');
                const lazyMenuId = `crafter-popup-${uniqueId}`;

                const RECIPES = {
                    chip_part_lining: { stage: 1, tier: 1, kind: 'armor_part', powerScale: 1.0, priceBonus: 18, output: 'part_armor_lining', title: 'Бронеподкладка [Деталь]', reqs: [{ kind: 'mat', cat: 'plastic', label: 'Любой пластик' }, { kind: 'mat', cat: 'wire', label: 'Любая проводка' }] },
                    chip_part_frame: { stage: 1, tier: 2, kind: 'weapon_part', powerScale: 1.05, priceBonus: 35, output: 'part_weapon_frame', title: 'Оружейная рама [Деталь]', reqs: [{ kind: 'mat', cat: 'metal', label: 'Любой металл' }, { kind: 'mat', cat: 'wire', label: 'Любая проводка' }] },
                    chip_part_core: { stage: 1, tier: 3, kind: 'weapon_part', powerScale: 1.15, priceBonus: 60, output: 'part_ballistic_core', title: 'Баллистический затвор [Деталь]', reqs: [{ kind: 'mat', cat: 'metal', label: 'Любой металл' }, { kind: 'mat', cat: 'plastic', label: 'Любой пластик' }] },

                    chip_fixer_suit_low: { stage: 2, tier: 1, kind: 'armor', powerScale: 0.95, priceBonus: 30, output: 'fixer_coat_low', title: 'Плащ Фиксера (Базовый)', reqs: [{ kind: 'part', type: 'part_armor_lining', label: 'Бронеподкладка' }, { kind: 'mat', cat: 'fabric', label: 'Любая ткань' }] },
                    chip_bolt_pack: { stage: 2, tier: 2, kind: 'ammo', isAmmo: true, powerScale: 1.15, priceBonus: 240, damageType: 'Колющий', output: 'crafted_bolt_pack', title: 'Арбалетные болты', reqs: [{ kind: 'part', type: 'part_weapon_frame', label: 'Оружейная рама' }, { kind: 'mat', cat: 'metal', label: 'Любой металл' }, { kind: 'mat', cat: 'wire', label: 'Любая проводка' }] },
                    chip_ammo_pack: { stage: 2, tier: 3, kind: 'ammo', isAmmo: true, powerScale: 1.4, priceBonus: 460, damageType: 'Колющий', output: 'crafted_ammo_box', title: 'Винтовочные патроны', reqs: [{ kind: 'part', type: 'part_ballistic_core', label: 'Баллистический затвор' }, { kind: 'mat', cat: 'metal', label: 'Любой металл' }, { kind: 'mat', cat: 'anomalous', label: 'E.G.O / Странная ткань' }] },
                    chip_weapon_bat: { stage: 2, tier: 1, kind: 'weapon', powerScale: 0.85, priceBonus: 25, damageType: 'Дробящий', output: 'weapon_bat', title: 'Бита', reqs: [{ kind: 'part', type: 'part_weapon_frame', label: 'Оружейная рама' }, { kind: 'mat', cat: 'junk', label: 'Любой утиль' }] },
                    chip_weapon_spear: { stage: 2, tier: 1, kind: 'weapon', powerScale: 0.95, priceBonus: 35, damageType: 'Колющий', output: 'weapon_spear', title: 'Копьё', reqs: [{ kind: 'part', type: 'part_weapon_frame', label: 'Оружейная рама' }, { kind: 'mat', cat: 'metal', label: 'Любой металл' }] },
                    chip_weapon_axe: { stage: 2, tier: 1, kind: 'weapon', powerScale: 1.05, priceBonus: 45, damageType: 'Режущий', output: 'weapon_axe', title: 'Топор', reqs: [{ kind: 'part', type: 'part_weapon_frame', label: 'Оружейная рама' }, { kind: 'mat', cat: 'metal', label: 'Любой металл' }] },
                    chip_weapon_crossbow: { stage: 2, tier: 1, kind: 'weapon', isRanged: true, powerScale: 1.2, priceBonus: 110, damageType: 'Колющий', output: 'weapon_crossbow', title: 'Арбалет', reqs: [{ kind: 'part', type: 'part_weapon_frame', label: 'Оружейная рама' }, { kind: 'mat', cat: 'wire', label: 'Любая проводка' }] },

                    chip_fixer_suit_mid: { stage: 2, tier: 2, kind: 'armor', powerScale: 1.05, priceBonus: 65, output: 'fixer_coat_mid', title: 'Модульный плащ Цвай', reqs: [{ kind: 'part', type: 'part_armor_lining', label: 'Бронеподкладка' }, { kind: 'mat', cat: 'fabric', label: 'Любая ткань' }, { kind: 'mat', cat: 'metal', label: 'Любой металл' }] },
                    chip_weapon_stun_baton: { stage: 2, tier: 2, kind: 'weapon', powerScale: 1.0, priceBonus: 85, damageType: 'Дробящий', output: 'weapon_stun_baton', title: 'Электродубинка', reqs: [{ kind: 'part', type: 'part_weapon_frame', label: 'Оружейная рама' }, { kind: 'mat', cat: 'wire', label: 'Любая проводка' }] },
                    chip_weapon_mantis: { stage: 2, tier: 2, kind: 'weapon', powerScale: 1.12, priceBonus: 115, damageType: 'Колющий', output: 'weapon_mantis_blades', title: 'Клинки богомола', reqs: [{ kind: 'part', type: 'part_weapon_frame', label: 'Оружейная рама' }, { kind: 'mat', cat: 'metal', label: 'Любой металл' }, { kind: 'mat', cat: 'wire', label: 'Любая проводка' }] },
                    chip_weapon_katana: { stage: 2, tier: 2, kind: 'weapon', powerScale: 1.22, priceBonus: 140, damageType: 'Режущий', output: 'weapon_kurokumo_katana', title: 'Катана Куракумо', reqs: [{ kind: 'part', type: 'part_weapon_frame', label: 'Оружейная рама' }, { kind: 'mat', cat: 'metal', label: 'Любой металл' }, { kind: 'mat', cat: 'fabric', label: 'Любая ткань' }] },
                    chip_weapon_rifle: { stage: 2, tier: 2, kind: 'weapon', isRanged: true, powerScale: 1.45, priceBonus: 260, damageType: 'Колющий', output: 'weapon_rifle', title: 'Винтовка', reqs: [{ kind: 'part', type: 'part_weapon_frame', label: 'Оружейная рама' }, { kind: 'part', type: 'part_ballistic_core', label: 'Баллистический затвор' }] },

                    chip_fixer_suit_high: { stage: 2, tier: 3, kind: 'armor', powerScale: 1.15, priceBonus: 170, output: 'fixer_coat_high', title: 'Модульный плащ Лю', reqs: [{ kind: 'mat', cat: 'fabric', label: 'Любая ткань' }, { kind: 'part', type: 'part_armor_lining', label: 'Бронеподкладка' }, { kind: 'mat', cat: 'wire', label: 'Любая проводка' }] },
                    chip_fixer_suit_corp: { stage: 2, tier: 4, kind: 'armor', powerScale: 1.3, priceBonus: 320, output: 'fixer_coat_corp', title: 'Модульный мундир Хана', reqs: [{ kind: 'mat', cat: 'fabric', label: 'Любая ткань' }, { kind: 'mat', cat: 'anomalous', label: 'E.G.O / Странная ткань' }, { kind: 'mat', cat: 'metal', label: 'Любой металл' }] }
                };
              



                const MAT_CATS = {
                    metal: ['scrap_metal_low', 'scrap_metal_mid', 'scrap_metal_high', 'scrap_metal_corp'],
                    wire: ['wiring_low', 'wiring_mid', 'wiring_high', 'wiring_corp'],
                    plastic: ['plastic_waste_low', 'plastic_waste_mid', 'plastic_waste_high', 'plastic_waste_corp'],
                    junk: ['junk_low', 'junk_mid', 'junk_high', 'junk_corp'],
                    fabric: ['cheap_fabric', 'natural_fabric', 'strange_fabric'],
                    anomalous: ['ego_material', 'strange_fabric']
                };


                const cState = { isOpen: false, priority: 'best', selectedChip: null, slotEls: [], chipStorageEl: null, outZoneEl: null, statusMsg: 'Перетащите чип-рецепт в слот 8×2 или на верстак' };
                const getActiveRecipe = () => (cState.selectedChip ? RECIPES[cState.selectedChip] : null);
                const getLoadedPropInSlot = idx => (cState.slotEls[idx] ? cState.slotEls[idx].querySelector('.stage-prop') : null);
                const isPropValidForReq = (prop, req) => prop && prop.dataset.visitorStock !== '1' && (req.kind === 'part' ? prop.dataset.type === req.type : (MAT_CATS[req.cat] || []).includes(prop.dataset.type));
                const getChipProps = () => {
                    if (!cState.chipStorageEl) return [];
                    return Array.from(cState.chipStorageEl.querySelectorAll('.stage-prop'))
                        .filter(p => RECIPES[p.dataset.type])
                        .sort((a, b) => {
                            const ra = RECIPES[a.dataset.type];
                            const rb = RECIPES[b.dataset.type];
                            if (ra.stage !== rb.stage) return ra.stage - rb.stage;
                            if ((ra.tier || 0) !== (rb.tier || 0)) return (ra.tier || 0) - (rb.tier || 0);
                            return ra.title.localeCompare(rb.title, 'ru');
                        });
                };


                  function fitPropInSlot(slotEl, propEl) {
                    if (!slotEl || !propEl || propEl.parentElement !== slotEl) return;
                    const pw = Math.max(24, Number(propEl.dataset.w) || 48);
                    const ph = Math.max(24, Number(propEl.dataset.h) || 48);
                    const sc = Math.min(1, 44 / Math.max(pw, ph));
                    propEl.style.left = `${Math.round((52 - pw) / 2)}px`;
                    propEl.style.top = `${Math.round((52 - ph) / 2)}px`;
                    propEl.style.transform = sc < 1 ? `scale(${sc.toFixed(3)})` : '';
                    propEl.style.transformOrigin = sc < 1 ? 'center center' : '';
                }

                function clearLoadedToCounter() {
                    cState.slotEls.forEach(slot => {
                        if (!slot) return;
                        Array.from(slot.querySelectorAll('.stage-prop')).forEach(p => {
                            if (window.BoothModules && typeof window.BoothModules.placePropSafely === 'function') {
                                window.BoothModules.placePropSafely(p, ['counter-near']);
                            }
                        });
                    });
                }


                function pullComponentsForRecipe() {
                    const rec = getActiveRecipe();
                    if (!rec) return;
                    const zones = [
                        cState.outZoneEl,
                        ...Array.from(document.querySelectorAll('[data-zone$="-out"]')),
                        document.getElementById('counter-near-surface'),
                        ...Array.from(document.querySelectorAll('.cabinet-shelf-zone.drop-zone'))
                    ].filter((z, idx, arr) => z && arr.indexOf(z) === idx);
                    let pulled = 0;
                    rec.reqs.forEach((req, idx) => {
                        const slot = cState.slotEls[idx];
                        if (!slot || getLoadedPropInSlot(idx)) return;
                        for (const z of zones) {
                            const list = Array.from(z.querySelectorAll('.stage-prop')).filter(p => isPropValidForReq(p, req));
                            list.sort((a, b) => {
                                const pa = Number(a.dataset.customBasePrice || a.dataset.basePrice || 0);
                                const pb = Number(b.dataset.customBasePrice || b.dataset.basePrice || 0);
                                return cState.priority === 'cheap' ? pa - pb : pb - pa;
                            });
                            if (list[0]) {
                                delete list[0].dataset.crafterOutItem;
                                delete list[0].dataset.recyclerOutItem;
                                slot.appendChild(list[0]);
                                fitPropInSlot(slot, list[0]);
                                pulled++;
                                break;
                            }
                        }
                    });
                    const ready = rec.reqs.every((_, i) => !!getLoadedPropInSlot(i));
                    cState.statusMsg = ready ? 'Всё в слотах! Жмите «СОБРАТЬ».' : (pulled ? 'Часть узлов загружена в слоты.' : 'Нет нужных ресурсов/деталей.');
                    if (window.BoothModules) window.BoothModules.playTone(ready ? 'ok' : (pulled ? 'drop' : 'err'));
                    drawCrafter();
                }

                 function computePreviewStats(recipe) {
                    if (!recipe) return null;
                    const ms = (window.LootModule && window.LootModule.materialStats) || {};
                    const t = recipe.tier || 1;
                    const pScale = recipe.powerScale || 1.0;
                    let dur = 0, plast = 0, weight = 0, cond = 0, multSum = 0, count = 0, inputCostSum = 0;
                    let partAtk = 0, partRes = 0, partStyle = 0, partErgo = 0, partComfort = 0, partConv = 0, partMaxDur = 0;

                    recipe.reqs.forEach((_, idx) => {
                        const prop = getLoadedPropInSlot(idx);
                        if (!prop) return;
                        count++;
                        const itemDef = window.LootModule && window.LootModule.items[prop.dataset.type];
                        inputCostSum += Number(prop.dataset.customBasePrice || prop.dataset.basePrice || (itemDef ? itemDef.basePrice : 25));
                        let parsed = null;
                        if (prop.dataset.partStats) { try { parsed = JSON.parse(prop.dataset.partStats); } catch (_) {} }
                        const s = parsed || ms[prop.dataset.type] || DEFAULT_MAT_PROPS[prop.dataset.type] || { durability: 6, plasticity: 6, weight: 3, conductivity: 5, mult: 1 };
                        multSum += s.mult || 1;
                        weight += s.weight || 0;
                        if (s.kind === 'weapon_part' || s.kind === 'armor_part') {
                            partAtk += s.attackPower || 0; partRes += s.resistance || 0; partStyle += s.style || 0;
                            partErgo += s.ergonomics || 0; partComfort += s.comfort || 0; partConv += s.convenience || 0; partMaxDur += s.maxDurability || 0;
                        } else {
                            dur += s.durability || 0; plast += s.plasticity || 0; cond += s.conductivity || 0;
                        }
                    });

                    const avgMult = count > 0 ? (multSum / count) : 1;
                    const rank = avgMult >= 1.7 ? 'S (Корп.)' : avgMult >= 1.3 ? 'A (Выс.)' : avgMult >= 1.0 ? 'B (Средн.)' : 'C (Утиль)';
                    const totalWeight = Number(Math.max(0.2, weight).toFixed(1));
                    const baseDef = window.LootModule && window.LootModule.items[recipe.output];
                    let resObj = { kind: recipe.kind, mult: Number(avgMult.toFixed(2)), rank, weight: totalWeight };

                    if (recipe.kind === 'weapon_part') {
                        resObj.attackPower = Math.round((dur * 0.8 + cond * 0.7 + t * 3) * pScale);
                        resObj.style = Math.round(plast * 0.7 + cond * 0.5 + t * 2);
                        resObj.ergonomics = Math.max(1, Math.round(plast * 1.1 + t * 2 - totalWeight * 0.3));
                        resObj.comfort = Math.max(1, Math.round(plast * 0.9 + t * 2 - totalWeight * 0.25));
                        resObj.maxDurability = Math.round(dur * 8 + t * 15);
                    } else if (recipe.kind === 'armor_part') {
                        resObj.resistance = Math.round((dur * 0.9 + plast * 0.6 + t * 4) * pScale);
                        resObj.style = Math.round(plast * 0.8 + cond * 0.5 + t * 2);
                        resObj.convenience = Math.max(1, Math.round(plast * 1.2 + t * 2 - totalWeight * 0.35));
                        resObj.maxDurability = Math.round(dur * 9 + t * 20);
                    } else if (recipe.kind === 'armor') {
                        const tierResBonus = [0, 8, 26, 54, 105][t] || (t * 25);
                        const tierMult = (0.8 + t * 0.25) * pScale;
                        resObj.resistance = Math.round((partRes + dur * 0.9 + plast * 0.4) * tierMult + tierResBonus);
                        resObj.style = Math.round(partStyle + plast * 0.7 + cond * 0.4 + t * 10);
                        resObj.convenience = Math.max(1, Math.round(partConv + plast * 1.1 + t * 5 - totalWeight * 0.3));
                        resObj.maxDurability = Math.round(partMaxDur + dur * 10 + t * 75);
                    } else {
                        const tierAtkBonus = [0, 4, 22, 40, 62][t] || (t * 15);
                        const tierMult = (0.85 + t * 0.25) * pScale;
                        resObj.attackPower = Math.max(6, Math.round((partAtk + dur * 0.85 + cond * 0.75) * tierMult + tierAtkBonus));
                        resObj.damageType = recipe.damageType || 'Дробящий';
                        resObj.style = Math.round(partStyle + plast * 0.6 + cond * 0.5 + t * 8);
                        resObj.ergonomics = Math.max(1, Math.round(partErgo + plast * 1.0 + t * 4 - totalWeight * 0.25));
                        resObj.comfort = Math.max(1, Math.round(partComfort + plast * 0.8 + t * 4 - totalWeight * 0.2));
                        resObj.maxDurability = Math.round(partMaxDur + dur * 9 + t * 50);
                    }

                    const basePriceVal = baseDef ? baseDef.basePrice : 100;
                    const complexityMult = 1.2 + Math.max(0, recipe.reqs.length - 1) * 0.12 + (recipe.isRanged ? 0.18 : 0) + (recipe.isAmmo ? 0.35 : 0);
                    const craftValue = Math.round(inputCostSum * complexityMult) + (recipe.priceBonus || 0);
                    const statScore = (resObj.attackPower || 0) + (resObj.resistance || 0) + (resObj.style || 0) * 0.5;
                    const blendedBase = Math.max(basePriceVal * (0.7 + avgMult * 0.3), craftValue);
                    const isGear = recipe.kind === 'armor' || recipe.kind === 'weapon';
                    const weightPenalty = isGear ? Math.round(totalWeight * 3) : 0;
                    resObj.finalPrice = Math.max(20, Math.round(blendedBase + statScore * 0.9 - weightPenalty));
                    return resObj;

               }

                function executeCraft() {
                    const rec = getActiveRecipe();
                    if (!rec || !rec.reqs.every((_, i) => !!getLoadedPropInSlot(i))) { cState.statusMsg = 'Заполните все слоты слева.'; if (window.BoothModules) window.BoothModules.playTone('err'); return; }
                    if (!cState.outZoneEl) { window.BoothModules.openLazyMenu(lazyMenuId); window.BoothModules.closeLazyMenu(lazyMenuId); }
                    const st = computePreviewStats(rec);
                    cState.outZoneEl.classList.add('drop-zone');
                    const spawned = window.BoothModules.spawnProp(cState.outZoneEl.dataset.zone, rec.output, 0, 0);
                    cState.outZoneEl.classList.remove('drop-zone');
                    if (!spawned) { cState.statusMsg = 'Освободите лоток выдачи!'; if (window.BoothModules) window.BoothModules.playTone('err'); return; }
                    rec.reqs.forEach((_, i) => { const p = getLoadedPropInSlot(i); if (p) p.remove(); });
                    spawned.dataset.crafterOutItem = '1';
                    spawned.dataset.partStats = JSON.stringify(st);
                    spawned.dataset.customBasePrice = String(st.finalPrice);
                    spawned.dataset.customDesc = `[Качество: ${st.rank}] ${formatStatsSummary(st, true)}`;
                    if (window.LootModule) window.LootModule.refreshElementTooltip(spawned);
                    cState.statusMsg = `Создано: ${rec.title} (${st.rank})!`;
                    if (window.BoothModules) window.BoothModules.playTone('ok');
                    drawCrafter();
                }



              

                function syncChipsFromStorage(preferredKey = null) {
                    const chips = getChipProps();
                    const keys = chips.map(c => c.dataset.type);
                    const prev = cState.selectedChip;
                    if (preferredKey && keys.includes(preferredKey)) cState.selectedChip = preferredKey;
                    else if (!keys.includes(cState.selectedChip)) cState.selectedChip = keys[0] || null;
                    if (prev !== cState.selectedChip) clearLoadedToCounter();
                    chips.forEach((c, idx) => {
                        if (!c.classList.contains('grabbed')) {
                            c.style.left = `${(idx % 8) * 24}px`;
                            c.style.top = `${Math.floor(idx / 8) * 24}px`;
                        }
                        c.style.outline = c.dataset.type === cState.selectedChip ? '2px solid #4af626' : '';
                    });
                    drawCrafter();
                    if (cState._syncPopup) cState._syncPopup();
                }


                function insertChipIntoStorage(propEl) {
                    const key = propEl && propEl.dataset.type;
                    if (!key || !RECIPES[key]) return false;
                    if (!cState.chipStorageEl) { window.BoothModules.openLazyMenu(lazyMenuId); window.BoothModules.closeLazyMenu(lazyMenuId); }
                    const cells = Array.from({ length: 16 }, (_, idx) => ({ x: (idx % 8) * 24, y: Math.floor(idx / 8) * 24 }));
                    const free = cells.find(pt => !getChipProps().some(o => (parseFloat(o.style.left) || 0) === pt.x && (parseFloat(o.style.top) || 0) === pt.y));
                    if (!free) { cState.statusMsg = 'Хранилище чипов заполнено (макс. 16)!'; if (window.BoothModules) window.BoothModules.playTone('err'); return false; }
                    propEl.style.left = `${free.x}px`;
                    propEl.style.top = `${free.y}px`;
                    cState.chipStorageEl.appendChild(propEl);
                    cState.statusMsg = `Установлен чип: ${RECIPES[key].title}`;
                    if (window.BoothModules) window.BoothModules.playTone('ok');
                    syncChipsFromStorage(key);
                    return true;
                }
                const DEFAULT_MAT_PROPS = {
                    scrap_metal_low: { durability: 7, plasticity: 2, weight: 8, conductivity: 4, mult: 0.8 },
                    scrap_metal_mid: { durability: 11, plasticity: 3, weight: 7, conductivity: 6, mult: 1.05 },
                    scrap_metal_high: { durability: 16, plasticity: 5, weight: 6, conductivity: 9, mult: 1.4 },
                    scrap_metal_corp: { durability: 22, plasticity: 7, weight: 5, conductivity: 13, mult: 1.85 },
                    wiring_low: { durability: 3, plasticity: 6, weight: 2, conductivity: 8, mult: 0.8 },
                    wiring_mid: { durability: 5, plasticity: 8, weight: 2, conductivity: 12, mult: 1.05 },
                    wiring_high: { durability: 7, plasticity: 11, weight: 1.5, conductivity: 17, mult: 1.4 },
                    wiring_corp: { durability: 10, plasticity: 14, weight: 1, conductivity: 24, mult: 1.85 },
                    plastic_waste_low: { durability: 4, plasticity: 7, weight: 2, conductivity: 1, mult: 0.8 },
                    plastic_waste_mid: { durability: 6, plasticity: 10, weight: 1.8, conductivity: 1, mult: 1.05 },
                    plastic_waste_high: { durability: 9, plasticity: 14, weight: 1.5, conductivity: 2, mult: 1.4 },
                    plastic_waste_corp: { durability: 13, plasticity: 18, weight: 1.2, conductivity: 2, mult: 1.85 },
                    junk_low: { durability: 4, plasticity: 3, weight: 5, conductivity: 3, mult: 0.75 },
                    junk_mid: { durability: 6, plasticity: 5, weight: 4, conductivity: 5, mult: 1.0 },
                    junk_high: { durability: 9, plasticity: 7, weight: 3.5, conductivity: 7, mult: 1.35 },
                    junk_corp: { durability: 12, plasticity: 10, weight: 3, conductivity: 10, mult: 1.75 },
                    ego_material: { durability: 18, plasticity: 16, weight: 2, conductivity: 20, mult: 1.75 },
                    cheap_fabric: { durability: 3, plasticity: 8, weight: 1.6, conductivity: 1, mult: 0.75 },
                    natural_fabric: { durability: 6, plasticity: 13, weight: 1.3, conductivity: 2, mult: 1.0 },
                    strange_fabric: { durability: 12, plasticity: 19, weight: 1, conductivity: 14, mult: 1.45 }
                };

                function formatStatsSummary(st, compact = false) {
                    if (st.kind === 'weapon_part') return compact ? `Сила атаки: +${st.attackPower} | Стиль: ${st.style} | Эргоном.: ${st.ergonomics} | Комфорт: ${st.comfort} | Макс. прочн.: ${st.maxDurability} | Вес: ${st.weight} кг` : `Сила атаки: +${st.attackPower} | Стиль: ${st.style}<br>Эргономичность: ${st.ergonomics} | Комфорт: ${st.comfort}<br>Макс. прочность: ${st.maxDurability} | Вес: ${st.weight} кг`;
                    if (st.kind === 'armor_part') return compact ? `Сопротивление: +${st.resistance} | Стиль: ${st.style} | Удобство: ${st.convenience} | Макс. прочн.: ${st.maxDurability} | Вес: ${st.weight} кг` : `Сопротивление: +${st.resistance} | Стиль: ${st.style}<br>Удобство: ${st.convenience} | Макс. прочность: ${st.maxDurability}<br>Вес: ${st.weight} кг`;
                    if (st.kind === 'armor') return compact ? `Сопротивление: ${st.resistance} | Вес: ${st.weight} кг | Стиль: ${st.style} | Удобство: ${st.convenience} | Макс. прочн.: ${st.maxDurability}` : `Сопротивление: <b>${st.resistance}</b> | Вес: ${st.weight} кг<br>Стиль: ${st.style} | Удобство: ${st.convenience}<br>Макс. прочность: ${st.maxDurability}`;
                    const d = st.damageType || 'Дробящий';
                    return compact ? `Сила атаки: ${st.attackPower} (${d}) | Стиль: ${st.style} | Эргоном.: ${st.ergonomics} | Комфорт: ${st.comfort} | Макс. прочн.: ${st.maxDurability} | Вес: ${st.weight} кг` : `Сила атаки: <b>${st.attackPower}</b> (${d})<br>Стиль: ${st.style} | Эргономичность: ${st.ergonomics} | Комфорт: ${st.comfort}<br>Макс. прочность: ${st.maxDurability} | Вес: ${st.weight} кг`;
                }

                function drawCrafter() {
                    const isOff = document.body.classList.contains('lights-off'), rec = getActiveRecipe();
                    const loaded = cState.slotEls.filter((_, i) => !!getLoadedPropInSlot(i)).length, reqs = rec ? rec.reqs.length : 0;
                    const ready = rec && reqs > 0 && loaded >= reqs;
                    const hasOut = !!(cState.outZoneEl && cState.outZoneEl.querySelector('.stage-prop'));
                    ctx.clearRect(0, 0, 288, 192);

                    // Боковые секционные стойки (как у Переработчика)
                    [10, 254].forEach(sx => {
                        ctx.fillStyle = '#141618'; ctx.strokeStyle = '#0d0f10'; ctx.lineWidth = 1.8;
                        ctx.fillRect(sx, 14, 24, 172); ctx.strokeRect(sx, 14, 24, 172);
                        for (let r = 0; r < 6; r++) {
                            const ry = 18 + r * 28;
                            const rg = ctx.createLinearGradient(sx, ry, sx + 24, ry);
                            rg.addColorStop(0, '#3a3e42'); rg.addColorStop(0.5, '#585e63'); rg.addColorStop(1, '#2b2e32');
                            ctx.fillStyle = rg; ctx.beginPath(); ctx.roundRect(sx + 2, ry, 20, 24, 3); ctx.fill(); ctx.stroke();
                        }
                    });

                    // Основной корпус в палитре Переработчика (без верхнего декора)
                    const mX = 38, mY = 12, mW = 212, mH = 176;
                    const bg = ctx.createLinearGradient(mX, mY, mX, mY + mH);
                    bg.addColorStop(0, '#8f8477'); bg.addColorStop(0.5, '#786e63'); bg.addColorStop(1, '#544d45');
                    ctx.fillStyle = bg; ctx.strokeStyle = '#121314'; ctx.lineWidth = 2.4;
                    ctx.beginPath(); ctx.roundRect(mX, mY, mW, mH, 3); ctx.fill(); ctx.stroke();
                    ctx.strokeStyle = '#b5a898'; ctx.lineWidth = 1.2; ctx.strokeRect(mX + 3, mY + 3, mW - 6, mH - 6);

                    // Большой CRT-экран без текстовых надписей
                    const sX = mX + 12, sY = mY + 12, sW = mW - 24, sH = 100;
                    ctx.fillStyle = '#262422'; ctx.fillRect(sX - 2, sY - 2, sW + 4, sH + 4);
                    const sg = ctx.createRadialGradient(sX + sW / 2, sY + sH / 2, 12, sX + sW / 2, sY + sH / 2, sW * 0.65);
                    if (isOff) { sg.addColorStop(0, '#141716'); sg.addColorStop(1, '#080a09'); }
                    else { sg.addColorStop(0, '#f2efe9'); sg.addColorStop(0.75, '#dcd7cd'); sg.addColorStop(1, '#a8a298'); }
                    ctx.fillStyle = sg; ctx.beginPath(); ctx.roundRect(sX, sY, sW, sH, 6); ctx.fill();

                    if (!isOff) {
                        // Фоновый водяной знак перекрестия инструментов
                        ctx.save(); ctx.translate(sX + sW / 2, sY + sH / 2);
                        ctx.fillStyle = 'rgba(130, 124, 115, 0.24)';
                        [-0.65, 0.65].forEach(a => { ctx.save(); ctx.rotate(a); ctx.fillRect(-2.5, -26, 5, 52); ctx.fillRect(-11, -26, 22, 8); ctx.restore(); });
                        ctx.restore();

                        // Сканлайны экрана
                        ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)'; ctx.lineWidth = 1;
                        for (let ly = sY + 3; ly < sY + sH - 2; ly += 3) { ctx.beginPath(); ctx.moveTo(sX + 2, ly); ctx.lineTo(sX + sW - 2, ly); ctx.stroke(); }

                        // Графическая шкала готовности компонентов (без текста)
                        ctx.fillStyle = 'rgba(30,28,26,0.22)'; ctx.fillRect(sX + 22, sY + sH - 18, sW - 44, 8);
                        if (rec && reqs > 0) {
                            ctx.fillStyle = ready ? '#1e8449' : '#c97a16';
                            ctx.fillRect(sX + 22, sY + sH - 18, Math.round((sW - 44) * (loaded / reqs)), 8);
                        }
                    }

                    // Левая кнопка запуска (без текста)
                    const bX = mX + 12, bY = mY + 120, bW = 46, bH = 38;
                    ctx.fillStyle = '#2d3136'; ctx.fillRect(bX - 2, bY - 2, bW + 4, bH + 4);
                    const btnG = ctx.createLinearGradient(bX, bY, bX, bY + bH);
                    if (isOff) { btnG.addColorStop(0, '#3e474f'); btnG.addColorStop(1, '#272d33'); }
                    else { btnG.addColorStop(0, ready ? '#58b870' : '#8fb1cc'); btnG.addColorStop(1, ready ? '#2d7a40' : '#587894'); }
                    ctx.fillStyle = btnG; ctx.fillRect(bX, bY, bW, bH);
                    ctx.strokeStyle = '#181a1c'; ctx.lineWidth = 1.4; ctx.strokeRect(bX + 3, bY + 3, bW - 6, bH - 6);

                    // Предупреждающая штриховка под кнопкой
                    ctx.save(); ctx.beginPath(); ctx.rect(bX - 2, bY + bH + 4, bW + 4, 8); ctx.clip();
                    ctx.fillStyle = '#4a433b'; ctx.fillRect(bX - 2, bY + bH + 4, bW + 4, 8);
                    ctx.strokeStyle = '#181614'; ctx.lineWidth = 2;
                    for (let hx = bX - 8; hx < bX + bW + 8; hx += 6) { ctx.beginPath(); ctx.moveTo(hx, bY + bH + 12); ctx.lineTo(hx + 6, bY + bH + 4); ctx.stroke(); }
                    ctx.restore();

                    // Нижний лоток выдачи с индикатором (без 3 кнопок режимов)
                    const barX = mX + 64, barY = mY + 152, barW = 124, barH = 12;
                    ctx.fillStyle = '#242220'; ctx.fillRect(barX, barY, barW, barH);
                    ctx.strokeStyle = '#121314'; ctx.lineWidth = 1; ctx.strokeRect(barX, barY, barW, barH);
                    ctx.fillStyle = (hasOut && !isOff) ? '#ffb44c' : '#3a3530';
                    ctx.beginPath(); ctx.arc(barX + barW - 14, barY + barH / 2, 3.6, 0, Math.PI * 2); ctx.fill();
                }

                 window.BoothModules.registerLazyMenu(lazyMenuId, () => {
                    const stage = document.getElementById('booth-stage'), popup = document.createElement('div');
                    popup.className = 'draggable-popup';
                    popup.style.cssText = 'left:180px;top:90px;width:660px;height:auto;max-height:90vh;box-sizing:border-box;overflow:hidden;';
                    popup.innerHTML = `<div class="popup-bar" style="padding:8px 12px;"><span style="font-size:15px;">ВЕРСТАК #${instanceIndex} • СБОРКА СНАРЯЖЕНИЯ</span><button class="popup-x" style="width:26px;height:26px;font-size:14px;">✕</button></div>
                        <div style="padding:14px;background:#121517;display:flex;flex-direction:column;gap:12px;box-sizing:border-box;overflow-y:auto;">
                            <div style="display:flex;gap:14px;align-items:center;background:#181c20;padding:10px 12px;border:1.5px solid #3c434a;border-radius:6px;">
                                <div style="flex-shrink:0;"><div style="font:700 12px 'Chakra Petch',sans-serif;color:#ffb44c;margin-bottom:4px;">ЧИПЫ (8×2):</div>
                                <div id="craft-chip-storage" class="popup-inner grid-drop-zone drop-zone" data-zone="${uniqueId}-chips" data-base-zw="192" data-base-zh="48" style="position:relative;width:192px;height:48px;border:1.5px solid #ffb44c;border-radius:4px;"></div></div>
                                <div style="flex:1;min-width:0;"><div style="font:700 12px 'Chakra Petch',sans-serif;color:#c9923e;margin-bottom:4px;">АКТИВНЫЙ ЧЕРТЁЖ:</div>
                                <select id="craft-recipe-select" style="width:100%;padding:9px 10px;background:#221c18;border:1.5px solid #c9923e;color:#ffd591;font:700 14.5px 'Chakra Petch',sans-serif;border-radius:5px;box-sizing:border-box;"></select></div>
                            </div>
                            <div style="display:grid;grid-template-columns:minmax(0,1fr) 22px minmax(0,1.25fr);gap:10px;align-items:stretch;">
                                <div style="background:#181c20;border:1.5px solid #3c434a;border-radius:6px;padding:11px;display:flex;flex-direction:column;gap:8px;min-width:0;">
                                    <div style="font:700 13px 'Chakra Petch',sans-serif;color:#ffb44c;border-bottom:1px solid #2e343a;padding-bottom:4px;">1. ИЗ ЧЕГО СОБИРАЕМ</div>
                                    <div id="craft-reqs-box" style="display:flex;flex-direction:column;gap:7px;"></div>
                                </div>
                                <div style="display:flex;align-items:center;justify-content:center;font:700 24px sans-serif;color:#c9923e;">➔</div>
                                <div style="background:#0d1311;border:1.5px solid #4af626;border-radius:6px;padding:11px;display:flex;flex-direction:column;gap:9px;min-width:0;">
                                    <div style="font:700 13px 'Chakra Petch',sans-serif;color:#4af626;border-bottom:1px solid #1f3328;padding-bottom:4px;">2. РЕЗУЛЬТАТ И НАЗНАЧЕНИЕ</div>
                                    <div style="display:flex;gap:12px;align-items:center;">
                                        <canvas id="craft-preview-canvas" width="96" height="96" style="width:96px;height:96px;background:#151c19;border:1.5px solid #3b4a42;border-radius:6px;flex-shrink:0;"></canvas>
                                        <div id="craft-purpose-box" style="flex:1;min-width:0;font:13.5px/1.35 'Chakra Petch',sans-serif;color:#ebe0c9;word-wrap:break-word;"></div>
                                    </div>
                                    <div id="craft-preview-stats" style="background:#131a17;border:1px solid #283830;border-radius:5px;padding:9px;font:13px/1.45 'Share Tech Mono',monospace;color:#d6ffdf;word-wrap:break-word;"></div>
                                </div>
                            </div>
                            <div style="display:flex;gap:10px;">
                                <button id="craft-prio-btn" style="padding:10px 14px;background:#232930;border:1.5px solid #4ad4f6;border-radius:5px;color:#b8f2ff;font:700 13px 'Chakra Petch',sans-serif;cursor:pointer;">★ ЛУЧШИЕ</button>
                                <button id="craft-pull-btn" style="flex:1;padding:10px 14px;background:#472b1c;border:1.5px solid #ffb44c;border-radius:5px;color:#ffd591;font:700 13.5px 'Chakra Petch',sans-serif;cursor:pointer;">📥 ПОДТЯНУТЬ СО СКЛАДА</button>
                                <button id="craft-build-btn" style="flex:1;padding:10px 14px;background:#286b24;border:1.5px solid #c9923e;border-radius:5px;color:#e4ffe3;font:700 14.5px 'Chakra Petch',sans-serif;cursor:pointer;">⚒ СОБРАТЬ</button>
                            </div>
                            <div id="craft-status-line" style="font:700 13px 'Chakra Petch',sans-serif;color:#ffb44c;text-align:center;"></div>
                            <div><div style="font:700 12px 'Chakra Petch',sans-serif;color:#b8ad9e;margin-bottom:4px;">ЛОТОК ГОТОВОЙ ПРОДУКЦИИ (ВЫДАЧА):</div>
                            <div id="craft-out-zone" class="popup-inner grid-drop-zone" data-zone="${uniqueId}-out" data-base-zw="624" data-base-zh="96" style="position:relative;width:624px;height:96px;border:1.5px solid #c9923e;border-radius:5px;box-sizing:border-box;"></div></div>
                        </div>`;

                    if (stage) stage.appendChild(popup);
                    cState.chipStorageEl = popup.querySelector('#craft-chip-storage');
                    cState.outZoneEl = popup.querySelector('#craft-out-zone');
                    const sel = popup.querySelector('#craft-recipe-select'), pCanvas = popup.querySelector('#craft-preview-canvas'), pStats = popup.querySelector('#craft-preview-stats'), purposeBox = popup.querySelector('#craft-purpose-box'), reqsBox = popup.querySelector('#craft-reqs-box'), statusLine = popup.querySelector('#craft-status-line');
                    const ICONS = { metal: 'scrap_metal_mid', wire: 'wiring_mid', plastic: 'plastic_waste_mid', junk: 'junk_mid', fabric: 'natural_fabric', anomalous: 'strange_fabric' };
                    const KINDS = { armor_part: 'Деталь брони (Этап 1)', weapon_part: 'Деталь оружия (Этап 1)', armor: 'Готовая броня (Этап 2)', weapon: 'Готовое оружие (Этап 2)', ammo: 'Боеприпасы (Этап 2)' };
                    function getUsedInText(rec) {
                        if (rec.stage === 1) {
                            const list = Object.values(RECIPES).filter(r => r.stage === 2 && r.reqs.some(q => q.kind === 'part' && q.type === rec.output)).map(r => r.title);
                            return list.length ? `Для крафта: <b style="color:#ffd591;">${list.join(', ')}</b>` : 'Узел для сборки.';
                        }
                        return rec.kind === 'armor' ? 'Защитная экипировка для заказов.' : `Боевое снаряжение • Урон: <b style="color:#ff9f43;">${rec.damageType || 'Дробящий'}</b>`;
                    }

                    function syncPopup() {
                        statusLine.textContent = cState.statusMsg;
                        const chips = getChipProps();
                        sel.innerHTML = chips.length ? chips.map(c => `<option value="${c.dataset.type}" ${c.dataset.type === cState.selectedChip ? 'selected' : ''}>[${RECIPES[c.dataset.type].stage === 1 ? 'ДЕТАЛЬ' : 'ПРОДУКТ'}] ${RECIPES[c.dataset.type].title}</option>`).join('') : '<option value="">— Положите чип в сетку 8×2 —</option>';
                        const rec = getActiveRecipe(), pCtx = pCanvas.getContext('2d');
                        pCtx.clearRect(0, 0, 96, 96);
                        if (!rec) { reqsBox.dataset.builtFor = ''; reqsBox.innerHTML = ''; cState.slotEls = []; purposeBox.innerHTML = '<span style="color:#9e8d78;">Установите чип-рецепт в сетку 8×2.</span>'; pStats.textContent = 'Характеристики появятся после выбора чертежа.'; return; }
                        if (reqsBox.dataset.builtFor !== (cState.selectedChip || '')) {
                            reqsBox.dataset.builtFor = cState.selectedChip || ''; reqsBox.innerHTML = ''; cState.slotEls = [];
                            rec.reqs.forEach((r, i) => {
                                const row = document.createElement('div');
                                row.style.cssText = 'display:flex;align-items:center;gap:10px;padding:6px 8px;background:#1e1916;border:1.5px solid #8c5828;border-radius:5px;';
                                const slot = document.createElement('div');
                                slot.className = 'drop-zone'; slot.dataset.zone = `${uniqueId}-in-${i}`; slot.dataset.baseZw = '52'; slot.dataset.baseZh = '52';
                                slot.style.cssText = 'position:relative;width:52px;height:52px;background:#0d1114;border:1.5px dashed #ffb44c;border-radius:4px;flex-shrink:0;';
                                const info = document.createElement('div');
                                info.style.cssText = 'min-width:0;flex:1;font-size:12.5px;line-height:1.3;';
                                info.innerHTML = `<div style="font-weight:700;color:#ffd591;">${r.label}</div><div class="slot-sub" style="font-size:11.5px;color:#a89882;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Пустой слот</div>`;
                                row.appendChild(slot); row.appendChild(info); reqsBox.appendChild(row); cState.slotEls[i] = slot;
                                new MutationObserver(() => {
                                    const near = document.getElementById('counter-near-surface');
                                    Array.from(slot.querySelectorAll('.stage-prop')).forEach((p, k) => {
                                        if (k > 0 || !isPropValidForReq(p, r)) { p.style.transform = ''; p.style.transformOrigin = ''; p.style.left = '0px'; p.style.top = '0px'; if (near) near.appendChild(p); if (window.BoothModules) window.BoothModules.playTone('err'); }
                                        else fitPropInSlot(slot, p);
                                    });
                                    drawCrafter(); syncPopup();
                                }).observe(slot, { childList: true });
                                slot.addEventListener('mousedown', e => { const p = e.target.closest('.stage-prop'); if (p) { p.style.transform = ''; p.style.transformOrigin = ''; } }, true);
                            });
                        }
                        rec.reqs.forEach((r, i) => {
                            const slot = cState.slotEls[i], prop = getLoadedPropInSlot(i);
                            if (!slot) return;
                            const row = slot.parentElement, sub = row.querySelector('.slot-sub');
                            row.style.borderColor = prop ? '#4af626' : '#8c5828'; row.style.background = prop ? '#13261a' : '#1e1916';
                            slot.style.borderStyle = prop ? 'solid' : 'dashed'; slot.style.borderColor = prop ? '#4af626' : '#ffb44c';
                            if (sub) { sub.style.color = prop ? '#b8f7c8' : '#a89882'; sub.textContent = prop ? `✔ ${prop.dataset.tip || prop.dataset.type}` : 'Перетащите или нажмите Подтянуть'; }
                        });
                        const outDef = window.LootModule && window.LootModule.items[rec.output];
                        if (outDef && typeof outDef.render === 'function') { const spr = outDef.render(), sc = Math.min(84 / spr.width, 84 / spr.height); pCtx.drawImage(spr, (96 - spr.width * sc) / 2, (96 - spr.height * sc) / 2, spr.width * sc, spr.height * sc); }
                        const st = computePreviewStats(rec);
                        purposeBox.innerHTML = `<div style="font-weight:700;color:#ffb44c;font-size:15px;">${rec.title}</div><div style="color:#4ad4f6;font-size:12.5px;margin:3px 0;">${KINDS[rec.kind] || ''}</div><div style="font-size:13px;color:#d6cfc2;">${getUsedInText(rec)}</div>`;
                        pStats.innerHTML = `<div style="color:#ffb44c;font-weight:700;margin-bottom:4px;">Ранг: ${st.rank} • Оценка: ~${st.finalPrice} ₳</div>${formatStatsSummary(st, false)}`;
                    }


                    new MutationObserver(() => { Array.from(cState.chipStorageEl.querySelectorAll('.stage-prop')).forEach(p => { if (!RECIPES[p.dataset.type]) { const near = document.getElementById('counter-near-surface'); if (near) { p.style.left = '0px'; p.style.top = '0px'; near.appendChild(p); } if (window.BoothModules) window.BoothModules.playTone('err'); } }); syncChipsFromStorage(); }).observe(cState.chipStorageEl, { childList: true });
                    cState.chipStorageEl.addEventListener('mousedown', e => { const chip = e.target.closest('.stage-prop'); if (chip) { chip.style.outline = ''; syncChipsFromStorage(chip.dataset.type); } }, true);
                    const prioBtn = popup.querySelector('#craft-prio-btn');
                    prioBtn.addEventListener('click', () => { cState.priority = cState.priority === 'best' ? 'cheap' : 'best'; prioBtn.textContent = cState.priority === 'best' ? '★ ЛУЧШИЕ' : '♻ ДЕШЁВЫЕ'; if (window.BoothModules) window.BoothModules.playTone('click'); });
                    sel.addEventListener('change', () => syncChipsFromStorage(sel.value || null));
                    popup.querySelector('#craft-pull-btn').addEventListener('click', () => { pullComponentsForRecipe(); syncPopup(); });
                    popup.querySelector('#craft-build-btn').addEventListener('click', () => { executeCraft(); syncPopup(); });
                    popup.querySelector('.popup-x').addEventListener('click', () => { cState.isOpen = false; popup.classList.remove('open'); });
                    cState._syncPopup = syncPopup;
                    return { open() { cState.isOpen = true; syncPopup(); popup.classList.add('open'); }, close() { cState.isOpen = false; popup.classList.remove('open'); } };
                });

                el._getContainedProps = () => [...getChipProps(), ...cState.slotEls.map((_, i) => getLoadedPropInSlot(i)).filter(Boolean), ...(cState.outZoneEl ? Array.from(cState.outZoneEl.querySelectorAll('.stage-prop')) : [])];
                el._onDropOverModule = grabbed => insertChipIntoStorage(grabbed);
                el.addEventListener('click', () => { if (!document.body.classList.contains('module-edit-mode')) cState.isOpen ? window.BoothModules.closeLazyMenu(lazyMenuId) : window.BoothModules.openLazyMenu(lazyMenuId); });
                el._onPack = () => { cState.isOpen = false; window.BoothModules.closeLazyMenu(lazyMenuId); };
                new MutationObserver(() => drawCrafter()).observe(document.body, { attributes: true, attributeFilter: ['class'] });
              
                drawCrafter();


            }
        },
        {
            id: 'mod-drink-maker-1',
            title: 'Автомат «WellCheers»',
            sub: 'Готовит 6 напитков Города из жидкости (50 мл) и сырья.',
            code: 'MOD • BAR',
            accent: '#ff7f27',
            basePrice: 230,
            w: 144,
            h: 192,
            setupInstance(el, uniqueId, instanceIndex) {
                el.style.cursor = 'pointer'; el.innerHTML = '';
                const mk = (t, css, p, cls = '') => { const n = document.createElement(t); if (cls) n.className = cls; if (css) n.style.cssText = css; if (p) p.appendChild(n); return n; };
                const rot = mk('div', '', el, 'module-rot-inner');
                const canvas = mk('canvas', 'width:144px;height:192px;display:block;filter:drop-shadow(3px 6px 10px rgba(0,0,0,.92));', rot);
                canvas.width = 144; canvas.height = 192;
                const ctx = canvas.getContext('2d'), menuId = `drink-maker-popup-${uniqueId}`;
                const RECIPES = [
                    { title: 'Травяной отвар Переулков', liq: 'water', liqName: 'Вода', ing: 'natural_fabric', ingName: 'Натуральная ткань', out: 'drink_herbal_brew', col: '#78a86b' },
                    { title: 'Синтез-тоник Переулков', liq: 'water', liqName: 'Вода', ing: 'cheap_stimulator', ingName: 'Дешёвый стимулятор', out: 'drink_alley_tonic', col: '#e67e22' },
                    { title: 'Бодрящий раф Офиса', liq: 'water', liqName: 'Вода', ing: 'standard_stimulator', ingName: 'Стандартный стимулятор', out: 'drink_office_raf', col: '#5dade2' },
                    { title: 'Консервированный опыт (N-Корп)', liq: 'water', liqName: 'Вода', ing: 'strange_fabric', ingName: 'Странная ткань', out: 'drink_canned_experience', col: '#e6e8eb' },
                    { title: 'Креветочная сода «WellCheers»', liq: 'enkephalin', liqName: 'Энкифалин', ing: 'ego_material', ingName: 'E.G.O-материал', out: 'drink_shrimp_soda', col: '#ff7f27' },
                    { title: 'Ампула-эликсир «K-Корп»', liq: 'enkephalin', liqName: 'Энкифалин', ing: 'combat_stimulator', ingName: 'Стимулятор K-Корп', out: 'drink_kcorp_elixir', col: '#10ac84' }
                ];
                const st = { idx: 0, brew: false, prog: 0, last: 0, raf: null, open: false, lSlot: null, iSlot: null, outZ: null, msg: 'Загрузите жидкость (≥50 мл) и сырьё' };
                const getL = () => st.lSlot && st.lSlot.querySelector('.stage-prop');
                const getI = () => st.iSlot && st.iSlot.querySelector('.stage-prop');
                const hasL = () => { const p = getL(), r = RECIPES[st.idx]; return !!(p && p.dataset.isContainer === '1' && p.dataset.liquidType === r.liq && Number(p.dataset.liquidMl || 0) >= 50); };
                const hasI = () => { const p = getI(); return !!(p && p.dataset.type === RECIPES[st.idx].ing); };
                const fit = (s, p) => { const pw = Math.max(24, +p.dataset.w || 48), ph = Math.max(24, +p.dataset.h || 48), sc = Math.min(1, 56 / Math.max(pw, ph)); p.style.left = `${Math.round((64 - pw) / 2)}px`; p.style.top = `${Math.round((64 - ph) / 2)}px`; p.style.transform = sc < 1 ? `scale(${sc.toFixed(3)})` : ''; };
                const dropBack = p => {
                    p.style.transform = '';
                    if (window.BoothModules?.placePropSafely?.(p, ['counter-near'])) return;
                    p.style.left = '0px'; p.style.top = '0px';
                    document.getElementById('counter-near-surface')?.appendChild(p);
                };

                function draw() {
                    const off = document.body.classList.contains('lights-off'), r = RECIPES[st.idx], ok = hasL() && hasI() && !st.brew && !off;
                    ctx.clearRect(0, 0, 144, 192); ctx.fillStyle = '#14191f'; ctx.fillRect(18, 182, 18, 8); ctx.fillRect(108, 182, 18, 8);
                    const g = ctx.createLinearGradient(8, 6, 136, 182); g.addColorStop(0, '#256ba8'); g.addColorStop(1, '#103454');
                    ctx.fillStyle = g; ctx.strokeStyle = '#0c1117'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.roundRect(10, 6, 124, 176, [12, 12, 4, 4]); ctx.fill(); ctx.stroke();
                    ctx.fillStyle = off ? '#7a3e14' : '#ff7f27'; ctx.fillRect(13, 14, 7, 164); ctx.fillRect(124, 14, 7, 164);
                    ctx.fillStyle = off ? '#1b2229' : '#f5f7fa'; ctx.beginPath(); ctx.roundRect(24, 13, 96, 28, 5); ctx.fill(); ctx.stroke();
                    if (!off) { ctx.fillStyle = '#ff7f27'; ctx.fillRect(25, 29, 94, 11); ctx.fillStyle = '#123859'; ctx.font = 'bold 9.5px Chakra Petch,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('WELLCHEERS', 72, 25); }
                    ctx.fillStyle = off ? '#090d12' : '#0f1c29'; ctx.fillRect(24, 47, 64, 88); ctx.strokeStyle = '#8fa4b8'; ctx.lineWidth = 1.5; ctx.strokeRect(24, 47, 64, 88);
                    const cols = [['#78a86b', '#e67e22', '#5dade2'], ['#f2f3f5', '#ff7f27', '#10ac84'], ['#ff7f27', '#5dade2', '#78a86b']];
                    for (let row = 0; row < 3; row++) { ctx.fillStyle = '#3b4a59'; ctx.fillRect(26, 72 + row * 28, 60, 3); for (let c = 0; c < 3; c++) { ctx.fillStyle = off ? '#26303a' : cols[row][c]; ctx.beginPath(); ctx.roundRect(31 + c * 19, 54 + row * 28, 12, 17, 2); ctx.fill(); } }
                    ctx.fillStyle = '#182430'; ctx.fillRect(93, 47, 27, 88); ctx.strokeRect(93, 47, 27, 88);
                    ctx.fillStyle = off ? '#080b0e' : (st.brew ? '#4af626' : (ok ? '#ff9f43' : '#1e354a')); ctx.fillRect(97, 52, 19, 10);
                    RECIPES.forEach((item, i) => { ctx.fillStyle = (i === st.idx && !off) ? item.col : '#2c3d4f'; ctx.fillRect(98, 66 + i * 11, 17, 7); });
                    ctx.fillStyle = '#0d131a'; ctx.beginPath(); ctx.roundRect(24, 143, 96, 28, 4); ctx.fill(); ctx.strokeStyle = '#ff7f27'; ctx.stroke();
                    if (!off && (st.brew || (st.outZ && st.outZ.querySelector('.stage-prop')))) { ctx.fillStyle = r.col; ctx.beginPath(); ctx.roundRect(58, 151, 28, 12, 3); ctx.fill(); }
                }
                function startBrew() {
                    const r = RECIPES[st.idx];
                    if (st.brew || document.body.classList.contains('lights-off') || !hasL() || !hasI()) {
                        st.msg = `Нужно: ${r.liqName} (≥50 мл) + ${r.ingName}!`;
                        window.BoothModules?.playTone('err'); st._sync?.(); return;
                    }
                    st.brew = true; st.prog = 0; st.msg = 'Идёт розлив...';
                    window.BoothModules?.playTone('click'); draw(); st._sync?.();
                }

                function finishBrew() {
                    st.brew = false; st.prog = 0;
                    const r = RECIPES[st.idx], lp = getL(), ip = getI();
                    if (!hasL() || !hasI()) { draw(); return; }
                    if (!st.outZ) { window.BoothModules.openLazyMenu(menuId); window.BoothModules.closeLazyMenu(menuId); }
                    st.outZ.classList.add('drop-zone');
                    const sp = window.BoothModules.spawnProp(st.outZ.dataset.zone, r.out, 0, 0);
                    st.outZ.classList.remove('drop-zone');
                    if (!sp) { st.msg = 'Освободите лоток выдачи!'; window.BoothModules?.playTone('err'); draw(); return; }
                    window.LootModule?.drainContainerLiquid(lp, 50); if (ip) ip.remove();
                    st.msg = `Готово: ${r.title}!`; window.BoothModules?.playTone('ok'); draw(); st._sync?.();
                }

                window.BoothModules.registerLazyMenu(menuId, () => {
                    const pop = mk('div', `left:${Math.min(1150, 260 + (instanceIndex - 1) * 40)}px;top:${Math.min(440, 280 + (instanceIndex - 1) * 30)}px;width:368px;height:375px;`, document.getElementById('booth-stage'), 'draggable-popup');
                    const bar = mk('div', '', pop, 'popup-bar'); mk('span', '', bar).textContent = `WELLCHEERS #${instanceIndex}`;
                    const xBtn = mk('button', '', bar, 'popup-x'); xBtn.textContent = '✕';
                    const body = mk('div', 'flex:1;padding:10px;background:#121517;display:flex;flex-direction:column;justify-content:space-between;gap:8px;', pop);
                    const sel = mk('select', 'width:100%;padding:7px;background:#221c18;border:1.5px solid #ff7f27;color:#ffd591;font:700 12.5px "Chakra Petch",sans-serif;border-radius:4px;', body);
                    RECIPES.forEach((r, i) => { const o = mk('option', '', sel); o.value = i; o.textContent = `${r.title} (${r.liqName} + ${r.ingName})`; });
                    const row = mk('div', 'display:flex;justify-content:space-around;align-items:center;background:#181c20;padding:8px;border:1px solid #3c434a;border-radius:4px;', body);
                    const c1 = mk('div', 'text-align:center;', row), lt = mk('div', 'font:700 11px "Chakra Petch",sans-serif;color:#54a0ff;margin-bottom:4px;', c1);
                    st.lSlot = mk('div', 'position:relative;width:64px;height:64px;margin:0 auto;background:#0d1114;border:1.5px dashed #54a0ff;border-radius:4px;', c1, 'drop-zone');
                    st.lSlot.dataset.zone = `${uniqueId}-l`; st.lSlot.dataset.baseZw = '64'; st.lSlot.dataset.baseZh = '64';
                    mk('div', 'font:700 20px sans-serif;color:#ff7f27;', row).textContent = '+';
                    const c2 = mk('div', 'text-align:center;', row), it = mk('div', 'font:700 11px "Chakra Petch",sans-serif;color:#ffb44c;margin-bottom:4px;', c2);
                    st.iSlot = mk('div', 'position:relative;width:64px;height:64px;margin:0 auto;background:#0d1114;border:1.5px dashed #ffb44c;border-radius:4px;', c2, 'drop-zone');
                    st.iSlot.dataset.zone = `${uniqueId}-i`; st.iSlot.dataset.baseZw = '64'; st.iSlot.dataset.baseZh = '64';
                    const status = mk('div', 'font:700 12px "Chakra Petch",sans-serif;color:#ffb44c;text-align:center;', body);
                    const outBox = mk('div', '', body); mk('div', 'font:700 11px "Chakra Petch",sans-serif;color:#b8ad9e;margin-bottom:4px;', outBox).textContent = 'ЛОТОК ВЫДАЧИ:';
                    st.outZ = mk('div', 'position:relative;width:336px;height:72px;border:1.5px solid #ff7f27;border-radius:3px;', outBox, 'popup-inner grid-drop-zone');
                    st.outZ.dataset.zone = `${uniqueId}-o`; st.outZ.dataset.baseZw = '336'; st.outZ.dataset.baseZh = '72';
                    const goBtn = mk('button', 'padding:8px;background:linear-gradient(180deg,#1e5f9e 0%,#123859 100%);border:1.5px solid #ff7f27;border-radius:4px;color:#fff;font:700 13px "Chakra Petch",sans-serif;cursor:pointer;', body); goBtn.textContent = '🥫 ПРИГОТОВИТЬ НАПИТОК';

                    const sync = () => {
                        const r = RECIPES[st.idx], enk = r.liq === 'enkephalin';
                        sel.value = String(st.idx); lt.textContent = `${r.liqName.toUpperCase()} (≥50 МЛ)`;
                        lt.style.color = st.lSlot.style.borderColor = enk ? '#4af626' : '#54a0ff';
                        it.textContent = r.ingName.toUpperCase(); status.textContent = st.msg;
                    };
                    new MutationObserver(() => { Array.from(st.lSlot.querySelectorAll('.stage-prop')).forEach((p, k) => (k > 0 || p.dataset.isContainer !== '1' || p.dataset.liquidType !== RECIPES[st.idx].liq) ? dropBack(p) : fit(st.lSlot, p)); draw(); sync(); }).observe(st.lSlot, { childList: true });
                    new MutationObserver(() => { Array.from(st.iSlot.querySelectorAll('.stage-prop')).forEach((p, k) => (k > 0 || p.dataset.type !== RECIPES[st.idx].ing) ? dropBack(p) : fit(st.iSlot, p)); draw(); sync(); }).observe(st.iSlot, { childList: true });
                    [st.lSlot, st.iSlot].forEach(s => s.addEventListener('mousedown', e => { const p = e.target.closest('.stage-prop'); if (p) p.style.transform = ''; }, true));
                    sel.addEventListener('change', () => { st.idx = +sel.value || 0; const r = RECIPES[st.idx], lp = getL(), ip = getI(); if (lp && lp.dataset.liquidType !== r.liq) dropBack(lp); if (ip && ip.dataset.type !== r.ing) dropBack(ip); draw(); sync(); });
                    goBtn.addEventListener('click', startBrew); xBtn.addEventListener('click', () => { st.open = false; pop.classList.remove('open'); }); st._sync = sync;
                    return { open() { st.open = true; sync(); pop.classList.add('open'); }, close() { st.open = false; pop.classList.remove('open'); } };
                });

                el._getContainedProps = () => [getL(), getI(), ...(st.outZ ? Array.from(st.outZ.querySelectorAll('.stage-prop')) : [])].filter(Boolean);
                el._onDropOverModule = g => {
                    if (!g || g.dataset.visitorStock === '1') return false;
                    if (!st.lSlot) { window.BoothModules.openLazyMenu(menuId); window.BoothModules.closeLazyMenu(menuId); }
                    if (g.dataset.isContainer === '1' && (g.dataset.liquidType === 'water' || g.dataset.liquidType === 'enkephalin') && !getL()) {
                        const alt = RECIPES.findIndex(r => r.liq === g.dataset.liquidType); if (alt !== -1 && RECIPES[st.idx].liq !== g.dataset.liquidType) st.idx = alt;
                        st.lSlot.appendChild(g); fit(st.lSlot, g); draw(); return true;
                    }
                    const m = RECIPES.findIndex(r => r.ing === g.dataset.type);
                    if (m !== -1 && !getI()) { st.idx = m; st.iSlot.appendChild(g); fit(st.iSlot, g); draw(); return true; }
                    return false;
                };
                el.addEventListener('click', () => { if (!document.body.classList.contains('module-edit-mode')) st.open ? window.BoothModules.closeLazyMenu(menuId) : window.BoothModules.openLazyMenu(menuId); });
                el._onPack = () => { st.open = false; if (st.raf) { cancelAnimationFrame(st.raf); st.raf = null; } window.BoothModules.closeLazyMenu(menuId); };
                el._onUnpack = () => { draw(); startLoop(); };
                function startLoop() {
                    if (st.raf) return; st.last = performance.now();
                    const tick = now => { if (!el.isConnected) { st.raf = null; return; } const dt = Math.min(100, now - st.last); st.last = now; if (!document.hidden && !document.body.classList.contains('lights-off') && st.brew) { st.prog = Math.min(1, st.prog + dt / 1200); draw(); if (st._sync && st.open) st._sync(); if (st.prog >= 1) finishBrew(); } st.raf = requestAnimationFrame(tick); };
                    st.raf = requestAnimationFrame(tick);
                }
                draw(); startLoop();
            }
        }
    ];


 
    const instanceCounters = Object.create(null);

    function createModuleElement(moduleId) {
        const def = MODULES_REGISTRY.find(m => m.id === moduleId);
        if (!def) return null;
        instanceCounters[def.id] = (instanceCounters[def.id] || 0) + 1;
        const idx = instanceCounters[def.id], uniqueId = `${def.id}-${idx}`;
        const el = document.createElement('div');
        el.id = uniqueId;
        el.className = 'booth-module' + (def.className ? ` ${def.className}` : '');
        el.dataset.moduleDefId = def.id;
        el.dataset.baseMw = String(def.w);
        el.dataset.baseMh = String(def.h);
        el.dataset.modCode = def.code;
        el.dataset.modAccent = def.accent;
        el.dataset.basePrice = String(def.basePrice || 100);
        el.dataset.tip = `${def.title} #${idx}`;
        if (def.sub) el.dataset.tipSub = def.sub;
        if (def.editOnlyTip) el.dataset.tipEditOnly = '1';
        if (def.reflowGrid) el.dataset.reflowGrid = '1';
        if (window.BoothModules && typeof window.BoothModules.registerModule === 'function') {
            window.BoothModules.registerModule(el, {
                id: uniqueId,
                width: def.w,
                height: def.h,
                title: `${def.title} #${idx}`,
                sub: def.sub,
                code: def.code,
                accent: def.accent,
                basePrice: def.basePrice || 100,
                reflowGrid: def.reflowGrid,
                editOnlyTip: def.editOnlyTip
            });
        }
        if (typeof def.setupInstance === 'function') def.setupInstance(el, uniqueId, idx);
        return el;
    }

    function spawnModuleCrate(moduleId, targetZone = null, col = 0) {
        const bm = window.BoothModules;
        if (!bm || typeof bm.packModule !== 'function') return null;
        const modEl = createModuleElement(moduleId);
        if (!modEl) return null;
        const zone = targetZone || document.getElementById('counter-far-surface');
        if (!zone) return null;
        const zr = zone.getBoundingClientRect(), scale = zr.width / (zone.offsetWidth || 576);
        const ok = bm.packModule(modEl, zone, zr.left + ((col * 24) + 48) * scale, zr.top + 36 * scale);
        if (ok) {
            if (typeof bm.playTone === 'function') bm.playTone('pack');
            return modEl;
        }
        return null;
    }

    function syncDebugModules() {
        if (!window.BoothModules || typeof window.BoothModules.registerDebugProvider !== 'function') return;
        window.BoothModules.registerDebugProvider('modules', () => MODULES_REGISTRY.map(mod => ({
            id: mod.id,
            title: `${mod.title} (${mod.basePrice || 100} ₳)`,
            spawn: () => spawnModuleCrate(mod.id)
        })));
    }

    if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', syncDebugModules);
    else syncDebugModules();

    return { registry: MODULES_REGISTRY, createModuleElement, spawnModuleCrate, syncDebugModules };
})();
