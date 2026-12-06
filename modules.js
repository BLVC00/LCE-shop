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
    // 1. РЕЕСТР ОРИГИНАЛЬНЫХ МОДУЛЕЙ + КРАН И СЛИВ (С БАЗОВЫМИ ЦЕНАМИ КОРОБОК)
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

                // Регистрация окна утилизатора в централизованной ленивой системе index.html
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

                // Возвращаем содержимое утилизатора для расчёта цены коробки модуля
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

                // Обработчик сброса предмета прямо на закрытый/открытый люк мусорки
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

                // При упаковке мусорки в ящик её окно принудительно закрывается, а люк захлопывается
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
        }
    ];

    const instanceCounters = Object.create(null);

    function createModuleElement(moduleId) {
        const def = MODULES_REGISTRY.find(m => m.id === moduleId);
        if (!def) return null;

        instanceCounters[def.id] = (instanceCounters[def.id] || 0) + 1;
        const idx = instanceCounters[def.id];
        const uniqueId = `${def.id}-${idx}`;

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

        if (typeof def.setupInstance === 'function') {
            def.setupInstance(el, uniqueId, idx);
        }

        return el;
    }

    function spawnModuleCrate(moduleId, targetZone = null, col = 0) {
        const bm = window.BoothModules;
        if (!bm || typeof bm.packModule !== 'function') return null;

        const modEl = createModuleElement(moduleId);
        if (!modEl) return null;

        const zone = targetZone || document.getElementById('counter-far-surface');
        if (!zone) return null;

        const zr = zone.getBoundingClientRect();
        const scale = zr.width / (zone.offsetWidth || 576);
        const cx = zr.left + ((col * 24) + 48) * scale;
        const cy = zr.top + 36 * scale;

        const ok = bm.packModule(modEl, zone, cx, cy);
        if (ok) {
            if (typeof bm.playTone === 'function') bm.playTone('pack');
            return modEl;
        }
        return null;
    }

    function syncDebugModules() {
        if (!window.BoothModules || typeof window.BoothModules.registerDebugProvider !== 'function') return;

        window.BoothModules.registerDebugProvider(
            'modules',
            () => MODULES_REGISTRY.map(mod => ({
                id: mod.id,
                title: `${mod.title} (${mod.basePrice || 100} ₳)`,
                spawn: () => spawnModuleCrate(mod.id)
            }))
        );
    }

    if (document.readyState === 'loading') {
        window.addEventListener('DOMContentLoaded', syncDebugModules);
    } else {
        syncDebugModules();
    }

    return {
        registry: MODULES_REGISTRY,
        createModuleElement,
        spawnModuleCrate,
        syncDebugModules
    };
})();
