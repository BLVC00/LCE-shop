window.ShiftModule = (() => {
    const SHIFT_CONFIGS = [
        {
            shift: 0,
            title: 'Смена 0 — Инструктаж (Белый сектор 14)',
            baseVisitors: 3,
            storyCount: 1,
            specialCount: 0,
            ticker: '◆ БОРТОВОЙ ТЕРМИНАЛ N-CORP: Смена 0 открыта. Пройдите инструктаж у Мозес в белом секторе Района 14.'
        },
        {
            shift: 1,
            title: 'Смена 1 — Сектор 14-A (Гнездо N)',
            baseVisitors: 4,
            storyCount: 0,
            specialCount: 0,
            ticker: '◆ НЕДЕЛЯ 1 (ДЕНЬ 1/7): Еженедельная норма для Limbus Company — 200 ₳ (сдача в конце недели) ◆ Высокий спрос на Энкифалин.'
        },
        {
            shift: 2,
            title: 'Смена 2 — Бульвар Консервированного Опыта',
            baseVisitors: 5,
            storyCount: 0,
            specialCount: 0,
            ticker: '◆ НЕДЕЛЯ 1 (ДЕНЬ 2/7): В пограничных кварталах Района 14 много старьёвщиков и бедняков Переулков.'
        },
        {
            shift: 3,
            title: 'Смена 3 — Стерильная смена',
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
    // УНИВЕРСАЛЬНЫЙ ВЗВЕШЕННЫЙ РАНДОМ ВЫПАДЕНИЯ МОДУЛЕЙ В ЗАВИСИМОСТИ ОТ ЦЕНЫ
    // Чем дороже модуль, тем ниже его базовый вес (weight ~ 1 / price^power)
    // =========================================================================
    function getAvailableModulesWithPrices(opts = {}) {
        const excludeSet = new Set(Array.isArray(opts.excludeIds) ? opts.excludeIds : []);
        const includeSet = Array.isArray(opts.includeIds) && opts.includeIds.length > 0
            ? new Set(opts.includeIds)
            : null;
        const maxPrice = Number.isFinite(opts.maxPrice) ? opts.maxPrice : Infinity;
        const minPrice = Number.isFinite(opts.minPrice) ? opts.minPrice : 0;

        const map = new Map();

        if (window.CustomModules && Array.isArray(window.CustomModules.registry)) {
            window.CustomModules.registry.forEach(mod => {
                if (!mod || !mod.id) return;
                map.set(mod.id, {
                    id: mod.id,
                    title: mod.title || mod.id,
                    price: Math.max(10, Math.round(Number(mod.basePrice) || 100))
                });
            });
        }

        NIGHT_SHOP_CATALOG.forEach(item => {
            if (item && item.category === 'module' && item.moduleId && !item.locked) {
                const existing = map.get(item.moduleId);
                const shopPrice = Math.max(10, Math.round(Number(item.price) || (existing ? existing.price : 100)));
                map.set(item.moduleId, {
                    id: item.moduleId,
                    title: existing ? existing.title : (item.title || item.moduleId),
                    price: existing ? existing.price : shopPrice
                });
            }
        });

        return Array.from(map.values()).filter(m => {
            if (excludeSet.has(m.id)) return false;
            if (includeSet && !includeSet.has(m.id)) return false;
            if (m.price < minPrice || m.price > maxPrice) return false;
            return true;
        });
    }

    function rollRandomModuleByPrice(opts = {}) {
        const candidates = getAvailableModulesWithPrices(opts);
        if (!candidates.length) return null;

        const rarityPower = Number.isFinite(opts.rarityPower) ? opts.rarityPower : 1.35;
        const luckShift = Math.max(0, Math.min(1, Number(opts.luckShift) || 0));
        const effectivePower = Math.max(0.35, rarityPower * (1 - luckShift * 0.45));

        const weighted = candidates.map(m => ({
            ...m,
            weight: 10000 / Math.pow(Math.max(20, m.price), effectivePower)
        }));

        const totalWeight = weighted.reduce((acc, item) => acc + item.weight, 0);
        let roll = Math.random() * totalWeight;
        for (let i = 0; i < weighted.length; i++) {
            roll -= weighted[i].weight;
            if (roll <= 0) return weighted[i];
        }
        return weighted[weighted.length - 1];
    }

    // =========================================================================
    // КОММУНАЛЬНЫЕ УСЛУГИ И ОБСЛУЖИВАНИЕ ФУРГОНА
    // =========================================================================
    const UTILITY_SERVICES = [
        {
            id: 'energy',
            icon: '⚡',
            title: 'Свет',
            baseCost: 5,
            accent: '#c29258',
            desc: 'Освещение и питание модулей.\nБез оплаты в следующей смене отключится свет.'
        },
        {
            id: 'water',
            icon: '💧',
            title: 'Вода',
            baseCost: 5,
            accent: '#5f96bd',
            desc: 'Подача воды в кран.\nБез оплаты кран перестанет работать.'
        },
        {
            id: 'parking',
            icon: '🅿️',
            title: 'Стоянка',
            baseCost: 5,
            accent: '#c29258',
            desc: 'Охрана фургона ночью.\nБез оплаты украдут 1–2 вещи внутри и снизят наценку на 10%.'
        },
        {
            id: 'trash',
            icon: '🗑️',
            title: 'Вывоз мусора',
            baseCost: 6,
            accent: '#bd6262',
            desc: 'Очищает люк-утилизатор.\nБез вывоза запах снижает привлекательность на -8% каждый день.'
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
            desc: 'Склад 13×6 клеток',
            price: 220,
            accent: '#b58d5e'
        },
        {
            id: 'shop_showcase',
            category: 'module',
            moduleId: 'wall-showcase-niche',
            icon: '🪟',
            title: 'Стеклянная витрина',
            desc: 'Привлекает богатых клиентов',
            price: 340,
            accent: '#5f96bd'
        },
        {
            id: 'shop_faucet',
            category: 'module',
            moduleId: 'mod-faucet-1',
            icon: '🚰',
            title: 'Водяной кран',
            desc: 'Наполнение капсул водой',
            price: 260,
            accent: '#5f96bd'
        },
        {
            id: 'shop_drain',
            category: 'module',
            moduleId: 'mod-drain-1',
            icon: '🕳️',
            title: 'Сливная решётка',
            desc: 'Быстрый слив жидкости',
            price: 90,
            accent: '#828b91'
        },
        {
            id: 'shop_trash',
            category: 'module',
            moduleId: 'wall-trash-hatch',
            icon: '🗑️',
            title: 'Люк-утилизатор',
            desc: 'Сброс лишнего хлама',
            price: 105,
            accent: '#bd6262'
        },
        {
            id: 'shop_tv',
            category: 'module',
            moduleId: 'unified-monitor-unit',
            icon: '📺',
            title: 'Бортовой TV / Радио',
            desc: '+8% привлекательности поста',
            price: 390,
            accent: '#63ab6b'
        },
        {
            id: 'shop_recycler',
            category: 'module',
            moduleId: 'mod-recycler-1',
            icon: '♻️',
            title: 'Переработчик',
            desc: 'Переработка вещей в сырьё',
            price: 460,
            accent: '#63ab6b'
        },
        {
            id: 'shop_crafter',
            category: 'module',
            moduleId: 'mod-crafter-1',
            icon: '⚒️',
            title: 'Верстак',
            desc: 'Сборка деталей, брони и оружия',
            price: 550,
            accent: '#d49b42'
        }
    ];

    const NIGHT_DESTINATIONS = [
        {
            id: 'backstreets_scavenge',
            icon: '🔦',
            title: 'Переулки',
            desc: '2–3 случайных предмета на прилавок',
            tag: 'БЕСПЛАТНО',
            accent: '#b58d5e',
            onSelect() {
                const pool = ['wiring_low', 'wiring_mid', 'scrap_metal_low', 'scrap_metal_mid', 'plastic_waste_low', 'cheap_fabric', 'small_capsule_empty', 'cheap_stimulator'];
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
                return `Найдено в Переулках: ${found.join(', ')}`;
            }
        },
        {
            id: 'workshop_supply',
            icon: '⚙️',
            title: 'Ночная мастерская',
            desc: 'Случайный модуль (шанс зависит от цены) или редкий ресурс',
            tag: '90 ₳',
            accent: '#5f96bd',
            cost: 90,
            onSelect(ctx) {
                if (ctx.ahn < 90) return null;
                if (window.BoothModules && typeof window.BoothModules.addAhn === 'function') {
                    window.BoothModules.addAhn(-90);
                }
                const roll = Math.random();
                if (roll < 0.5 && window.CustomModules && typeof window.CustomModules.spawnModuleCrate === 'function') {
                    const luck = Math.min(0.6, (ctx.shift || 0) * 0.04);
                    const picked = rollRandomModuleByPrice({ luckShift: luck });
                    if (picked) {
                        const near = document.getElementById('counter-near-surface');
                        window.CustomModules.spawnModuleCrate(picked.id, near, 0);
                        return `Куплен ящик: ${picked.title} (${picked.price} ₳)`;
                    }
                }
                const items = ['enkephalin_capsule_medium', 'standard_stimulator', 'wiring_high', 'scrap_metal_high', 'natural_fabric'];
                const k = items[Math.floor(Math.random() * items.length)];
                if (window.BoothModules && typeof window.BoothModules.spawnProp === 'function') {
                    window.BoothModules.spawnProp('counter-near', k, 0, 0);
                }
                const def = window.LootModule && window.LootModule.items ? window.LootModule.items[k] : null;
                return `Куплен ресурс: ${def ? def.title : k}`;
            }
        },
        {
            id: 'office_contacts',
            icon: '📡',
            title: 'Реклама в Офисах',
            desc: '+1 клиент и +15% к шансу старших рангов',
            tag: '60 ₳',
            accent: '#63ab6b',
            cost: 60,
            onSelect(ctx) {
                if (ctx.ahn < 60) return null;
                if (window.BoothModules && typeof window.BoothModules.addAhn === 'function') {
                    window.BoothModules.addAhn(-60);
                }
                state.nextShiftPromoBonus = 0.15;
                state.nextShiftExtraVisitors = 1;
                return 'Реклама в Офисах оплачена (-60 ₳)';
            }
        },
        {
            id: 'van_rest',
            icon: '🛌',
            title: 'Отдых в фургоне',
            desc: 'Пропустить ночь без трат',
            tag: 'БЕЗ ТРАТ',
            accent: '#828b91',
            onSelect() {
                return 'Ночь прошла без происшествий';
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
        sideLogEl: null,
        sideLogVisible: false,
        tabletPeekMode: false,
        tabletExpanded: false,
        activeTabletTab: 'actions',
        nightActionDone: false,
        paidUtilities: {
            energy: false,
            water: false,
            parking: false,
            trash: false
        },
        utilityDebts: {
            energy: 0,
            water: 0,
            parking: 0,
            trash: 0
        },
        trashNeglectDays: 0,
        energyCutActive: false,
        waterCutActive: false,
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
            title: `Смена ${num} — День ${wm.dayOfWeek}/7`,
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

    function getTrashHatchPopups() {
        return Array.from(document.querySelectorAll('.draggable-popup')).filter(pop => {
            if (pop.dataset.isTrashPopup === '1') return true;
            const bar = pop.querySelector('.popup-bar');
            const titleText = bar ? bar.textContent.toLowerCase() : '';
            if (titleText.includes('утилизатор') || titleText.includes('мусор') || titleText.includes('люк')) return true;
            const inner = pop.querySelector('[data-zone]');
            const zName = inner ? (inner.dataset.zone || '').toLowerCase() : '';
            return zName.includes('trash') || zName.includes('hatch') || zName.includes('util');
        });
    }

    function getTrashHatchItems() {
        const set = new Set();

        document.querySelectorAll('.booth-module').forEach(mod => {
            const defId = (mod.dataset.moduleDefId || '').toLowerCase();
            const modId = (mod.id || '').toLowerCase();
            if (defId === 'wall-trash-hatch' || defId.includes('trash') || modId.includes('trash')) {
                mod.querySelectorAll('.stage-prop').forEach(p => {
                    if (p.dataset.visitorStock !== '1') set.add(p);
                });
                if (typeof mod._getContainedProps === 'function') {
                    mod._getContainedProps().forEach(p => {
                        if (p && p.dataset && p.dataset.visitorStock !== '1') set.add(p);
                    });
                }
            }
        });

        getTrashHatchPopups().forEach(pop => {
            pop.querySelectorAll('.stage-prop').forEach(p => {
                if (p.dataset.visitorStock !== '1') set.add(p);
            });
        });

        document.querySelectorAll('[data-zone*="trash"], [data-zone*="hatch"]').forEach(zone => {
            zone.querySelectorAll('.stage-prop').forEach(p => {
                if (p.dataset.visitorStock !== '1') set.add(p);
            });
        });

        return Array.from(set);
    }

    function clearTrashHatchItems() {
        const items = getTrashHatchItems();
        const count = items.length;
        items.forEach(el => {
            if (el.dataset.packedModule && window.BoothModules && typeof window.BoothModules.deletePackedModule === 'function') {
                window.BoothModules.deletePackedModule(el.dataset.packedModule);
            }
            if (el.parentElement) el.parentElement.removeChild(el);
        });

        document.querySelectorAll('.booth-module').forEach(mod => {
            const defId = (mod.dataset.moduleDefId || '').toLowerCase();
            if (defId === 'wall-trash-hatch' || defId.includes('trash')) {
                if (typeof mod._onTrashCleared === 'function') mod._onTrashCleared();
                const cvs = mod.querySelector('canvas');
                if (cvs) cvs.dispatchEvent(new Event('change'));
            }
        });

        getTrashHatchPopups().forEach(pop => {
            const statusEl = pop.querySelector('[data-trash-status], .trash-status');
            if (statusEl) statusEl.textContent = 'ЛЮК ПУСТ (0)';
        });

        return count;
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

    function bindWaterCutGuard() {
        if (window.__shiftWaterCutGuardBound) return;
        window.__shiftWaterCutGuardBound = true;
        document.addEventListener('click', e => {
            if (!state.waterCutActive) return;
            const faucetMod = e.target.closest('.booth-module[data-module-def-id="mod-faucet-1"]');
            if (!faucetMod) return;
            e.stopImmediatePropagation();
            e.preventDefault();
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
        const trashItems = new Set(getTrashHatchItems());
        const candidates = Array.from(stage.querySelectorAll('.stage-prop')).filter(el => {
            if (el.dataset.questItem === '1' || el.dataset.visitorStock === '1' || trashItems.has(el)) return false;
            const zone = el.closest('.drop-zone');
            if (!zone || zone.dataset.zone === 'counter-far' || (zone.dataset.zone || '').includes('trash')) return false;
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

        if (state.trashNeglectDays > 0) {
            const trashCount = getTrashHatchItems().length;
            score -= state.trashNeglectDays * 8 + trashCount * 2;
        }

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
            const trashNote = state.trashNeglectDays > 0 ? ` (мусор -${state.trashNeglectDays * 8}%)` : '';

            if (state.currentShift > 0) {
                const quotaStatus = wm.isQuotaCollectionDay
                    ? (state.weeklyQuotaPaid ? `сдана (${state.weeklyQuota} ₳)` : `Мозес придёт последней (${state.weeklyQuota} ₳)`)
                    : `копится к концу недели (${computeWeeklyQuota(wm.weekIdx)} ₳)`;
                shiftBadge.dataset.tipSub = `Неделя ${wm.weekNumber} (День ${wm.dayOfWeek}/7) • Норма: ${quotaStatus}\nОсталось клиентов: ${remaining} из ${state.totalPlannedVisitors} (база ${b.base} + квест ${b.story} + особ. ${b.special} + привл. ${b.attractBonus})\nПривлекательность: ${state.boothAttractiveness}%${trashNote}${buyerNote}\n${showcaseInfo}`;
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

    function applyDeskTooltip(el, tipTitle, tipSub) {
        if (!el) return;
        if (tipTitle) el.dataset.tip = tipTitle;
        else delete el.dataset.tip;
        if (tipSub) el.dataset.tipSub = tipSub;
        else delete el.dataset.tipSub;
    }

    // =========================================================================
    // КАСТОМНЫЕ СТИЛИ СКРОЛЛБАРА И АНИМАЦИЙ НОЧНОГО ТЕРМИНАЛА
    // =========================================================================
    function ensureNightTerminalStyles() {
        if (document.getElementById('night-terminal-custom-styles')) return;
        const st = document.createElement('style');
        st.id = 'night-terminal-custom-styles';
        st.textContent = `
            @keyframes nightHandlePulse {
                0%, 100% { opacity: 0.4; }
                50% { opacity: 0.9; }
            }
            .nt-scroll {
                scrollbar-width: thin;
                scrollbar-color: #7c6244 #1c1916;
            }
            .nt-scroll::-webkit-scrollbar {
                width: 7px;
                height: 7px;
            }
            .nt-scroll::-webkit-scrollbar-track {
                background: #1a1714;
                border-radius: 4px;
                border: 1px solid #2e2924;
            }
            .nt-scroll::-webkit-scrollbar-thumb {
                background: linear-gradient(180deg, #8c6e4b 0%, #634d33 100%);
                border-radius: 4px;
                border: 1px solid #241e18;
            }
            .nt-scroll::-webkit-scrollbar-thumb:hover {
                background: linear-gradient(180deg, #a8855c 0%, #7a5f3f 100%);
            }
        `;
        document.head.appendChild(st);
    }

    // =========================================================================
    // ОТДЕЛЬНЫЙ БОКОВОЙ ЭКРАН ЖУРНАЛА (НЕ МЕНЯЕТ ГЕОМЕТРИЮ ЦЕНТРАЛЬНОГО МЕНЮ)
    // =========================================================================
    function syncSideJournalVisibility() {
        if (!state.sideLogEl) return;
        const visible = state.tabletPeekMode && state.tabletExpanded && state.sideLogVisible;
        state.sideLogEl.style.opacity = visible ? '1' : '0';
        state.sideLogEl.style.transform = visible ? 'translateY(0px)' : 'translateY(-42px)';
        state.sideLogEl.style.pointerEvents = visible ? 'auto' : 'none';
    }

    function clearSideJournal() {
        if (!state.sideLogEl) return;
        const list = state.sideLogEl.querySelector('#nt-side-log-list');
        if (list) list.innerHTML = '';
        state.sideLogVisible = false;
        syncSideJournalVisibility();
    }

    function pushSideJournalEntry(text, type = 'info') {
        if (!state.sideLogEl) return;
        const list = state.sideLogEl.querySelector('#nt-side-log-list');
        if (!list) return;

        const palette = {
            danger: { bg: '#301d1d', border: '#8f4747', icon: '⚠', color: '#e3b3b3' },
            buy: { bg: '#222b23', border: '#55825a', icon: '🛒', color: '#c4dec7' },
            pay: { bg: '#2b261e', border: '#8c6e4b', icon: '◈', color: '#dfd2be' },
            info: { bg: '#232629', border: '#576878', icon: '◆', color: '#c7d3de' }
        };
        const p = palette[type] || palette.info;

        const row = document.createElement('div');
        row.style.cssText = `
            padding: 9px 11px;
            background: ${p.bg};
            border: 1px solid ${p.border};
            border-left: 3.5px solid ${p.border};
            border-radius: 5px;
            font: 400 14px/1.38 'Chakra Petch',sans-serif;
            color: ${p.color};
            word-break: break-word;
        `;
        row.textContent = `${p.icon} ${text}`;
        list.prepend(row);

        state.sideLogVisible = true;
        syncSideJournalVisibility();
    }

    function showTabletFeedback(pad, text, isError = false, kind = null) {
        const entryType = isError ? 'danger' : (kind || 'info');
        pushSideJournalEntry(text, entryType);
    }

    function refreshTabletAhn(pad) {
        const ahnDisp = pad.querySelector('#tablet-ahn-display');
        if (ahnDisp) ahnDisp.textContent = `${getPlayerAhn()}`;
    }

    function setTabletTab(pad, tabKey) {
        state.activeTabletTab = tabKey;
        const isAct = tabKey === 'actions';
        const tabActionsBtn = pad.querySelector('#tablet-tab-actions');
        const tabShopBtn = pad.querySelector('#tablet-tab-shop');
        const destGrid = pad.querySelector('#tablet-destinations');
        const shopGrid = pad.querySelector('#tablet-shop-grid');
        const hintEl = pad.querySelector('#tablet-center-hint');

        if (hintEl) {
            hintEl.textContent = isAct
                ? 'Выберите одно ночное действие перед началом следующей смены'
                : 'Купленные модули доставляются в ящиках на прилавок';
        }

        if (tabActionsBtn && tabShopBtn) {
            tabActionsBtn.style.background = isAct ? 'linear-gradient(180deg, #47392a 0%, #33291f 100%)' : '#211e1b';
            tabActionsBtn.style.borderColor = isAct ? '#9e7d54' : '#3d3730';
            tabActionsBtn.style.color = isAct ? '#f0e6d5' : '#968d80';

            tabShopBtn.style.background = !isAct ? 'linear-gradient(180deg, #47392a 0%, #33291f 100%)' : '#211e1b';
            tabShopBtn.style.borderColor = !isAct ? '#9e7d54' : '#3d3730';
            tabShopBtn.style.color = !isAct ? '#f0e6d5' : '#968d80';
        }

        if (destGrid) destGrid.style.display = isAct ? 'grid' : 'none';
        if (shopGrid) shopGrid.style.display = !isAct ? 'grid' : 'none';
    }

    function renderUtilityButtons(pad) {
        const bar = pad.querySelector('#tablet-utilities-bar');
        if (!bar) return;
        bar.innerHTML = '';

        const trashCount = getTrashHatchItems().length;

        UTILITY_SERVICES.forEach(util => {
            const isPaid = !!state.paidUtilities[util.id];
            const amount = getUtilityBillAmount(util);
            const isFreeShift = state.currentShift <= 0 && amount === 0;
            const settled = isPaid || isFreeShift;

            const btn = document.createElement('button');
            btn.style.cssText = `
                width: 100%;
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 10px 13px;
                background: ${settled ? '#221f1c' : '#2e261d'};
                border: 1px solid ${settled ? '#3b352e' : '#7c603e'};
                border-radius: 5px;
                cursor: ${settled ? 'default' : 'pointer'};
                transition: background 0.15s, border-color 0.15s;
            `;

            const statusText = isFreeShift ? 'БЕСПЛ.' : (isPaid ? 'ОПЛАЧЕНО' : `${amount} ₳`);
            const statusColor = settled ? '#8fb893' : '#deb882';
            const labelExtra = (util.id === 'trash' && trashCount > 0) ? ` (${trashCount} шт.)` : '';

            applyDeskTooltip(btn, `${util.title} — ${statusText}`, util.desc);

            btn.innerHTML = `
                <span style="display:flex;align-items:center;gap:9px;font:500 15.5px 'Chakra Petch',sans-serif;color:#e3dcd0;">
                    <span style="font-size:17px;">${util.icon}</span>${util.title}${labelExtra}
                </span>
                <span style="font:600 14.5px 'Share Tech Mono',monospace;color:${statusColor};">${statusText}</span>
            `;

            if (!settled) {
                btn.addEventListener('mouseenter', () => { btn.style.background = '#3b3126'; btn.style.borderColor = '#a88354'; });
                btn.addEventListener('mouseleave', () => { btn.style.background = '#2e261d'; btn.style.borderColor = '#7c603e'; });
                btn.addEventListener('click', () => {
                    if (state.paidUtilities[util.id]) return;
                    const currentAhn = getPlayerAhn();
                    if (currentAhn < amount) {
                        if (window.BoothModules) window.BoothModules.playTone('err');
                        showTabletFeedback(pad, `Не хватает Ан на «${util.title}» (нужно ${amount} ₳)`, true);
                        return;
                    }
                    if (window.BoothModules && typeof window.BoothModules.addAhn === 'function') {
                        window.BoothModules.addAhn(-amount);
                        window.BoothModules.playTone('ok');
                    }
                    state.paidUtilities[util.id] = true;
                    state.utilityDebts[util.id] = 0;

                    let extraMsg = `Оплачен счёт: ${util.title} (-${amount} ₳)`;
                    if (util.id === 'trash') {
                        const cleared = clearTrashHatchItems();
                        state.trashNeglectDays = 0;
                        extraMsg = cleared > 0
                            ? `Мусор вывезен: очищено ${cleared} шт. (-${amount} ₳)`
                            : `Вывоз мусора оплачен (-${amount} ₳)`;
                    }

                    refreshTabletAhn(pad);
                    renderUtilityButtons(pad);
                    showTabletFeedback(pad, extraMsg, false, 'pay');
                });
            }
            bar.appendChild(btn);
        });
    }

    function buildSlateConsoleCard(opts) {
        const btn = document.createElement('button');
        const isLocked = !!opts.locked;
        const accent = opts.accent || '#8c7252';
        btn.style.cssText = `
            position: relative;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            gap: 10px;
            padding: 15px 17px;
            background: linear-gradient(180deg, #2b2723 0%, #23201c 100%);
            border: 1px solid ${isLocked ? '#36312b' : '#4a4238'};
            border-left: 4px solid ${isLocked ? '#464038' : accent};
            border-radius: 6px;
            text-align: left;
            cursor: ${isLocked ? 'not-allowed' : 'pointer'};
            opacity: ${isLocked ? '0.52' : '1'};
            transition: border-color 0.15s, background 0.15s;
        `;

        applyDeskTooltip(btn, `${opts.title} (${opts.priceText})`, opts.desc);

        btn.innerHTML = `
            <div class="lc-ribbon" style="display:none;position:absolute;top:12px;right:-26px;width:96px;text-align:center;transform:rotate(45deg);background:#9e7d54;color:#1a1714;font:700 10.5px 'Chakra Petch',sans-serif;padding:2px 0;letter-spacing:0.6px;">ВЫБРАНО</div>
            <div style="display:flex;align-items:center;gap:12px;width:100%;">
                <div style="width:44px;height:44px;border-radius:50%;background:#1c1916;border:1.5px solid ${isLocked ? '#464038' : accent};display:flex;align-items:center;justify-content:center;font-size:21px;flex-shrink:0;">${opts.icon || '◆'}</div>
                <div style="min-width:0;flex:1;">
                    <div style="font:500 17.5px 'Chakra Petch',sans-serif;color:#ebe4d8;line-height:1.25;">${opts.title}</div>
                    <div style="display:inline-block;margin-top:4px;padding:2px 9px;background:#1c1916;border:1px solid #423b32;border-radius:4px;font:500 14.5px 'Share Tech Mono',monospace;color:#deb882;">${opts.priceText}</div>
                </div>
            </div>
            <div style="padding-top:8px;border-top:1px solid #38322b;font:400 15px/1.4 'Chakra Petch',sans-serif;color:#bfb8ad;">${opts.desc}</div>
        `;
        return btn;
    }

    function renderNightShop(pad) {
        const grid = pad.querySelector('#tablet-shop-grid');
        if (!grid) return;
        grid.innerHTML = '';

        NIGHT_SHOP_CATALOG.forEach(item => {
            const isLocked = !!item.locked;
            const btn = buildSlateConsoleCard({
                icon: item.icon || '📦',
                title: item.title,
                priceText: isLocked ? 'ЗАКРЫТО' : `${item.price} ₳`,
                desc: item.desc,
                accent: item.accent,
                locked: isLocked
            });

            if (!isLocked) {
                btn.addEventListener('mouseenter', () => {
                    btn.style.borderColor = '#8c7252';
                    btn.style.background = 'linear-gradient(180deg, #342f2a 0%, #2a2621 100%)';
                });
                btn.addEventListener('mouseleave', () => {
                    btn.style.borderColor = '#4a4238';
                    btn.style.borderLeftColor = item.accent || '#8c7252';
                    btn.style.background = 'linear-gradient(180deg, #2b2723 0%, #23201c 100%)';
                });
                btn.addEventListener('click', () => {
                    const currentAhn = getPlayerAhn();
                    if (currentAhn < item.price) {
                        if (window.BoothModules) window.BoothModules.playTone('err');
                        showTabletFeedback(pad, `Не хватает Ан на «${item.title}» (нужно ${item.price} ₳)`, true);
                        return;
                    }
                    if (item.category === 'module' && item.moduleId) {
                        const near = document.getElementById('counter-near-surface');
                        if (!window.CustomModules || typeof window.CustomModules.spawnModuleCrate !== 'function') {
                            showTabletFeedback(pad, 'Модуль снабжения недоступен', true);
                            return;
                        }
                        const spawned = window.CustomModules.spawnModuleCrate(item.moduleId, near, 0);
                        if (!spawned) {
                            if (window.BoothModules) window.BoothModules.playTone('err');
                            showTabletFeedback(pad, 'Освободите место на прилавке (4×3 клетки)', true);
                            return;
                        }
                        if (window.BoothModules && typeof window.BoothModules.addAhn === 'function') {
                            window.BoothModules.addAhn(-item.price);
                        }
                        refreshTabletAhn(pad);
                        showTabletFeedback(pad, `Покупка: ${item.title} (-${item.price} ₳) — ящик на прилавке`, false, 'buy');
                        return;
                    }
                    if (typeof item.onPurchase === 'function') {
                        const ok = item.onPurchase({ ahn: currentAhn, shift: state.currentShift });
                        if (ok === false) {
                            if (window.BoothModules) window.BoothModules.playTone('err');
                            showTabletFeedback(pad, `Не удалось купить: ${item.title}`, true);
                            return;
                        }
                        if (window.BoothModules && typeof window.BoothModules.addAhn === 'function') {
                            window.BoothModules.addAhn(-item.price);
                            window.BoothModules.playTone('ok');
                        }
                        refreshTabletAhn(pad);
                        showTabletFeedback(pad, `Покупка: ${item.title} (-${item.price} ₳)`, false, 'buy');
                    }
                });
            }
            grid.appendChild(btn);
        });
    }

    function applyTabletPosition() {
        const pad = state.tabletEl;
        if (!pad) return;
        const handle = pad.querySelector('#tablet-top-handle');
        const handleGlow = pad.querySelector('#tablet-handle-glow');
        const handleLabel = pad.querySelector('#tablet-handle-label');

        if (!state.tabletPeekMode) {
            pad.style.transform = 'translate(-50%, calc(-100% - 95px))';
            pad.style.opacity = '0';
            pad.style.pointerEvents = 'none';
            if (handle) handle.style.boxShadow = 'none';
            syncSideJournalVisibility();
            return;
        }

        pad.style.opacity = '1';
        pad.style.pointerEvents = 'auto';
        if (state.tabletExpanded) {
            pad.style.transform = 'translate(-50%, 54px)';
            if (handle) {
                handle.style.borderColor = '#8a7252';
                handle.style.background = 'linear-gradient(180deg, #332c24 0%, #24211d 100%)';
            }
            if (handleGlow) handleGlow.style.opacity = '0.45';
            if (handleLabel) handleLabel.textContent = '▲ СВЕРНУТЬ ТЕРМИНАЛ ВВЕРХ';
        } else {
            pad.style.transform = 'translate(-50%, calc(-100% + 34px))';
            if (handle) {
                handle.style.borderColor = '#b88b52';
                handle.style.background = 'linear-gradient(180deg, #3b3226 0%, #26221d 100%)';
            }
            if (handleGlow) handleGlow.style.opacity = '1';
            if (handleLabel) handleLabel.textContent = '▼ ПОДВЕДИТЕ КУРСОР ИЛИ НАЖМИТЕ — НОЧНОЙ ТЕРМИНАЛ';
        }
        syncSideJournalVisibility();
    }

    function expandNightTablet() {
        if (!state.tabletPeekMode || state.tabletExpanded) return;
        state.tabletExpanded = true;
        applyTabletPosition();
    }

    function collapseNightTabletToTop() {
        if (!state.tabletPeekMode || !state.tabletExpanded) return;
        state.tabletExpanded = false;
        applyTabletPosition();
    }

    function ensureNightTablet() {
        if (state.tabletEl) return state.tabletEl;
        const stage = document.getElementById('booth-stage');
        if (!stage) return null;

        ensureNightTerminalStyles();

        // Фиксированная ширина центрального терминала (980px): не меняет форму при появлении бокового экрана
        const pad = document.createElement('div');
        pad.id = 'night-shift-tablet';
        pad.style.cssText = `
            position: absolute;
            left: 50%;
            top: 0;
            width: 980px;
            max-width: 92vw;
            height: 750px;
            max-height: 88vh;
            transform: translate(-50%, calc(-100% - 95px));
            opacity: 0;
            pointer-events: none;
            transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease;
            display: flex;
            flex-direction: column;
            box-sizing: border-box;
            z-index: 270;
        `;

        const railPattern = 'repeating-linear-gradient(0deg, #5c5144 0px, #5c5144 6px, #26221d 6px, #26221d 10px)';
        const railHtml = (leftCss) => `
            <div style="position:absolute;top:-92px;${leftCss};width:20px;height:92px;background:${railPattern};border-left:2px solid #1a1714;border-right:2px solid #1a1714;box-shadow:0 4px 10px rgba(0,0,0,0.65);pointer-events:none;">
                <div style="position:absolute;bottom:-6px;left:-4px;width:24px;height:10px;background:#473e34;border:1.5px solid #1a1714;border-radius:2px;"></div>
            </div>
        `;

        pad.innerHTML = `
            <!-- ОСНОВНОЙ ТЕРМИНАЛ ПОСТА НА ДВУХ ДЕРЖАТЕЛЯХ (НЕ МЕНЯЕТ РАЗМЕРЫ) -->
            <div style="position:relative;width:100%;flex:1;min-height:0;background:linear-gradient(180deg, #2d2823 0%, #211d19 100%);border:2px solid #695946;border-radius:0 0 10px 10px;box-shadow:inset 0 0 0 1px #3d342a, 0 24px 60px rgba(0,0,0,0.88);padding:14px 16px;display:flex;flex-direction:column;gap:12px;box-sizing:border-box;">
                ${railHtml('left:12%')}
                ${railHtml('right:12%')}

                <div style="flex:1;min-height:0;background:#1c1916;border:1.5px solid #453c32;border-radius:6px;padding:16px 18px;display:grid;grid-template-columns:285px 1fr;gap:16px;overflow:hidden;">
                    <div style="display:flex;flex-direction:column;gap:12px;min-height:0;border-right:1px solid #383129;padding-right:14px;">
                        <div style="background:#24201c;border:1px solid #423930;border-radius:6px;overflow:hidden;">
                            <div style="padding:7px 11px;background:#2e2822;border-bottom:1px solid #423930;font:500 14.5px 'Chakra Petch',sans-serif;color:#dfd6c7;">Сводка смены</div>
                            <div id="tablet-summary" style="padding:10px;display:flex;flex-direction:column;gap:6px;"></div>
                        </div>
                        <div style="flex:1;background:#24201c;border:1px solid #423930;border-radius:6px;display:flex;flex-direction:column;overflow:hidden;">
                            <div style="padding:7px 11px;background:#2e2822;border-bottom:1px solid #423930;font:500 14.5px 'Chakra Petch',sans-serif;color:#dfd6c7;">Обслуживание и счета</div>
                            <div id="tablet-utilities-bar" class="nt-scroll" style="padding:10px;display:flex;flex-direction:column;gap:7px;overflow-y:auto;"></div>
                        </div>
                    </div>

                    <div style="display:flex;flex-direction:column;gap:11px;min-height:0;overflow:hidden;">
                        <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:9px;border-bottom:1px solid #383129;">
                            <div id="tablet-title" style="font:500 19px 'Chakra Petch',sans-serif;color:#ebe4d8;letter-spacing:0.4px;">СМЕНА 0</div>
                            <div style="font:500 12.5px 'Share Tech Mono',monospace;color:#9e9280;letter-spacing:0.8px;">ТЕРМИНАЛ ПОСТА</div>
                        </div>
                        <div id="tablet-center-hint" style="font:400 14.5px 'Chakra Petch',sans-serif;color:#a89e8e;">Выберите одно ночное действие перед началом следующей смены</div>
                        <div id="tablet-destinations" class="nt-scroll" style="display:grid;grid-template-columns:1fr 1fr;gap:11px;overflow-y:auto;padding-right:6px;"></div>
                        <div id="tablet-shop-grid" class="nt-scroll" style="display:none;grid-template-columns:1fr 1fr;gap:11px;overflow-y:auto;padding-right:6px;flex:1;"></div>
                    </div>
                </div>

                <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 13px;background:#24201c;border:1px solid #453c32;border-radius:6px;">
                    <div style="display:flex;align-items:center;gap:9px;padding:6px 14px;background:#1a1714;border:1px solid #54483a;border-radius:5px;">
                        <span style="font:500 13.5px 'Chakra Petch',sans-serif;color:#b5a894;">КАССА</span>
                        <span id="tablet-ahn-display" style="font:600 21px 'Share Tech Mono',monospace;color:#ebe4d8;">200</span>
                        <span style="font:500 15px 'Share Tech Mono',monospace;color:#b5a894;">₳</span>
                    </div>

                    <div style="display:flex;align-items:center;gap:9px;">
                        <button id="tablet-tab-actions" style="padding:9px 20px;border:1.5px solid #453c32;border-radius:5px;font:500 15.5px 'Chakra Petch',sans-serif;cursor:pointer;">🌙 Ночные дела</button>
                        <button id="tablet-tab-shop" style="padding:9px 20px;border:1.5px solid #453c32;border-radius:5px;font:500 15.5px 'Chakra Petch',sans-serif;cursor:pointer;">🛒 Магазин</button>
                    </div>

                    <button id="tablet-next-shift-btn" style="padding:9px 22px;background:linear-gradient(180deg, #3a573d 0%, #293f2c 100%);border:1.5px solid #5e8762;border-radius:5px;color:#e6f0e7;font:500 16px 'Chakra Petch',sans-serif;cursor:pointer;">▶ Начать смену</button>
                </div>
            </div>

            <!-- ДОПОЛНИТЕЛЬНЫЙ БОКОВОЙ ЭКРАН СОБЫТИЙ НА СОБСТВЕННЫХ ДЕРЖАТЕЛЯХ (НЕ СДВИГАЕТ ОСНОВНОЙ) -->
            <div id="nt-side-journal" style="position:absolute;top:0;left:calc(100% + 14px);width:295px;max-height:540px;background:linear-gradient(180deg, #2b2621 0%, #1e1b17 100%);border:2px solid #695946;border-radius:0 0 8px 8px;box-shadow:inset 0 0 0 1px #3d342a, 0 18px 42px rgba(0,0,0,0.85);display:flex;flex-direction:column;box-sizing:border-box;opacity:0;transform:translateY(-42px);pointer-events:none;transition:opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1), transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);">
                ${railHtml('left:20%')}
                ${railHtml('right:20%')}
                <div style="padding:9px 12px;background:#332b23;border-bottom:1px solid #524536;display:flex;align-items:center;justify-content:space-between;">
                    <span style="font:600 14px 'Chakra Petch',sans-serif;color:#e3d8c6;letter-spacing:0.6px;">ЖУРНАЛ ОПЕРАЦИЙ</span>
                    <button id="nt-side-log-clear" title="Закрыть журнал" style="background:none;border:none;color:#a89b88;font:600 14px 'Chakra Petch',sans-serif;cursor:pointer;">✕</button>
                </div>
                <div id="nt-side-log-list" class="nt-scroll" style="padding:10px;display:flex;flex-direction:column;gap:8px;overflow-y:auto;max-height:480px;"></div>
            </div>

            <!-- НИЖНЯЯ РУЧКА-КРОМКА ДЛЯ ВЫДВИЖЕНИЯ СВЕРХУ -->
            <div id="tablet-top-handle" style="width:100%;height:32px;background:linear-gradient(180deg, #3b3226 0%, #26221d 100%);border:1.5px solid #b88b52;border-top:none;border-radius:0 0 8px 8px;display:flex;align-items:center;justify-content:center;gap:12px;cursor:pointer;position:relative;overflow:hidden;box-sizing:border-box;">
                <div id="tablet-handle-glow" style="position:absolute;inset:0;background:radial-gradient(ellipse at center, rgba(214, 168, 102, 0.32) 0%, transparent 72%);animation:nightHandlePulse 2.4s ease-in-out infinite;pointer-events:none;"></div>
                <span id="tablet-handle-label" style="position:relative;font:500 13.5px 'Chakra Petch',sans-serif;color:#e6d5bc;letter-spacing:1.1px;">▼ ПОДВЕДИТЕ КУРСОР ИЛИ НАЖМИТЕ — НОЧНОЙ ТЕРМИНАЛ</span>
            </div>
        `;

        stage.appendChild(pad);
        state.tabletEl = pad;
        state.sideLogEl = pad.querySelector('#nt-side-journal');

        const clearLogBtn = pad.querySelector('#nt-side-log-clear');
        if (clearLogBtn) {
            clearLogBtn.addEventListener('click', () => clearSideJournal());
        }

        const handle = pad.querySelector('#tablet-top-handle');
        const tabAct = pad.querySelector('#tablet-tab-actions');
        const tabShop = pad.querySelector('#tablet-tab-shop');
        const nextBtn = pad.querySelector('#tablet-next-shift-btn');
        const cashBox = pad.querySelector('#tablet-ahn-display')?.parentElement;

        applyDeskTooltip(handle, 'Ночной терминал на держателях', 'Наведите курсор на верхнюю кромку или нажмите, чтобы выдвинуть или свернуть панель.');
        applyDeskTooltip(tabAct, 'Ночные дела', 'Оплата счетов и выбор ночной вылазки.');
        applyDeskTooltip(tabShop, 'Ночной магазин', 'Покупка модулей и оборудования с доставкой на прилавок.');
        applyDeskTooltip(cashBox, 'Касса фургона', 'Доступные Ан для оплаты счетов, вылазок и покупок.');
        applyDeskTooltip(nextBtn, 'Начать следующую смену', 'Убрать терминал вверх и открыть ставни поста.');

        handle.addEventListener('mouseenter', () => {
            if (state.tabletPeekMode && !state.tabletExpanded) {
                if (window.BoothModules) window.BoothModules.playTone('click');
                expandNightTablet();
            }
        });

        handle.addEventListener('click', () => {
            if (!state.tabletPeekMode) return;
            if (window.BoothModules) window.BoothModules.playTone('click');
            if (state.tabletExpanded) collapseNightTabletToTop();
            else expandNightTablet();
        });

        stage.addEventListener('mousemove', e => {
            if (!state.tabletPeekMode || state.tabletExpanded) return;
            const rect = stage.getBoundingClientRect();
            if (e.clientY - rect.top <= 26) {
                expandNightTablet();
            }
        });

        tabAct.addEventListener('click', () => {
            if (window.BoothModules) window.BoothModules.playTone('click');
            setTabletTab(pad, 'actions');
        });

        tabShop.addEventListener('click', () => {
            if (window.BoothModules) window.BoothModules.playTone('click');
            renderNightShop(pad);
            setTabletTab(pad, 'shop');
        });

        nextBtn.addEventListener('mouseenter', () => { nextBtn.style.filter = 'brightness(1.1)'; });
        nextBtn.addEventListener('mouseleave', () => { nextBtn.style.filter = 'none'; });
        nextBtn.addEventListener('click', () => {
            if (window.BoothModules) window.BoothModules.playTone('click');
            state.lastNightIncidents = [];

            if (state.currentShift > 0) {
                UTILITY_SERVICES.forEach(util => {
                    if (!state.paidUtilities[util.id]) {
                        state.utilityDebts[util.id] = getUtilityBillAmount(util);
                    }
                });

                state.energyCutActive = !state.paidUtilities.energy;
                state.waterCutActive = !state.paidUtilities.water;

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
                if (state.waterCutActive) {
                    state.lastNightIncidents.push('Вода не оплачена: подача воды перекрыта');
                }

                const trashItemsCount = getTrashHatchItems().length;
                if (!state.paidUtilities.trash && trashItemsCount > 0) {
                    state.trashNeglectDays++;
                    const penaltyPct = state.trashNeglectDays * 8 + trashItemsCount * 2;
                    state.lastNightIncidents.push(`Мусор не вывезен (${trashItemsCount} шт.): привлекательность поста упала на -${penaltyPct}%`);
                } else if (state.paidUtilities.trash) {
                    state.trashNeglectDays = 0;
                }
            } else {
                state.energyCutActive = false;
                state.waterCutActive = false;
                state.parkingPenaltyActive = false;
            }

            hideNightTablet();
            setTimeout(() => {
                startShift(state.currentShift + 1);
            }, 520);
        });

        return pad;
    }

    function showNightTablet(autoExpand = false) {
        const pad = ensureNightTablet();
        if (!pad) return;
        state.tabletPeekMode = true;
        state.tabletExpanded = !!autoExpand;
        requestAnimationFrame(() => {
            applyTabletPosition();
        });
    }

    function hideNightTablet() {
        state.tabletPeekMode = false;
        state.tabletExpanded = false;
        applyTabletPosition();
    }

    function renderNightDestinations(pad) {
        const grid = pad.querySelector('#tablet-destinations');
        if (!grid) return;

        grid.innerHTML = '';
        state.nightActionDone = false;

        NIGHT_DESTINATIONS.forEach(dest => {
            const btn = buildSlateConsoleCard({
                icon: dest.icon || '◆',
                title: dest.title,
                priceText: dest.tag || '',
                desc: dest.desc,
                accent: dest.accent,
                locked: false
            });

            btn.addEventListener('mouseenter', () => {
                if (!state.nightActionDone) {
                    btn.style.borderColor = '#8c7252';
                    btn.style.background = 'linear-gradient(180deg, #342f2a 0%, #2a2621 100%)';
                }
            });
            btn.addEventListener('mouseleave', () => {
                if (!state.nightActionDone) {
                    btn.style.borderColor = '#4a4238';
                    btn.style.borderLeftColor = dest.accent || '#8c7252';
                    btn.style.background = 'linear-gradient(180deg, #2b2723 0%, #23201c 100%)';
                }
            });

            btn.addEventListener('click', () => {
                if (state.nightActionDone) return;
                const currentAhn = getPlayerAhn();
                const outcome = typeof dest.onSelect === 'function'
                    ? dest.onSelect({ shift: state.currentShift, ahn: currentAhn })
                    : 'Выполнено';

                if (outcome === null) {
                    if (window.BoothModules) window.BoothModules.playTone('err');
                    showTabletFeedback(pad, `Не хватает Ан для «${dest.title}» (нужно ${dest.cost || 0} ₳)`, true);
                    return;
                }

                state.nightActionDone = true;
                if (window.BoothModules) window.BoothModules.playTone('ok');
                refreshTabletAhn(pad);

                Array.from(grid.querySelectorAll('button')).forEach(b => {
                    b.disabled = true;
                    b.style.opacity = b === btn ? '1' : '0.45';
                    b.style.cursor = 'default';
                });
                btn.style.borderColor = '#9e7d54';
                const ribbon = btn.querySelector('.lc-ribbon');
                if (ribbon) ribbon.style.display = 'block';

                showTabletFeedback(pad, outcome, false, 'info');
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
            parking: false,
            trash: false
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
            clearSideJournal();

            const titleEl = pad.querySelector('#tablet-title');
            const sumEl = pad.querySelector('#tablet-summary');
            const nextBtn = pad.querySelector('#tablet-next-shift-btn');

            refreshTabletAhn(pad);
            titleEl.textContent = cfg.title;

            const showcaseVal = snap.itemCount > 0 ? `${snap.totalValue} ₳` : 'пусто';
            const weekTitle = state.currentShift === 0
                ? 'Норма (Неделя 1)'
                : (nextWm.isQuotaCollectionDay ? 'Сдача завтра!' : `День ${wm.dayOfWeek}/7`);
            const weekVal = state.currentShift === 0
                ? `${nextWm.quota} ₳`
                : `${nextWm.isQuotaCollectionDay ? nextWm.quota : computeWeeklyQuota(wm.weekIdx)} ₳`;
            const attractVal = evaluateBoothAttractiveness();

            sumEl.innerHTML = `
                <div data-tip="Доход за смену" data-tip-sub="Чистая выручка по итогам обслуженных клиентов." style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:#1c1916;border:1px solid #3b342c;border-radius:4px;">
                    <span style="font:400 15px 'Chakra Petch',sans-serif;color:#bfb8ad;">Доход</span>
                    <span style="font:600 16px 'Share Tech Mono',monospace;color:#8fb893;">${earned >= 0 ? '+' + earned : earned} ₳</span>
                </div>
                <div data-tip="Обслуженные клиенты" data-tip-sub="Количество посетителей, принятых за смену." style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:#1c1916;border:1px solid #3b342c;border-radius:4px;">
                    <span style="font:400 15px 'Chakra Petch',sans-serif;color:#bfb8ad;">Клиенты</span>
                    <span style="font:600 16px 'Share Tech Mono',monospace;color:#ebe4d8;">${state.servedCount} / ${state.totalPlannedVisitors}</span>
                </div>
                <div data-tip="Привлекательность поста" data-tip-sub="Влияет на число посетителей и шанс встретить старшие ранги." style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:#1c1916;border:1px solid #3b342c;border-radius:4px;">
                    <span style="font:400 15px 'Chakra Petch',sans-serif;color:#bfb8ad;">Привлекательность</span>
                    <span style="font:600 15.5px 'Share Tech Mono',monospace;color:${state.trashNeglectDays > 0 ? '#d18282' : '#ebe4d8'};">${attractVal}%</span>
                </div>
                <div data-tip="Оценка витрин" data-tip-sub="Стоимость выставленных товаров определяет максимальный ранг клиентов." style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:#1c1916;border:1px solid #3b342c;border-radius:4px;">
                    <span style="font:400 15px 'Chakra Petch',sans-serif;color:#bfb8ad;">Витрина</span>
                    <span style="font:500 15.5px 'Share Tech Mono',monospace;color:#ebe4d8;">${showcaseVal}</span>
                </div>
                <div data-tip="Недельная норма Limbus Company" data-tip-sub="Сумма, которую Мозес заберёт в конце рабочей недели." style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:#1c1916;border:1px solid #3b342c;border-radius:4px;">
                    <span style="font:400 15px 'Chakra Petch',sans-serif;color:#bfb8ad;">${weekTitle}</span>
                    <span style="font:600 16px 'Share Tech Mono',monospace;color:#deb882;">${weekVal}</span>
                </div>
            `;

            if (stolenItems.length > 0) {
                pushSideJournalEntry(`Ночью с уличного прилавка украли: ${stolenItems.join(', ')}`, 'danger');
            }

            nextBtn.textContent = `▶ Начать смену ${state.currentShift + 1}`;
            applyDeskTooltip(nextBtn, `Начать смену ${state.currentShift + 1}`, 'Убрать терминал вверх и открыть ставни поста.');

            renderUtilityButtons(pad);
            renderNightDestinations(pad);
            renderNightShop(pad);
            setTabletTab(pad, 'actions');
            showNightTablet(false);
        }

        updateTickerText(`◆ СМЕНА ${state.currentShift} ЗАВЕРШЕНА ◆ Подведите курсор к подсвеченной панели наверху, чтобы открыть ночной терминал.`);

        if (window.BoothModules) {
            window.BoothModules.playTone(stolenItems.length > 0 ? 'err' : 'ok');
        }
    }

    function startShift(shiftNum = 0) {
        const num = Math.max(0, Math.floor(Number(shiftNum) || 0));
        const cfg = getShiftConfig(num);

        bindLightCutGuard();
        bindWaterCutGuard();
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
        bindWaterCutGuard();
        bindMarkupPenaltyGuard();
        computeShiftVisitorPlan(getShiftConfig(0));
        updateShiftHud();
    }

    if (document.readyState === 'loading') {
        window.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    window.addEventListener('keydown', e => {
        if (e.key === 'F9') {
            if (state.active && !state.ended) endShift('Принудительное завершение');
            else showNightTablet(true);
        }
    });

    return {
        init,
        startShift,
        endShift,
        expandNightTablet,
        collapseNightTabletToTop,
        registerVisitorServed,
        registerNightDestination,
        registerNightShopItem,
        registerAttractivenessRule,
        getAvailableModulesWithPrices,
        rollRandomModuleByPrice,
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
            debts: { ...state.utilityDebts },
            trashNeglectDays: state.trashNeglectDays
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
