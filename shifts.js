window.ShiftModule = (() => {
    const SHIFT_CONFIGS = [
        {
            shift: 0,
            title: 'Смена 0 — Инструктаж',
            baseVisitors: 3,
            storyCount: 1,
            specialCount: 0,
            ticker: '◆ БОРТОВОЙ ТЕРМИНАЛ: Смена 0 открыта. Пройдите инструктаж у Мозес и опробуйте торговлю.'
        },
        {
            shift: 1,
            title: 'Смена 1 — Сектор 9-B',
            baseVisitors: 4,
            storyCount: 0,
            specialCount: 0,
            ticker: '◆ НЕДЕЛЯ 1 (ДЕНЬ 1/7): Еженедельная норма для Limbus Company — 200 ₳ (сдача в конце недели) ◆ Высокий спрос на Энкефалин.'
        },
        {
            shift: 2,
            title: 'Смена 2 — Пограничный квартал',
            baseVisitors: 5,
            storyCount: 0,
            specialCount: 0,
            ticker: '◆ НЕДЕЛЯ 1 (ДЕНЬ 2/7): В квартале много старьёвщиков и бедняков Переулков.'
        },
        {
            shift: 3,
            title: 'Смена 3 — Ночной патруль',
            baseVisitors: 5,
            storyCount: 0,
            specialCount: 0,
            ticker: '◆ НЕДЕЛЯ 1 (ДЕНЬ 3/7): Повышайте привлекательность витрины, чтобы привлечь старшие ранги.'
        }
    ];

    const MAX_ACTIVE_SHOWCASES = 3;

    const MODULE_ATTRACTIVENESS_WEIGHTS = {
        'wall-showcase-niche': 10,
        'unified-monitor-unit': 8,
        'mod-shelf-1': 5
    };

    // =========================================================================
    // КОММУНАЛЬНЫЕ УСЛУГИ ФУРГОНА (ЭНЕРГИЯ, ВОДА, СТОЯНКА)
    // =========================================================================
    const UTILITY_SERVICES = [
        {
            id: 'energy',
            icon: '⚡',
            title: 'Энергия',
            baseCost: 8,
            accent: '#4af626',
            desc: 'Питание освещения, терминала и модулей поста. Без оплаты свет отключается.'
        },
        {
            id: 'water',
            icon: '💧',
            title: 'Вода',
            baseCost: 5,
            accent: '#54a0ff',
            desc: 'Подача технической и питьевой воды в кран.'
        },
        {
            id: 'parking',
            icon: '🅿️',
            title: 'Стоянка',
            baseCost: 10,
            accent: '#ffb44c',
            desc: 'Аренда парковочного места. Без оплаты есть риск кражи 1–2 вещей и штраф -10% к наценке.'
        }
    ];


    // =========================================================================
    // НОЧНОЙ МАГАЗИН (МОДУЛИ И БУДУЩИЕ ТОВАРЫ / УЛУЧШЕНИЯ)
    // =========================================================================
    const NIGHT_SHOP_CATALOG = [
        {
            id: 'shop_shelf',
            category: 'module',
            moduleId: 'mod-shelf-1',
            icon: '🗄️',
            title: 'Настенная полка',
            desc: 'Стеллаж 13×6 клеток для хранения запасов.',
            price: 120,
            accent: '#c9923e'
        },
        {
            id: 'shop_showcase',
            category: 'module',
            moduleId: 'wall-showcase-niche',
            icon: '🪟',
            title: 'Стеклянная витрина',
            desc: 'Привлекает богатых клиентов и задаёт спрос по тегам.',
            price: 165,
            accent: '#4ad4f6'
        },
        {
            id: 'shop_faucet',
            category: 'module',
            moduleId: 'mod-faucet-1',
            icon: '🚰',
            title: 'Водяной кран',
            desc: 'Позволяет бесплатно наполнять капсулы водой.',
            price: 145,
            accent: '#3498db'
        },
        {
            id: 'shop_drain',
            category: 'module',
            moduleId: 'mod-drain-1',
            icon: '🕳️',
            title: 'Сливная решётка',
            desc: 'Позволяет быстро сливать лишнюю жидкость из тары.',
            price: 90,
            accent: '#7f8c8d'
        },
        {
            id: 'shop_trash',
            category: 'module',
            moduleId: 'wall-trash-hatch',
            icon: '🗑️',
            title: 'Люк-утилизатор',
            desc: 'Встроенный отсек для складирования и сброса хлама.',
            price: 105,
            accent: '#b8251e'
        },
        {
            id: 'shop_tv',
            category: 'module',
            moduleId: 'unified-monitor-unit',
            icon: '📺',
            title: 'Бортовой TV / Радио',
            desc: 'Повышает привлекательность поста (+8%) и крутит эфир.',
            price: 195,
            accent: '#4af626'
        },
        {
            id: 'shop_future_slot_1',
            category: 'future',
            icon: '🔒',
            title: 'Спец-оборудование [СКОРО]',
            desc: 'Зарезервированный слот под будущие улучшения фургона.',
            price: 0,
            locked: true,
            accent: '#596269'
        }
    ];

    const NIGHT_DESTINATIONS = [
        {
            id: 'backstreets_scavenge',
            icon: '🔦',
            title: 'Переулки (Сбор утиля)',
            desc: 'Осмотреть ночные развалины в поисках проводов, лома и капсул.',
            tag: 'БЕСПЛАТНО • ХАБАР',
            accent: '#c9923e',
            onSelect() {
                const pool = ['wiring_low', 'wiring_mid', 'scrap_metal_low', 'scrap_metal_mid', 'plastic_waste_low', 'small_capsule_empty', 'cheap_stimulator'];
                const count = 2 + Math.floor(Math.random() * 2);
                const found = [];
                for (let i = 0; i < count; i++) {
                    const k = pool[Math.floor(Math.random() * pool.length)];
                    if (window.BoothModules && typeof window.BoothModules.spawnProp === 'function') {
                        window.BoothModules.spawnProp('counter-near', k, i * 2, 0);
                    }
                    const def = window.LootModule && window.LootModule.items ? window.LootModule.items[k] : null;
                    found.push(def ? def.title : k);
                }
                return `Ночная вылазка в Переулки принесла находки на прилавок:\n• ${found.join('\n• ')}`;
            }
        },
        {
            id: 'workshop_supply',
            icon: '⚙️',
            title: 'Ночная Мастерская',
            desc: 'Закупить уцелевший модуль или качественный расходник (-90 ₳).',
            tag: '-90 ₳ • СНАБЖЕНИЕ',
            accent: '#4ad4f6',
            cost: 90,
            onSelect(ctx) {
                if (ctx.ahn < 90) return null;
                if (window.BoothModules && typeof window.BoothModules.addAhn === 'function') {
                    window.BoothModules.addAhn(-90);
                }
                const roll = Math.random();
                if (roll < 0.45 && window.CustomModules && typeof window.CustomModules.spawnModuleCrate === 'function') {
                    const mods = ['mod-shelf-1', 'mod-faucet-1', 'mod-drain-1'];
                    const mId = mods[Math.floor(Math.random() * mods.length)];
                    const near = document.getElementById('counter-near-surface');
                    window.CustomModules.spawnModuleCrate(mId, near, 0);
                    return 'В ночной мастерской удалось выкупить упакованный модуль (ящик на прилавке).';
                }
                const items = ['enkephalin_capsule_medium', 'standard_stimulator', 'wiring_high', 'scrap_metal_high'];
                const k = items[Math.floor(Math.random() * items.length)];
                if (window.BoothModules && typeof window.BoothModules.spawnProp === 'function') {
                    window.BoothModules.spawnProp('counter-near', k, 0, 0);
                }
                const def = window.LootModule && window.LootModule.items ? window.LootModule.items[k] : null;
                return `В мастерской приобретён товар: ${def ? def.title : k}.`;
            }
        },
        {
            id: 'office_contacts',
            icon: '📡',
            title: 'Связь с Офисами',
            desc: 'Разослать листовки по району: +15% к потоку и статусу клиентов завтра (-60 ₳).',
            tag: '-60 ₳ • РЕКЛАМА',
            accent: '#4af626',
            cost: 60,
            onSelect(ctx) {
                if (ctx.ahn < 60) return null;
                if (window.BoothModules && typeof window.BoothModules.addAhn === 'function') {
                    window.BoothModules.addAhn(-60);
                }
                state.nextShiftPromoBonus = 0.15;
                state.nextShiftExtraVisitors = 1;
                return 'Листовки разосланы: в следующей смене придёт больше клиентов и вырастет шанс старших рангов.';
            }
        },
        {
            id: 'van_rest',
            icon: '🛌',
            title: 'Отдых в фургоне',
            desc: 'Переждать Ночь Чистильщиков за закрытыми ставнями без трат.',
            tag: 'БЕЗОПАСНО • ОТДЫХ',
            accent: '#a4b0be',
            onSelect() {
                return 'Вы переждали Ночь Чистильщиков внутри укреплённого фургона. Пост готов к новой смене.';
            }
        }
    ];

    const state = {
        currentShift: 0,
        active: false,
        ended: false,
        shiftStartAhn: 200,
        earnedInShift: 0,
        servedCount: 0,
        totalPlannedVisitors: 0,
        visitorBreakdown: { base: 0, story: 0, special: 0, attractBonus: 0 },
        boothAttractiveness: 0,
        nextShiftPromoBonus: 0,
        nextShiftExtraVisitors: 0,
        weekIndex: -1,
        weeklyQuota: 200,
        weeklyQuotaPaid: false,
        weeklyQuotaFailedCount: 0,
        mosesQuotaPendingToday: false,
        buyerDaysInWeek: [],
        hasBulkBuyerToday: false,
        bulkBuyerSpawnedToday: false,
        bulkBuyerVisitSlot: -1,
        lockedShowcase: {
            tags: [],
            itemCount: 0,
            totalValue: 0,
            avgValue: 0,
            wealthShift: 0
        },
        tabletEl: null,
        activeTabletTab: 'actions',
        nightActionDone: false,
        paidUtilities: {
            energy: false,
            water: false,
            parking: false
        },
        utilityDebts: {
            energy: 0,
            water: 0,
            parking: 0
        },
        energyCutActive: false,
        parkingPenaltyActive: false,
        lastNightIncidents: []
    };


    function isShowcaseModule(modEl) {
        if (!modEl) return false;
        const defId = modEl.dataset.moduleDefId || '';
        return defId === 'wall-showcase-niche' || modEl.dataset.isShowcase === '1' || !!modEl.querySelector('.showcase-inner');
    }

    function getActiveShowcases() {
        const all = Array.from(document.querySelectorAll('.booth-module')).filter(isShowcaseModule);
        return all.slice(0, MAX_ACTIVE_SHOWCASES);
    }

    function computeWeeklyQuota(weekIdx) {
        if (weekIdx < 0) return 0;
        return Math.round(200 * Math.pow(1.05, weekIdx));
    }

    function getWeekMeta(shiftNum) {
        if (shiftNum <= 0) {
            return { weekNumber: 0, weekIdx: -1, dayOfWeek: 0, isWeekStart: false, isQuotaCollectionDay: false, quota: 0 };
        }
        const weekIdx = Math.floor((shiftNum - 1) / 7);
        const dayOfWeek = ((shiftNum - 1) % 7) + 1;
        const isQuotaCollectionDay = shiftNum >= 8 && dayOfWeek === 1;
        const quotaToCollect = isQuotaCollectionDay ? computeWeeklyQuota(weekIdx - 1) : computeWeeklyQuota(weekIdx);
        return {
            weekNumber: weekIdx + 1,
            weekIdx,
            dayOfWeek,
            isWeekStart: dayOfWeek === 1,
            isQuotaCollectionDay,
            quota: quotaToCollect
        };
    }

    function getShiftConfig(num) {
        const wm = getWeekMeta(num);
        if (SHIFT_CONFIGS[num]) return SHIFT_CONFIGS[num];
        return {
            shift: num,
            title: `Смена ${num} — Неделя ${wm.weekNumber} (День ${wm.dayOfWeek}/7)`,
            baseVisitors: 5 + Math.min(2, Math.floor(wm.weekIdx / 2)),
            storyCount: 0,
            specialCount: 0,
            ticker: `◆ НЕДЕЛЯ ${wm.weekNumber} (ДЕНЬ ${wm.dayOfWeek}/7) ◆ Недельная норма Limbus Company: ${wm.quota} ₳ (+5% в неделю).`
        };
    }

    function ensureWeekSchedule(shiftNum) {
        if (shiftNum <= 0) {
            state.weekIndex = -1;
            state.weeklyQuota = 0;
            state.weeklyQuotaPaid = false;
            state.mosesQuotaPendingToday = false;
            state.hasBulkBuyerToday = false;
            state.bulkBuyerSpawnedToday = false;
            state.bulkBuyerVisitSlot = -1;
            return;
        }

        const wm = getWeekMeta(shiftNum);
        const dayIdx = wm.dayOfWeek - 1;

        if (state.weekIndex !== wm.weekIdx) {
            state.weekIndex = wm.weekIdx;
            state.weeklyQuota = wm.quota;
            state.weeklyQuotaPaid = false;

            const days = [0, 1, 2, 3, 4, 5, 6];
            for (let i = days.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [days[i], days[j]] = [days[j], days[i]];
            }
            state.buyerDaysInWeek = days.slice(0, 3).sort((a, b) => a - b);
        }

        state.mosesQuotaPendingToday = wm.isQuotaCollectionDay && !state.weeklyQuotaPaid;

        state.hasBulkBuyerToday = state.buyerDaysInWeek.includes(dayIdx);
        state.bulkBuyerSpawnedToday = false;
        const regularSlots = Math.max(1, state.totalPlannedVisitors - (state.mosesQuotaPendingToday ? 1 : 0));
        state.bulkBuyerVisitSlot = state.hasBulkBuyerToday
            ? Math.max(1, Math.floor(Math.random() * Math.max(2, regularSlots)))
            : -1;
    }

    function getPlayerAhn() {
        const tag = document.getElementById('ahn-tag');
        if (!tag) return 0;
        return parseInt(tag.textContent.replace(/[^\d-]/g, ''), 10) || 0;
    }

    function getUtilityBillAmount(utilDef) {
        if (!utilDef) return 0;
        const shiftScale = state.currentShift <= 0 ? 0 : utilDef.baseCost + Math.floor(state.currentShift / 3) * 5;
        const debt = state.utilityDebts[utilDef.id] || 0;
        return shiftScale + debt;
    }

    function syncBoothLightState(forceOff) {
        const btnLight = document.getElementById('btn-light');
        if (forceOff) {
            document.body.classList.add('lights-off');
            if (btnLight) btnLight.classList.remove('active');
        } else {
            document.body.classList.remove('lights-off');
            if (btnLight) btnLight.classList.add('active');
        }
    }

    function bindLightCutGuard() {
        if (window.__shiftLightGuardBound) return;
        window.__shiftLightGuardBound = true;
        const btnLight = document.getElementById('btn-light');
        if (!btnLight) return;
        btnLight.addEventListener('click', e => {
            if (!state.energyCutActive) return;
            e.stopImmediatePropagation();
            e.preventDefault();
            document.body.classList.add('lights-off');
            btnLight.classList.remove('active');
            if (window.BoothModules && typeof window.BoothModules.playTone === 'function') {
                window.BoothModules.playTone('err');
            }
        }, true);
    }

    function bindMarkupPenaltyGuard() {
        if (window.__shiftMarkupPenaltyBound) return;
        window.__shiftMarkupPenaltyBound = true;
        const lm = window.LootModule;
        if (!lm || typeof lm.setItemPriceModifier !== 'function') return;
        const origSetMod = lm.setItemPriceModifier;
        lm.setItemPriceModifier = function (el, modPct) {
            let adjusted = Math.round(Number(modPct) || 0);
            if (state.parkingPenaltyActive && el && el.dataset.visitorStock !== '1' && adjusted > 0) {
                adjusted = Math.max(0, adjusted - 10);
            }
            return origSetMod.call(this, el, adjusted);
        };
    }

    function applyMarkupPenaltyToExistingProps(enablePenalty) {
        const lm = window.LootModule;
        if (!lm || typeof lm.setItemPriceModifier !== 'function') return;
        document.querySelectorAll('.stage-prop').forEach(el => {
            if (el.dataset.visitorStock === '1') return;
            const curMod = Number(el.dataset.priceModPct || 0);
            if (enablePenalty) {
                if (el.dataset.parkingPenaltyApplied !== '1') {
                    el.dataset.parkingPenaltyApplied = '1';
                    el.dataset.prePenaltyModPct = String(curMod);
                    lm.setItemPriceModifier(el, curMod);
                }
            } else if (el.dataset.parkingPenaltyApplied === '1') {
                const prev = Number(el.dataset.prePenaltyModPct || 15);
                delete el.dataset.parkingPenaltyApplied;
                delete el.dataset.prePenaltyModPct;
                lm.setItemPriceModifier(el, prev);
            }
        });
    }

    function stealIndoorItemsFromUnpaidParking() {
        const stage = document.getElementById('booth-stage');
        if (!stage) return [];
        const candidates = Array.from(stage.querySelectorAll('.stage-prop')).filter(el => {
            if (el.dataset.questItem === '1' || el.dataset.visitorStock === '1') return false;
            const zone = el.closest('.drop-zone');
            if (!zone || zone.dataset.zone === 'counter-far') return false;
            return true;
        });
        if (!candidates.length) return [];

        for (let i = candidates.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
        }

        const stealCount = Math.min(candidates.length, 1 + Math.floor(Math.random() * 2));
        const stolen = [];
        for (let i = 0; i < stealCount; i++) {
            const el = candidates[i];
            const title = (el.dataset.tip || el.dataset.type || 'Предмет').trim();
            stolen.push(title);
            if (el.dataset.packedModule && window.BoothModules && typeof window.BoothModules.deletePackedModule === 'function') {
                window.BoothModules.deletePackedModule(el.dataset.packedModule);
            }
            if (el.parentElement) el.parentElement.removeChild(el);
        }
        return stolen;
    }

    function evaluateBoothAttractiveness() {
        let score = 0;
        let countedShowcases = 0;
        const modules = document.querySelectorAll('.booth-module');
        modules.forEach(m => {
            if (isShowcaseModule(m)) {
                if (countedShowcases >= MAX_ACTIVE_SHOWCASES) return;
                countedShowcases++;
            }
            const defId = m.dataset.moduleDefId || '';
            const customBonus = Number(m.dataset.attractBonus);
            if (Number.isFinite(customBonus)) {
                score += customBonus;
            } else if (Object.prototype.hasOwnProperty.call(MODULE_ATTRACTIVENESS_WEIGHTS, defId)) {
                score += MODULE_ATTRACTIVENESS_WEIGHTS[defId];
            } else {
                score += 4;
            }
        });

        if (!document.body.classList.contains('lights-off')) score += 6;
        const alarmBtn = document.getElementById('btn-alarm');
        if (alarmBtn && alarmBtn.classList.contains('active')) score -= 25;

        const farJunk = document.querySelectorAll('#counter-far-surface .stage-prop[data-type^="junk_"]').length;
        score -= farJunk * 5;

        return Math.max(0, Math.min(100, Math.round(score)));
    }

    function captureShowcaseSnapshot() {
        const activeShowcases = getActiveShowcases();
        const showcaseItems = [];
        activeShowcases.forEach(mod => {
            const inner = mod.querySelector('.showcase-inner') || mod;
            inner.querySelectorAll('.stage-prop').forEach(el => {
                if (el.dataset.visitorStock !== '1') showcaseItems.push(el);
            });
        });

        const tagSet = new Set();
        let totalValue = 0;

        showcaseItems.forEach(el => {
            if (window.LootModule && typeof window.LootModule.getElementTags === 'function') {
                window.LootModule.getElementTags(el).forEach(t => tagSet.add(t));
            } else if (el.dataset.tags) {
                el.dataset.tags.split(',').map(s => s.trim().toLowerCase()).filter(Boolean).forEach(t => tagSet.add(t));
            }

            if (window.LootModule && typeof window.LootModule.calculateElementPrice === 'function') {
                const info = window.LootModule.calculateElementPrice(el);
                if (info && info.valid) totalValue += Math.max(0, info.currentPrice);
            } else {
                totalValue += Math.max(0, Math.round(Number(el.dataset.basePrice) || 0));
            }
        });

        const itemCount = showcaseItems.length;
        const avgValue = itemCount > 0 ? Math.round(totalValue / itemCount) : 0;

        const attract = evaluateBoothAttractiveness();
        const valueFactor = Math.min(0.45, (totalValue / 900) * 0.30 + (avgValue / 300) * 0.15);
        const attractFactor = Math.min(0.25, (attract / 100) * 0.25);
        const promoBonus = state.nextShiftPromoBonus || 0;
        state.nextShiftPromoBonus = 0;

        const wealthShift = itemCount > 0
            ? Math.min(0.75, Number((valueFactor + attractFactor + promoBonus).toFixed(3)))
            : 0;

        state.lockedShowcase = {
            tags: Array.from(tagSet),
            itemCount,
            totalValue,
            avgValue,
            wealthShift
        };

        return state.lockedShowcase;
    }

    function stealOutdoorCounterItems() {
        const farCounter = document.getElementById('counter-far-surface');
        if (!farCounter) return [];
        const stolen = [];
        const props = Array.from(farCounter.querySelectorAll('.stage-prop'));
        props.forEach(el => {
            if (el.dataset.questItem === '1') return;
            const title = (el.dataset.tip || el.dataset.type || 'Предмет').trim();
            stolen.push(title);
            if (el.dataset.packedModule && window.BoothModules && typeof window.BoothModules.deletePackedModule === 'function') {
                window.BoothModules.deletePackedModule(el.dataset.packedModule);
            }
            if (el.parentElement) el.parentElement.removeChild(el);
        });
        return stolen;
    }

    function rollWeightedRank(minRank = 1, maxRank = 9) {
        const shift = state.lockedShowcase.wealthShift || 0;

        let unlockedMinRank = 7;
        if (shift >= 0.65) unlockedMinRank = 1;
        else if (shift >= 0.54) unlockedMinRank = 2;
        else if (shift >= 0.43) unlockedMinRank = 3;
        else if (shift >= 0.33) unlockedMinRank = 4;
        else if (shift >= 0.23) unlockedMinRank = 5;
        else if (shift >= 0.14) unlockedMinRank = 6;

        const lo = Math.max(1, Math.min(9, Math.max(Math.round(minRank), unlockedMinRank)));
        const hi = Math.max(lo, Math.min(9, Math.round(maxRank)));

        const baseWeights = { 9: 42, 8: 34, 7: 20, 6: 12, 5: 8, 4: 5, 3: 3.5, 2: 2, 1: 1.2 };
        const entries = [];
        let totalW = 0;

        for (let r = lo; r <= hi; r++) {
            const normRichness = (9 - r) / 8;
            const mod = (1 - shift * 0.45 * (1 - normRichness)) + shift * 1.35 * normRichness;
            const w = Math.max(0.5, (baseWeights[r] || 5) * mod);
            entries.push({ rank: r, weight: w });
            totalW += w;
        }

        let roll = Math.random() * totalW;
        for (let i = 0; i < entries.length; i++) {
            roll -= entries[i].weight;
            if (roll <= 0) return entries[i].rank;
        }
        return entries[entries.length - 1].rank;
    }

    function computeShiftVisitorPlan(cfg) {
        const attract = evaluateBoothAttractiveness();
        state.boothAttractiveness = attract;

        const moduleVisitorBonus = Math.min(3, Math.floor(attract / 30));
        const attractBonus = moduleVisitorBonus + (state.nextShiftExtraVisitors || 0);
        const base = cfg.baseVisitors || 4;
        const story = (cfg.storyCount || 0) + (state.mosesQuotaPendingToday ? 1 : 0);
        const special = (cfg.specialCount || 0) + (state.hasBulkBuyerToday ? 1 : 0);
        const total = Math.min(12, base + story + special + attractBonus);

        state.visitorBreakdown = { base, story, special, attractBonus };
        state.totalPlannedVisitors = total;
        return total;
    }

    function getRemainingVisitorsCount() {
        return Math.max(0, state.totalPlannedVisitors - state.servedCount);
    }

    function updateShiftHud() {
        const shiftTag = document.getElementById('shift-tag');
        const shiftBadge = document.getElementById('window-shift-badge');
        if (!shiftTag) return;

        const cfg = getShiftConfig(state.currentShift);
        const wm = getWeekMeta(state.currentShift);
        const earned = Math.max(0, getPlayerAhn() - state.shiftStartAhn);
        const remaining = getRemainingVisitorsCount();
        state.earnedInShift = earned;

        if (state.active && !state.ended) {
            shiftTag.textContent = `СМЕНА ${state.currentShift} • ОСТ: ${remaining}`;
        } else {
            shiftTag.textContent = `СМЕНА ${state.currentShift}`;
        }

        if (shiftBadge) {
            shiftBadge.dataset.tip = cfg.title;
            const b = state.visitorBreakdown;
            const activeScCount = getActiveShowcases().length;
            const showcaseInfo = state.lockedShowcase.itemCount > 0
                ? `Витрины (активно ${activeScCount}/${MAX_ACTIVE_SHOWCASES}): ${state.lockedShowcase.itemCount} шт. (${state.lockedShowcase.totalValue} ₳)`
                : `Витрины (активно ${activeScCount}/${MAX_ACTIVE_SHOWCASES}): пусто`;
            const buyerNote = state.hasBulkBuyerToday ? ' | Ожидается Скупщик' : '';

            if (state.currentShift > 0) {
                const quotaStatus = wm.isQuotaCollectionDay
                    ? (state.weeklyQuotaPaid ? `сдана (${state.weeklyQuota} ₳)` : `Мозес придёт последней (${state.weeklyQuota} ₳)`)
                    : `копится к концу недели (${computeWeeklyQuota(wm.weekIdx)} ₳)`;
                shiftBadge.dataset.tipSub = `Неделя ${wm.weekNumber} (День ${wm.dayOfWeek}/7) • Норма: ${quotaStatus}\nОсталось клиентов: ${remaining} из ${state.totalPlannedVisitors} (база ${b.base} + квест ${b.story} + особ. ${b.special} + привл. ${b.attractBonus})\nПривлекательность: ${state.boothAttractiveness}%${buyerNote}\n${showcaseInfo}`;
            } else {
                shiftBadge.dataset.tipSub = `Ознакомительная смена\nОсталось клиентов: ${remaining} из ${state.totalPlannedVisitors} (база ${b.base} + квест ${b.story})\nПривлекательность: ${state.boothAttractiveness}%`;
            }
        }
    }

    function updateTickerText(text) {
        const segs = document.querySelectorAll('#news-ticker-track .ticker-segment');
        segs.forEach(el => { el.textContent = text; });
    }

    function payWeeklyQuota() {
        const needed = state.weeklyQuota || 200;
        const current = getPlayerAhn();
        if (current < needed) {
            return { ok: false, needed, current };
        }
        if (window.BoothModules && typeof window.BoothModules.addAhn === 'function') {
            window.BoothModules.addAhn(-needed);
        }
        state.weeklyQuotaPaid = true;
        state.mosesQuotaPendingToday = false;
        updateShiftHud();
        return { ok: true, paid: needed, remaining: getPlayerAhn() };
    }

    function failWeeklyQuota() {
        state.weeklyQuotaPaid = false;
        state.mosesQuotaPendingToday = false;
        state.weeklyQuotaFailedCount++;
        updateShiftHud();
        return { needed: state.weeklyQuota, fails: state.weeklyQuotaFailedCount };
    }

    // =========================================================================
    // НОЧНОЙ ПЛАНШЕТ: ВКЛАДКИ (ВЫЛАЗКА / НОЧНОЙ МАГАЗИН) + ОПЛАТА УСЛУГ
    // =========================================================================
    function showTabletFeedback(pad, text, isError = false) {
        const resBox = pad.querySelector('#tablet-result-box');
        if (!resBox) return;
        resBox.style.display = 'block';
        resBox.style.borderColor = isError ? '#ff3b30' : '#4af626';
        resBox.style.background = isError ? '#261414' : '#19241c';
        resBox.style.color = isError ? '#ffd6d4' : '#d6ffdf';
        resBox.textContent = `${isError ? '✖' : '✔'} ${text}`;
    }

    function refreshTabletAhn(pad) {
        const ahnDisp = pad.querySelector('#tablet-ahn-display');
        if (ahnDisp) ahnDisp.textContent = `${getPlayerAhn()} ₳`;
    }

    function setTabletTab(pad, tabKey) {
        state.activeTabletTab = tabKey;
        const tabActionsBtn = pad.querySelector('#tablet-tab-actions');
        const tabShopBtn = pad.querySelector('#tablet-tab-shop');
        const destGrid = pad.querySelector('#tablet-destinations');
        const shopGrid = pad.querySelector('#tablet-shop-grid');
        const sectionLabel = pad.querySelector('#tablet-section-label');

        if (tabActionsBtn && tabShopBtn) {
            const isAct = tabKey === 'actions';
            tabActionsBtn.style.background = isAct ? 'linear-gradient(180deg,#472b1c 0%,#29180f 100%)' : '#1a1f24';
            tabActionsBtn.style.borderColor = isAct ? '#ffb44c' : '#4a5258';
            tabActionsBtn.style.color = isAct ? '#ffd591' : '#9e8d78';

            tabShopBtn.style.background = !isAct ? 'linear-gradient(180deg,#472b1c 0%,#29180f 100%)' : '#1a1f24';
            tabShopBtn.style.borderColor = !isAct ? '#ffb44c' : '#4a5258';
            tabShopBtn.style.color = !isAct ? '#ffd591' : '#9e8d78';
        }

        if (destGrid) destGrid.style.display = tabKey === 'actions' ? 'grid' : 'none';
        if (shopGrid) shopGrid.style.display = tabKey === 'shop' ? 'grid' : 'none';
        if (sectionLabel) {
            sectionLabel.textContent = tabKey === 'actions'
                ? 'КУДА ОТПРАВИТЬСЯ НОЧЬЮ:'
                : 'НОЧНОЙ МАГАЗИН • МОДУЛИ И ОБОРУДОВАНИЕ:';
        }
    }

    function renderUtilityButtons(pad) {
        const bar = pad.querySelector('#tablet-utilities-bar');
        if (!bar) return;
        bar.innerHTML = '';

        UTILITY_SERVICES.forEach(util => {
            const isPaid = !!state.paidUtilities[util.id];
            const amount = getUtilityBillAmount(util);
            const isFreeShift = state.currentShift <= 0 && amount === 0;

            const btn = document.createElement('button');
            btn.style.cssText = `
                flex: 1;
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 6px 10px;
                background: ${isPaid || isFreeShift ? 'linear-gradient(180deg,#1a2b1e 0%,#101a13 100%)' : 'linear-gradient(180deg,#2a1d16 0%,#171a1e 100%)'};
                border: 1.5px solid ${isPaid || isFreeShift ? '#4af626' : util.accent};
                border-radius: 4px;
                color: #ebe0c9;
                cursor: ${isPaid || isFreeShift ? 'default' : 'pointer'};
                transition: filter 0.15s, transform 0.1s;
            `;
            btn.title = util.desc;

            const statusText = isFreeShift
                ? 'БЕСПЛ.'
                : (isPaid ? 'ОПЛАЧЕНО ✓' : `${amount} ₳`);
            const statusColor = isPaid || isFreeShift ? '#4af626' : '#ffb44c';

            btn.innerHTML = `
                <span style="font:700 12px 'Chakra Petch',sans-serif;color:#f5ebd6;">${util.icon} ${util.title}</span>
                <span style="font:700 11.5px 'Share Tech Mono',monospace;color:${statusColor};">${statusText}</span>
            `;

            if (!isPaid && !isFreeShift) {
                btn.addEventListener('mouseenter', () => { btn.style.filter = 'brightness(1.18)'; });
                btn.addEventListener('mouseleave', () => { btn.style.filter = 'none'; });
                btn.addEventListener('click', () => {
                    if (state.paidUtilities[util.id]) return;
                    const currentAhn = getPlayerAhn();
                    if (currentAhn < amount) {
                        if (window.BoothModules) window.BoothModules.playTone('err');
                        showTabletFeedback(pad, `Недостаточно Ан для оплаты «${util.title}» (нужно ${amount} ₳, в кассе ${currentAhn} ₳).`, true);
                        return;
                    }
                    if (window.BoothModules && typeof window.BoothModules.addAhn === 'function') {
                        window.BoothModules.addAhn(-amount);
                        window.BoothModules.playTone('ok');
                    }
                    state.paidUtilities[util.id] = true;
                    state.utilityDebts[util.id] = 0;
                    refreshTabletAhn(pad);
                    renderUtilityButtons(pad);
                    showTabletFeedback(pad, `Счёт за «${util.title}» оплачен (-${amount} ₳).`);
                });
            }

            bar.appendChild(btn);
        });
    }

    function renderNightShop(pad) {
        const grid = pad.querySelector('#tablet-shop-grid');
        if (!grid) return;
        grid.innerHTML = '';

        NIGHT_SHOP_CATALOG.forEach(item => {
            const btn = document.createElement('button');
            const isLocked = !!item.locked;
            btn.style.cssText = `
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                justify-content: space-between;
                padding: 8px 10px;
                background: ${isLocked ? '#14171a' : 'linear-gradient(180deg, #211c17 0%, #14171a 100%)'};
                border: 1.5px solid ${isLocked ? '#383e45' : '#596269'};
                border-left: 4px solid ${item.accent || '#c9923e'};
                border-radius: 4px;
                color: ${isLocked ? '#7d8690' : '#ebe0c9'};
                text-align: left;
                cursor: ${isLocked ? 'not-allowed' : 'pointer'};
                opacity: ${isLocked ? '0.65' : '1'};
                transition: filter 0.15s, border-color 0.15s;
            `;

            const priceTag = isLocked ? 'В РАЗРАБОТКЕ' : `${item.price} ₳`;
            btn.innerHTML = `
                <div style="width:100%;display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;gap:6px;">
                    <span style="font:700 13px 'Chakra Petch',sans-serif;color:${isLocked ? '#8c969e' : '#ffd591'};">${item.icon || '📦'} ${item.title}</span>
                    <span style="font:700 11px 'Share Tech Mono',monospace;color:${isLocked ? '#7d8690' : '#4af626'};white-space:nowrap;">${priceTag}</span>
                </div>
                <div style="font:400 11.5px/1.28 'Chakra Petch',sans-serif;color:${isLocked ? '#6c757d' : '#c7b8a1'};">${item.desc}</div>
            `;

            if (!isLocked) {
                btn.addEventListener('mouseenter', () => { btn.style.borderColor = item.accent || '#ffb44c'; });
                btn.addEventListener('mouseleave', () => { btn.style.borderColor = '#596269'; });
                btn.addEventListener('click', () => {
                    const currentAhn = getPlayerAhn();
                    if (currentAhn < item.price) {
                        if (window.BoothModules) window.BoothModules.playTone('err');
                        showTabletFeedback(pad, `Недостаточно Ан для покупки «${item.title}» (нужно ${item.price} ₳, сейчас ${currentAhn} ₳).`, true);
                        return;
                    }

                    if (item.category === 'module' && item.moduleId) {
                        const near = document.getElementById('counter-near-surface');
                        if (!window.CustomModules || typeof window.CustomModules.spawnModuleCrate !== 'function') {
                            showTabletFeedback(pad, 'Модуль снабжения недоступен.', true);
                            return;
                        }
                        const spawned = window.CustomModules.spawnModuleCrate(item.moduleId, near, 0);
                        if (!spawned) {
                            if (window.BoothModules) window.BoothModules.playTone('err');
                            showTabletFeedback(pad, 'На прилавке нет свободного места под ящик (нужно 4×3 клетки). Освободите прилавок!', true);
                            return;
                        }
                        if (window.BoothModules && typeof window.BoothModules.addAhn === 'function') {
                            window.BoothModules.addAhn(-item.price);
                        }
                        refreshTabletAhn(pad);
                        showTabletFeedback(pad, `Куплено: «${item.title}» (-${item.price} ₳). Ящик доставлен на ваш прилавок.`);
                        return;
                    }

                    if (typeof item.onPurchase === 'function') {
                        const ok = item.onPurchase({ ahn: currentAhn, shift: state.currentShift });
                        if (ok === false) {
                            if (window.BoothModules) window.BoothModules.playTone('err');
                            showTabletFeedback(pad, `Не удалось приобрести «${item.title}».`, true);
                            return;
                        }
                        if (window.BoothModules && typeof window.BoothModules.addAhn === 'function') {
                            window.BoothModules.addAhn(-item.price);
                            window.BoothModules.playTone('ok');
                        }
                        refreshTabletAhn(pad);
                        showTabletFeedback(pad, `Куплено: «${item.title}» (-${item.price} ₳).`);
                    }
                });
            }

            grid.appendChild(btn);
        });
    }

    function ensureNightTablet() {
        if (state.tabletEl) return state.tabletEl;
        const stage = document.getElementById('booth-stage');
        if (!stage) return null;

        const pad = document.createElement('div');
        pad.id = 'night-shift-tablet';
        pad.style.cssText = `
            position: absolute;
            left: 420px;
            bottom: 0;
            width: 760px;
            height: 620px;
            transform: translateY(105%);
            transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
            background: linear-gradient(180deg, #2b3136 0%, #171a1d 100%);
            border: 3px solid #78828a;
            border-bottom: none;
            border-radius: 16px 16px 0 0;
            box-shadow: inset 0 0 0 2px #0c0e10, 0 -16px 42px rgba(0, 0, 0, 0.96);
            padding: 12px 16px 16px;
            display: flex;
            flex-direction: column;
            z-index: 270;
            pointer-events: auto;
        `;

        pad.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:8px;border-bottom:1.5px solid #4a5258;">
                <div style="display:flex;align-items:center;gap:8px;">
                    <span style="width:9px;height:9px;border-radius:50%;background:#ff9d2e;box-shadow:0 0 8px #ff9d2e;"></span>
                    <span style="font:700 12px 'Share Tech Mono',monospace;color:#c7b8a1;letter-spacing:1.2px;">LIMBUS TERMINAL PAD • НОЧНОЙ РЕЖИМ</span>
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                    <button id="tablet-tab-actions" style="padding:4px 10px;border:1.5px solid #ffb44c;border-radius:3px;font:700 11px 'Chakra Petch',sans-serif;cursor:pointer;">🌙 ВЫЛАЗКА</button>
                    <button id="tablet-tab-shop" style="padding:4px 10px;border:1.5px solid #4a5258;border-radius:3px;font:700 11px 'Chakra Petch',sans-serif;cursor:pointer;">🛒 НОЧНОЙ МАГАЗИН</button>
                    <span id="tablet-ahn-display" style="margin-left:8px;font:700 14px 'Share Tech Mono',monospace;color:#4af626;">200 ₳</span>
                </div>
            </div>
            <div style="flex:1;margin-top:8px;background:#0e1210;border:2px solid #4a5258;border-radius:6px;padding:12px 14px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:inset 0 0 24px rgba(0,0,0,0.95);overflow:hidden;">
                <div style="display:flex;flex-direction:column;min-height:0;flex:1;">
                    <div id="tablet-title" style="font:700 17px 'Chakra Petch',sans-serif;color:#ffb44c;margin-bottom:5px;">Смена завершена</div>
                    <div id="tablet-summary" style="font:400 12.5px/1.4 'Chakra Petch',sans-serif;color:#ebe0c9;white-space:pre-line;padding:6px 9px;background:rgba(255,255,255,0.03);border-left:3px solid #c9923e;border-radius:2px;"></div>
                    
                    <div style="margin-top:8px;">
                        <div style="font:700 11.5px 'Chakra Petch',sans-serif;color:#b8ad9e;letter-spacing:0.7px;margin-bottom:4px;">ОБЯЗАТЕЛЬНЫЕ СЧЕТА ПОСТА (ОПЛАТА ЗА СМЕНУ):</div>
                        <div id="tablet-utilities-bar" style="display:flex;gap:8px;"></div>
                    </div>

                    <div id="tablet-section-label" style="font:700 12.5px 'Chakra Petch',sans-serif;color:#ffb44c;letter-spacing:0.8px;margin:10px 0 6px;">КУДА ОТПРАВИТЬСЯ НОЧЬЮ:</div>
                    <div id="tablet-destinations" style="display:grid;grid-template-columns:1fr 1fr;gap:7px;"></div>
                    <div id="tablet-shop-grid" style="display:none;grid-template-columns:1fr 1fr;gap:7px;overflow-y:auto;padding-right:2px;max-height:220px;"></div>
                    <div id="tablet-result-box" style="display:none;margin-top:8px;padding:7px 10px;background:#19241c;border:1.5px solid #4af626;border-radius:4px;font:600 12px/1.35 'Chakra Petch',sans-serif;color:#d6ffdf;white-space:pre-line;"></div>
                </div>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:8px;padding-top:8px;border-top:1px solid #2b3338;">
                    <span id="tablet-hint" style="font:400 11.5px 'Chakra Petch',sans-serif;color:#9e8d78;">Оплатите счета поста, загляните в ночной магазин или выберите вылазку.</span>
                    <button id="tablet-next-shift-btn" style="padding:8px 16px;background:linear-gradient(180deg,#286b24 0%,#174214 100%);border:1.5px solid #c9923e;border-radius:4px;color:#e4ffe3;font:700 12.5px 'Chakra Petch',sans-serif;letter-spacing:0.7px;cursor:pointer;white-space:nowrap;">▶ НАЧАТЬ СМЕНУ</button>
                </div>
            </div>
        `;

        stage.appendChild(pad);
        state.tabletEl = pad;

        pad.querySelector('#tablet-tab-actions').addEventListener('click', () => {
            if (window.BoothModules) window.BoothModules.playTone('click');
            setTabletTab(pad, 'actions');
        });

        pad.querySelector('#tablet-tab-shop').addEventListener('click', () => {
            if (window.BoothModules) window.BoothModules.playTone('click');
            renderNightShop(pad);
            setTabletTab(pad, 'shop');
        });

        pad.querySelector('#tablet-next-shift-btn').addEventListener('click', () => {
            if (window.BoothModules) window.BoothModules.playTone('click');
            state.lastNightIncidents = [];

            if (state.currentShift > 0) {
                UTILITY_SERVICES.forEach(util => {
                    if (!state.paidUtilities[util.id]) {
                        state.utilityDebts[util.id] = getUtilityBillAmount(util);
                    }
                });

                state.energyCutActive = !state.paidUtilities.energy;

                if (!state.paidUtilities.parking) {
                    state.parkingPenaltyActive = true;
                    const stolen = stealIndoorItemsFromUnpaidParking();
                    if (stolen.length > 0) {
                        state.lastNightIncidents.push(`Из-за неоплаченной стоянки ночью украли (${stolen.length} шт.): ${stolen.join(', ')}`);
                    }
                    state.lastNightIncidents.push('Штраф за стоянку: ваша наценка снижена на 10% на эту смену');
                } else {
                    state.parkingPenaltyActive = false;
                }

                if (state.energyCutActive) {
                    state.lastNightIncidents.push('Энергия не оплачена: освещение в фургоне отключено');
                }
            } else {
                state.energyCutActive = false;
                state.parkingPenaltyActive = false;
            }

            hideNightTablet();
            setTimeout(() => {
                startShift(state.currentShift + 1);
            }, 380);
        });


        return pad;
    }

    function showNightTablet() {
        const pad = ensureNightTablet();
        if (!pad) return;
        requestAnimationFrame(() => {
            pad.style.transform = 'translateY(0%)';
        });
    }

    function hideNightTablet() {
        if (!state.tabletEl) return;
        state.tabletEl.style.transform = 'translateY(105%)';
    }

    function renderNightDestinations(pad) {
        const grid = pad.querySelector('#tablet-destinations');
        const resBox = pad.querySelector('#tablet-result-box');
        if (!grid) return;

        grid.innerHTML = '';
        if (resBox) {
            resBox.style.display = 'none';
            resBox.textContent = '';
        }
        state.nightActionDone = false;

        NIGHT_DESTINATIONS.forEach(dest => {
            const btn = document.createElement('button');
            btn.style.cssText = `
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                justify-content: space-between;
                padding: 8px 10px;
                background: linear-gradient(180deg, #241b15 0%, #15181b 100%);
                border: 1.5px solid #596269;
                border-left: 4px solid ${dest.accent || '#c9923e'};
                border-radius: 4px;
                color: #ebe0c9;
                text-align: left;
                cursor: pointer;
                transition: filter 0.15s, border-color 0.15s, transform 0.1s;
            `;
            btn.innerHTML = `
                <div style="width:100%;display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
                    <span style="font:700 13px 'Chakra Petch',sans-serif;color:#ffd591;">${dest.icon || '◆'} ${dest.title}</span>
                    <span style="font:700 10.5px 'Share Tech Mono',monospace;color:${dest.accent || '#ffb44c'};">${dest.tag || ''}</span>
                </div>
                <div style="font:400 11.5px/1.28 'Chakra Petch',sans-serif;color:#c7b8a1;">${dest.desc}</div>
            `;

            btn.addEventListener('mouseenter', () => {
                if (!state.nightActionDone) btn.style.borderColor = dest.accent || '#ffb44c';
            });
            btn.addEventListener('mouseleave', () => {
                if (!state.nightActionDone) btn.style.borderColor = '#596269';
            });

            btn.addEventListener('click', () => {
                if (state.nightActionDone) return;
                const currentAhn = getPlayerAhn();
                const outcome = typeof dest.onSelect === 'function'
                    ? dest.onSelect({ shift: state.currentShift, ahn: currentAhn })
                    : 'Ночное действие выполнено.';

                if (outcome === null) {
                    if (window.BoothModules) window.BoothModules.playTone('err');
                    showTabletFeedback(pad, `Недостаточно Ан в кассе (нужно ${dest.cost || 0} ₳, сейчас ${currentAhn} ₳).`, true);
                    return;
                }

                state.nightActionDone = true;
                if (window.BoothModules) window.BoothModules.playTone('ok');
                refreshTabletAhn(pad);

                Array.from(grid.querySelectorAll('button')).forEach(b => {
                    b.disabled = true;
                    b.style.opacity = b === btn ? '1' : '0.42';
                    b.style.cursor = 'default';
                });
                btn.style.borderColor = '#4af626';

                showTabletFeedback(pad, outcome, false);
            });

            grid.appendChild(btn);
        });
    }

    function endShift(reason = 'Смена завершена') {
        if (state.ended) return;
        state.ended = true;
        state.active = false;
        updateShiftHud();

        state.paidUtilities = {
            energy: false,
            water: false,
            parking: false
        };

        const stolenItems = stealOutdoorCounterItems();
        const snap = captureShowcaseSnapshot();
        const cfg = getShiftConfig(state.currentShift);
        const wm = getWeekMeta(state.currentShift);
        const nextWm = getWeekMeta(state.currentShift + 1);
        const earned = Math.max(0, getPlayerAhn() - state.shiftStartAhn);

        if (!document.body.classList.contains('shutters-closed')) {
            const btnShutters = document.getElementById('btn-shutters');
            if (btnShutters) btnShutters.click();
        }

        const pad = ensureNightTablet();
        if (pad) {
            const titleEl = pad.querySelector('#tablet-title');
            const sumEl = pad.querySelector('#tablet-summary');
            const nextBtn = pad.querySelector('#tablet-next-shift-btn');

            refreshTabletAhn(pad);
            titleEl.textContent = `${cfg.title} — Завершена (${reason})`;

            const showcaseReport = snap.itemCount > 0
                ? `${snap.itemCount} шт. на ${snap.totalValue} ₳ (сдвиг ранга +${Math.round(snap.wealthShift * 100)}%)`
                : 'пусто (клиенты не старше 7 ранга)';

            let weekLine = '';
            if (state.currentShift === 0) {
                weekLine = `• Завтра начинается Неделя 1 (День 1/7). Норма недели (${nextWm.quota} ₳) сдаётся в конце недели.`;
            } else if (nextWm.isQuotaCollectionDay) {
                weekLine = `• Неделя ${wm.weekNumber} завершена! Завтра в конце смены Мозес придёт за сдачей нормы (${nextWm.quota} ₳).`;
            } else {
                const daysLeft = 7 - wm.dayOfWeek;
                weekLine = `• Неделя ${wm.weekNumber} (День ${wm.dayOfWeek}/7) — до сдачи нормы (${computeWeeklyQuota(wm.weekIdx)} ₳) осталось смен: ${daysLeft}.`;
            }

            const stolenLine = stolenItems.length > 0
                ? `\n• ⚠ С уличного прилавка за ночь украли: ${stolenItems.join(', ')} (${stolenItems.length} шт.).`
                : '';

            sumEl.textContent = `• Изменение кассы за смену: ${earned >= 0 ? '+' + earned : earned} ₳   |   Обслужено клиентов: ${state.servedCount}/${state.totalPlannedVisitors}\n• Витрина на следующую смену: ${showcaseReport}\n${weekLine}${stolenLine}`;
            nextBtn.textContent = `▶ НАЧАТЬ СМЕНУ ${state.currentShift + 1}`;

            renderUtilityButtons(pad);
            renderNightDestinations(pad);
            renderNightShop(pad);
            setTabletTab(pad, 'actions');
            showNightTablet();
        }

        if (window.BoothModules) {
            window.BoothModules.playTone(stolenItems.length > 0 ? 'err' : 'ok');
        }
    }

    function startShift(shiftNum = 0) {
        const num = Math.max(0, Math.floor(Number(shiftNum) || 0));
        const cfg = getShiftConfig(num);

        bindLightCutGuard();
        bindMarkupPenaltyGuard();

        hideNightTablet();
        state.currentShift = num;
        state.active = true;
        state.ended = false;
        state.shiftStartAhn = getPlayerAhn();
        state.earnedInShift = 0;
        state.servedCount = 0;

        syncBoothLightState(state.energyCutActive);
        applyMarkupPenaltyToExistingProps(state.parkingPenaltyActive);

        computeShiftVisitorPlan(cfg);
        ensureWeekSchedule(num);
        computeShiftVisitorPlan(cfg);
        state.nextShiftExtraVisitors = 0;

        const tickerText = state.lastNightIncidents.length > 0
            ? `◆ ВНИМАНИЕ: ${state.lastNightIncidents.join(' ◆ ')}`
            : cfg.ticker;
        updateTickerText(tickerText);
        updateShiftHud();

        if (state.lastNightIncidents.length > 0 && window.BoothModules && typeof window.BoothModules.playTone === 'function') {
            window.BoothModules.playTone('err');
        }


        if (window.BoothModules && typeof window.BoothModules.setShift === 'function') {
            if (window.BoothModules.getCurrentShift() !== num) {
                window.BoothModules.setShift(num);
                return;
            }
        }
        if (window.VisitorsModule && typeof window.VisitorsModule.startShift === 'function') {
            window.VisitorsModule.startShift(num);
        }

    }

    function shouldSpawnMosesWeeklyQuota() {
        if (!state.active || state.ended || !state.mosesQuotaPendingToday || state.weeklyQuotaPaid) {
            return false;
        }
        const isLastVisitorSlot = state.totalPlannedVisitors > 0 && state.servedCount >= (state.totalPlannedVisitors - 1);
        return isLastVisitorSlot;
    }


    function shouldSpawnBulkBuyerNext() {
        if (!state.active || state.ended || !state.hasBulkBuyerToday || state.bulkBuyerSpawnedToday) {
            return false;
        }
        if (state.servedCount >= state.bulkBuyerVisitSlot) {
            state.bulkBuyerSpawnedToday = true;
            return true;
        }
        return false;
    }

    function registerVisitorServed() {
        if (!state.active || state.ended) return;
        state.servedCount++;
        updateShiftHud();
        if (state.totalPlannedVisitors > 0 && state.servedCount >= state.totalPlannedVisitors) {
            endShift('Все клиенты смены обслужены');
        }
    }

    function registerNightDestination(destDef) {
        if (!destDef || !destDef.id || typeof destDef.onSelect !== 'function') return false;
        const idx = NIGHT_DESTINATIONS.findIndex(d => d.id === destDef.id);
        if (idx !== -1) NIGHT_DESTINATIONS[idx] = destDef;
        else NIGHT_DESTINATIONS.push(destDef);
        return true;
    }

    function registerNightShopItem(itemDef) {
        if (!itemDef || !itemDef.id) return false;
        const idx = NIGHT_SHOP_CATALOG.findIndex(i => i.id === itemDef.id);
        if (idx !== -1) NIGHT_SHOP_CATALOG[idx] = itemDef;
        else {
            const lockedIdx = NIGHT_SHOP_CATALOG.findIndex(i => i.locked);
            if (lockedIdx !== -1) NIGHT_SHOP_CATALOG.splice(lockedIdx, 0, itemDef);
            else NIGHT_SHOP_CATALOG.push(itemDef);
        }
        if (state.tabletEl) renderNightShop(state.tabletEl);
        return true;
    }

    function registerAttractivenessRule(moduleDefId, bonusScore) {
        if (!moduleDefId || typeof bonusScore !== 'number') return false;
        MODULE_ATTRACTIVENESS_WEIGHTS[moduleDefId] = bonusScore;
        updateShiftHud();
        return true;
    }

    function init() {
        bindLightCutGuard();
        bindMarkupPenaltyGuard();
        computeShiftVisitorPlan(getShiftConfig(0));
        updateShiftHud();
    }


    if (document.readyState === 'loading') {
        window.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return {
        init,
        startShift,
        endShift,
        registerVisitorServed,
        registerNightDestination,
        registerNightShopItem,
        registerAttractivenessRule,
        shouldSpawnMosesWeeklyQuota,
        shouldSpawnBulkBuyerNext,
        payWeeklyQuota,
        failWeeklyQuota,
        getWeeklyQuotaInfo: () => ({
            ...getWeekMeta(state.currentShift),
            quota: state.weeklyQuota,
            paid: state.weeklyQuotaPaid,
            failedCount: state.weeklyQuotaFailedCount
        }),
        getUtilitiesStatus: () => ({
            paid: { ...state.paidUtilities },
            debts: { ...state.utilityDebts }
        }),
        rollWeightedRank,
        getLockedShowcaseTags: () => state.lockedShowcase.tags.slice(),
        getShowcaseSnapshot: () => ({ ...state.lockedShowcase, tags: state.lockedShowcase.tags.slice() }),
        getBoothAttractiveness: () => evaluateBoothAttractiveness(),
        getVisitorPlan: () => ({ total: state.totalPlannedVisitors, ...state.visitorBreakdown }),
        getRemainingVisitors: getRemainingVisitorsCount,
        getCurrentShift: () => state.currentShift,
        getShiftConfig,
        isShiftActive: () => state.active && !state.ended,
        cleanup() {}
    };
})();
