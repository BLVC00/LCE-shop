window.LootModule = (() => {
    // =========================================================================
    // 1. ТИПЫ ТЕГОВ ТОВАРОВ, ЦВЕТОВАЯ ПАЛИТРА, ЖИДКОСТИ И КАПСУЛЫ
    // =========================================================================
    const ITEM_TAGS = {
        MEDICINE: 'медицина',
        MATERIALS: 'материалы',
        ENERGY: 'энергия',
        WATER: 'вода',
        HOUSEHOLD: 'бытовые товары',
        MODULES: 'модули',
        FOOD: 'еда',
        WEAPONS_AMMO: 'оружие и боеприпасы',
        ARMOR: 'броня',
        LUXURY: 'предмет роскоши',
        EGO: 'ego',
        EPOS: 'epos',
        ANOMALOUS: 'аномальный'
    };

    const TAG_STYLES = {
        [ITEM_TAGS.MEDICINE]: { color: '#ff6b81', bg: 'rgba(255, 107, 129, 0.16)', border: '#ff6b81' },
        [ITEM_TAGS.MATERIALS]: { color: '#d4a359', bg: 'rgba(212, 163, 89, 0.16)', border: '#d4a359' },
        [ITEM_TAGS.ENERGY]: { color: '#4af626', bg: 'rgba(74, 246, 38, 0.16)', border: '#4af626' },
        [ITEM_TAGS.WATER]: { color: '#54a0ff', bg: 'rgba(84, 160, 255, 0.16)', border: '#54a0ff' },
        [ITEM_TAGS.HOUSEHOLD]: { color: '#a4b0be', bg: 'rgba(164, 176, 190, 0.16)', border: '#a4b0be' },
        [ITEM_TAGS.MODULES]: { color: '#ff9f43', bg: 'rgba(255, 159, 67, 0.16)', border: '#ff9f43' },
        [ITEM_TAGS.FOOD]: { color: '#feca57', bg: 'rgba(254, 202, 87, 0.16)', border: '#feca57' },
        [ITEM_TAGS.WEAPONS_AMMO]: { color: '#ee5253', bg: 'rgba(238, 82, 83, 0.18)', border: '#ee5253' },
        [ITEM_TAGS.ARMOR]: { color: '#48dbfb', bg: 'rgba(72, 219, 251, 0.16)', border: '#48dbfb' },
        [ITEM_TAGS.LUXURY]: { color: '#ffd32a', bg: 'rgba(255, 211, 42, 0.18)', border: '#ffd32a' },
        [ITEM_TAGS.EGO]: { color: '#ff4757', bg: 'rgba(255, 71, 87, 0.2)', border: '#ff4757' },
        [ITEM_TAGS.EPOS]: { color: '#1dd1a1', bg: 'rgba(29, 209, 161, 0.18)', border: '#1dd1a1' },
        [ITEM_TAGS.ANOMALOUS]: { color: '#c56cf0', bg: 'rgba(197, 108, 240, 0.2)', border: '#c56cf0' },
        'всё': { color: '#ff3b30', bg: 'rgba(255, 59, 48, 0.22)', border: '#ff3b30' }
    };

    const ALL_TAG_LIST = Object.values(ITEM_TAGS);

    const LIQUIDS = {
        enkephalin: {
            id: 'enkephalin',
            name: 'Энкифалин',
            stamp: 'ENKEPHALIN',
            tag: ITEM_TAGS.ENERGY,
            // 50 мл (выход из 1 куска Странного мяса за 55 ₳) = 70 ₳ (1.4 ₳/мл)
            pricePerMl: 1.4,
            colorTop: '#58f288',
            colorMid: '#1ec85c',
            colorBottom: '#0d7a36',
            glow: 'rgba(46, 204, 113, 0.55)'
        },
        water: {
            id: 'water',
            name: 'Вода',
            stamp: 'WATER',
            tag: ITEM_TAGS.WATER,
            pricePerMl: 0.12,
            colorTop: '#7cc8ff',
            colorMid: '#3498db',
            colorBottom: '#1c5a8a',
            glow: 'rgba(52, 152, 219, 0.45)'
        }
    };

    const CAPSULE_SIZES = {
        small: {
            key: 'small',
            w: 24,
            h: 72,
            cw: 48,
            ch: 144,
            maxMl: 50,
            emptyBasePrice: 12,
            pourRateMlPerSec: 35,
            quickStepMl: 10
        },
        medium: {
            key: 'medium',
            w: 72,
            h: 72,
            cw: 144,
            ch: 144,
            maxMl: 150,
            emptyBasePrice: 30,
            pourRateMlPerSec: 110,
            quickStepMl: 25
        },
        large: {
            key: 'large',
            w: 96,
            h: 96,
            cw: 192,
            ch: 192,
            maxMl: 300,
            emptyBasePrice: 55,
            pourRateMlPerSec: 220,
            quickStepMl: 50
        },
        bidon: {
            key: 'bidon',
            w: 72,
            h: 96,
            cw: 192,
            ch: 240,
            maxMl: 600,
            emptyBasePrice: 95,
            pourRateMlPerSec: 360,
            quickStepMl: 100
        },
        cistern: {
            key: 'cistern',
            w: 96,
            h: 96,
            cw: 240,
            ch: 288,
            maxMl: 1000,
            emptyBasePrice: 150,
            pourRateMlPerSec: 550,
            quickStepMl: 200
        }

    };

    // =========================================================================
    // 2. ЕДИНЫЙ ИСТОЧНИК ПРАВДЫ ДЛЯ СОСТОЯНИЯ КОНТЕЙНЕРОВ, ТЕГОВ И ПОДСВЕТКИ
    // =========================================================================
    const CONTAINER_STORE = new WeakMap();
    const ALL_CONTAINERS = new Set();

    function cleanupDetachedContainers() {
        for (const el of ALL_CONTAINERS) {
            if (!el.isConnected) {
                ALL_CONTAINERS.delete(el);
            }
        }
    }

    function normalizeTags(tags) {
        if (!Array.isArray(tags)) return [];
        const unique = [];
        for (let i = 0; i < tags.length; i++) {
            const t = String(tags[i] || '').trim().toLowerCase();
            if (t && !unique.includes(t)) unique.push(t);
        }
        return unique;
    }

    function getTagStyle(tag) {
        const key = String(tag || '').trim().toLowerCase();
        return TAG_STYLES[key] || {
            color: '#ebe0c9',
            bg: 'rgba(235, 224, 201, 0.14)',
            border: '#88939c'
        };
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function formatTagsHtml(tags) {
        const list = normalizeTags(tags);
        if (!list.length) return '';
        const badges = list.map(t => {
            const st = getTagStyle(t);
            return `<span style="display:inline-block;padding:1px 6px;margin:1px 4px 1px 0;border-radius:3px;font:700 11.5px 'Chakra Petch',sans-serif;color:${st.color};background:${st.bg};border:1px solid ${st.border};text-shadow:0 1px 1px rgba(0,0,0,0.9);">${escapeHtml(t)}</span>`;
        }).join('');
        return `<div style="margin-bottom:4px;line-height:1.45;">${badges}</div>`;
    }

    function formatTagsLine(tags) {
        const list = normalizeTags(tags);
        if (!list.length) return '';
        return `Теги: ${list.map(t => `[${t}]`).join(' ')}`;
    }

    function computeContainerTags(liquidType, ml) {
        const liqInfo = liquidType ? LIQUIDS[liquidType] : null;
        if (liqInfo && ml > 0 && liqInfo.tag) {
            return [liqInfo.tag];
        }
        return [ITEM_TAGS.HOUSEHOLD];
    }

    function getElementTags(el) {
        if (!el) return [];
        if (el.dataset.isContainer === '1') {
            const st = getContainerState(el);
            return computeContainerTags(st ? st.liquidType : null, st ? st.ml : 0);
        }
        if (el.dataset.type === 'module_crate') {
            return [ITEM_TAGS.MODULES];
        }
        if (el.dataset.tags) {
            return normalizeTags(el.dataset.tags.split(','));
        }
        const def = LOOT_ITEMS[el.dataset.type || ''];
        return def && Array.isArray(def.tags) ? normalizeTags(def.tags) : [];
    }

    function hasElementTag(el, tag) {
        if (!el || !tag) return false;
        const target = String(tag).trim().toLowerCase();
        return getElementTags(el).includes(target);
    }

    function buildTooltipHtml(tags, bodyText) {
        const tagsHtml = formatTagsHtml(tags);
        const linesHtml = escapeHtml(bodyText || '').replace(/\n/g, '<br>');
        return `${tagsHtml}${linesHtml}`;
    }

    function getContainerState(el) {
        if (!el || el.dataset.isContainer !== '1') return null;
        let st = CONTAINER_STORE.get(el);
        if (!st) {
            const sizeKey = el.dataset.sizeKey || 'small';
            const sizeCfg = CAPSULE_SIZES[sizeKey] || CAPSULE_SIZES.small;
            const maxMl = Math.max(1, Math.round(Number(el.dataset.maxMl) || sizeCfg.maxMl));
            const rawMl = Math.max(0, Math.min(maxMl, Math.round(Number(el.dataset.liquidMl) || 0)));
            const liq = rawMl > 0 && el.dataset.liquidType && LIQUIDS[el.dataset.liquidType]
                ? el.dataset.liquidType
                : null;
            st = {
                sizeKey,
                maxMl,
                ml: liq ? rawMl : 0,
                liquidType: liq
            };
            CONTAINER_STORE.set(el, st);
        }
        ALL_CONTAINERS.add(el);
        return st;
    }

    function initContainerState(el, sizeKey, liquidType, initialMl) {
        const sizeCfg = CAPSULE_SIZES[sizeKey] || CAPSULE_SIZES.small;
        const maxMl = sizeCfg.maxMl;
        const clampedMl = Math.max(0, Math.min(maxMl, Math.round(Number(initialMl) || 0)));
        const validLiq = clampedMl > 0 && liquidType && LIQUIDS[liquidType] ? liquidType : null;
        const st = {
            sizeKey,
            maxMl,
            ml: validLiq ? clampedMl : 0,
            liquidType: validLiq
        };
        CONTAINER_STORE.set(el, st);
        ALL_CONTAINERS.add(el);
        el.dataset.isContainer = '1';
        el.dataset.sizeKey = sizeKey;
        el.dataset.maxMl = String(maxMl);
        syncContainerVisuals(el, st);
        return st;
    }

    function syncContainerVisuals(el, st) {
        if (!el || !st) return;
        el.dataset.liquidMl = String(st.ml);
        el.dataset.liquidType = st.liquidType || '';

        const activeTags = computeContainerTags(st.liquidType, st.ml);
        el.dataset.tags = activeTags.join(',');

        const canvas = el.querySelector('canvas');
        if (canvas) {
            const c = canvas.getContext('2d');
            c.clearRect(0, 0, canvas.width, canvas.height);
            drawCapsuleSprite(c, st.sizeKey, st.liquidType, st.ml / st.maxMl);
        }

        const sizeNames = {
            small: 'малая капсула',
            medium: 'средняя капсула',
            large: 'кубическая канистра',
            bidon: 'бидон',
            cistern: 'цистерна'
        };
        const emptyTitles = {
            small: 'Пустая малая капсула',
            medium: 'Пустая средняя капсула',
            large: 'Пустая кубическая канистра',
            bidon: 'Пустой бидон',
            cistern: 'Пустая цистерна'
        };
        const sizeName = sizeNames[st.sizeKey] || 'капсула';
        const liqInfo = st.liquidType ? LIQUIDS[st.liquidType] : null;
        const title = liqInfo && st.ml > 0
            ? `${liqInfo.name} (${sizeName})`
            : (emptyTitles[st.sizeKey] || `Пустая ${sizeName}`);
        el.dataset.tip = title;

        const priceInfo = calculateElementPrice(el);
        const modText = getPriceModifierPercent(el) !== 0
            ? ` (${getPriceModifierPercent(el) > 0 ? '+' : ''}${getPriceModifierPercent(el)}%)`
            : '';
        const isStock = el.dataset.visitorStock === '1';
        const stockNote = isStock ? '\n[Товар посетителя • Скидка 10%]' : '';
        const plainBody = `Объём: ${st.ml} / ${st.maxMl} мл\nБаза: ${priceInfo.basePrice} ₳ | Цена: ${priceInfo.currentPrice} ₳${modText}${stockNote}`;
        el.dataset.tipSub = `${formatTagsLine(activeTags)}\n${plainBody}`;
        el.dataset.tipHtml = buildTooltipHtml(activeTags, plainBody);
    }

    function transferExactMl(srcEl, dstEl, requestedMl) {
        const src = getContainerState(srcEl);
        const dst = getContainerState(dstEl);
        if (!src || !dst || srcEl === dstEl) return 0;
        if (src.ml <= 0 || !src.liquidType) return 0;

        if (dst.ml > 0 && dst.liquidType && dst.liquidType !== src.liquidType) {
            return 0;
        }

        const want = Math.max(0, Math.floor(Number(requestedMl) || 0));
        if (want <= 0) return 0;

        const dstFree = dst.maxMl - dst.ml;
        const actualTransfer = Math.min(want, src.ml, dstFree);
        if (actualTransfer <= 0) return 0;

        const movingLiquid = src.liquidType;
        src.ml -= actualTransfer;
        if (src.ml <= 0) {
            src.ml = 0;
            src.liquidType = null;
        }

        dst.ml += actualTransfer;
        dst.liquidType = movingLiquid;

        syncContainerVisuals(srcEl, src);
        syncContainerVisuals(dstEl, dst);
        notifyRecyclerChanged(srcEl);
        notifyRecyclerChanged(dstEl);
        return actualTransfer;
    }

    function fillContainerWithLiquid(el, liquidKey, addMl) {
        const st = getContainerState(el);
        const liqInfo = liquidKey ? LIQUIDS[liquidKey] : null;
        if (!st || !liqInfo) return 0;

        if (st.ml > 0 && st.liquidType && st.liquidType !== liquidKey) return 0;
        const want = Math.max(0, Math.floor(Number(addMl) || 0));
        const free = st.maxMl - st.ml;
        const delta = Math.min(want, free);
        if (delta <= 0) return 0;

        st.ml += delta;
        st.liquidType = liquidKey;
        syncContainerVisuals(el, st);
        notifyRecyclerChanged(el);
        return delta;
    }

    function drainContainerLiquid(el, drainMl) {
        const st = getContainerState(el);
        if (!st || st.ml <= 0 || !st.liquidType) return 0;

        const want = Math.max(0, Math.floor(Number(drainMl) || 0));
        const delta = Math.min(want, st.ml);
        if (delta <= 0) return 0;

        st.ml -= delta;
        if (st.ml <= 0) {
            st.ml = 0;
            st.liquidType = null;
        }
        syncContainerVisuals(el, st);
        notifyRecyclerChanged(el);
        return delta;
    }

    // =========================================================================
    // 3. СИСТЕМА ЦЕН И МОДИФИКАТОРОВ СТОИМОСТИ (ВКЛЮЧАЯ КОРОБКИ МОДУЛЕЙ)
    // =========================================================================
    function getPriceModifierPercent(el) {
        if (!el) return 0;
        const raw = Number(el.dataset.priceModPct || 0);
        return Number.isFinite(raw) ? raw : 0;
    }

    function applyPriceModifier(basePrice, modPct) {
        const scaled = Math.round(basePrice * (1 + modPct / 100));
        return Math.max(1, scaled);
    }

    function calculateElementPrice(el) {
        if (!el) return { valid: false, basePrice: 0, currentPrice: 0 };
        const type = el.dataset.type || '';
        const modPct = getPriceModifierPercent(el);

        if (type === 'module_crate') {
            const modBase = Math.max(1, Math.round(Number(el.dataset.basePrice) || 120));
            const contentsPrice = Math.max(0, Math.round(Number(el.dataset.contentsPrice) || 0));
            const basePrice = modBase + contentsPrice;
            return {
                valid: true,
                basePrice,
                currentPrice: applyPriceModifier(basePrice, modPct),
                moduleBasePrice: modBase,
                contentsPrice
            };
        }

        if (el.dataset.isContainer === '1') {
            const st = getContainerState(el);
            const sizeCfg = CAPSULE_SIZES[st ? st.sizeKey : (el.dataset.sizeKey || 'small')] || CAPSULE_SIZES.small;
            const ml = st ? st.ml : 0;
            const liqInfo = st && st.liquidType ? LIQUIDS[st.liquidType] : null;
            const liquidCost = liqInfo ? Math.round(ml * liqInfo.pricePerMl) : 0;
            const basePrice = sizeCfg.emptyBasePrice + liquidCost;
            return {
                valid: true,
                basePrice,
                currentPrice: applyPriceModifier(basePrice, modPct),
                ml,
                maxMl: sizeCfg.maxMl,
                liquidType: st ? st.liquidType : null
            };
        }

        const def = LOOT_ITEMS[type];
        if (!def) return { valid: false, basePrice: 0, currentPrice: 0 };
        const customBase = Number(el.dataset.customBasePrice);
        let basePrice;
        if (Number.isFinite(customBase) && customBase > 0) {
            basePrice = Math.round(customBase);
        } else {
            const st = ITEM_COMBAT_STATS[type];
            const isGear = st && (st.kind === 'armor' || st.kind === 'weapon');
            const weightPenalty = (isGear && st.weight) ? Math.round(st.weight * 3) : 0;
            basePrice = Math.max(1, Math.round((Number(def.basePrice) || 1) - weightPenalty));
        }
        return {
            valid: true,
            basePrice,
            currentPrice: applyPriceModifier(basePrice, modPct)
        };

    }

    const ITEM_COMBAT_STATS = {
        // --- Материалы: прочность, пластичность, вес, проводимость ---
        junk_low: { kind: 'material', durability: 4, plasticity: 3, weight: 5, conductivity: 3, mult: 0.75 },
        junk_mid: { kind: 'material', durability: 6, plasticity: 5, weight: 4, conductivity: 5, mult: 1.0 },
        junk_high: { kind: 'material', durability: 9, plasticity: 7, weight: 3.5, conductivity: 7, mult: 1.35 },
        junk_corp: { kind: 'material', durability: 12, plasticity: 10, weight: 3, conductivity: 10, mult: 1.75 },

        plastic_waste_low: { kind: 'material', durability: 4, plasticity: 7, weight: 2, conductivity: 1, mult: 0.8 },
        plastic_waste_mid: { kind: 'material', durability: 6, plasticity: 10, weight: 1.8, conductivity: 1, mult: 1.05 },
        plastic_waste_high: { kind: 'material', durability: 9, plasticity: 14, weight: 1.5, conductivity: 2, mult: 1.4 },
        plastic_waste_corp: { kind: 'material', durability: 13, plasticity: 18, weight: 1.2, conductivity: 2, mult: 1.85 },

        wiring_low: { kind: 'material', durability: 3, plasticity: 6, weight: 2, conductivity: 8, mult: 0.8 },
        wiring_mid: { kind: 'material', durability: 5, plasticity: 8, weight: 2, conductivity: 12, mult: 1.05 },
        wiring_high: { kind: 'material', durability: 7, plasticity: 11, weight: 1.5, conductivity: 17, mult: 1.4 },
        wiring_corp: { kind: 'material', durability: 10, plasticity: 14, weight: 1, conductivity: 24, mult: 1.85 },

        scrap_metal_low: { kind: 'material', durability: 7, plasticity: 2, weight: 8, conductivity: 4, mult: 0.8 },
        scrap_metal_mid: { kind: 'material', durability: 11, plasticity: 3, weight: 7, conductivity: 6, mult: 1.05 },
        scrap_metal_high: { kind: 'material', durability: 16, plasticity: 5, weight: 6, conductivity: 9, mult: 1.4 },
        scrap_metal_corp: { kind: 'material', durability: 22, plasticity: 7, weight: 5, conductivity: 13, mult: 1.85 },

        ego_material: { kind: 'material', durability: 18, plasticity: 16, weight: 2, conductivity: 20, mult: 1.75 },
        cheap_fabric: { kind: 'material', durability: 3, plasticity: 8, weight: 1.6, conductivity: 1, mult: 0.75 },
        natural_fabric: { kind: 'material', durability: 6, plasticity: 13, weight: 1.3, conductivity: 2, mult: 1.0 },
        strange_fabric: { kind: 'material', durability: 12, plasticity: 19, weight: 1, conductivity: 14, mult: 1.45 },

        // --- Детали для брони: сопротивление, вес, стиль, удобство, макс. прочность ---
        part_armor_lining: { kind: 'armor_part', resistance: 9, weight: 2.8, style: 6, convenience: 8, maxDurability: 55, mult: 1.0 },

        // --- Детали для оружия: сила атаки, стиль, эргономичность, комфорт, макс. прочность, вес ---
        part_weapon_frame: { kind: 'weapon_part', attackPower: 12, style: 8, ergonomics: 9, comfort: 8, maxDurability: 85, weight: 4.5, mult: 1.1 },
        part_ballistic_core: { kind: 'weapon_part', attackPower: 18, style: 11, ergonomics: 10, comfort: 9, maxDurability: 110, weight: 3.8, mult: 1.35 },

         // --- Броня: сопротивление, вес, стиль, удобство, макс. прочность ---
        fixer_coat_low: { kind: 'armor', resistance: 16, weight: 6.5, style: 10, convenience: 11, maxDurability: 110, mult: 0.9 },
        fixer_coat_mid: { kind: 'armor', resistance: 34, weight: 5.8, style: 20, convenience: 17, maxDurability: 185, mult: 1.15 },
        fixer_coat_high: { kind: 'armor', resistance: 62, weight: 4.4, style: 34, convenience: 26, maxDurability: 290, mult: 1.55 },
        fixer_coat_corp: { kind: 'armor', resistance: 115, weight: 3.4, style: 52, convenience: 38, maxDurability: 450, mult: 1.95 },

        // --- Оружие и боеприпасы: сила атаки, 1 вид урона, стиль, эргономичность, комфорт, макс. прочность, вес ---
        // --- Оружие ближнего боя (Низкий тир) ---
        weapon_bat: { kind: 'weapon', attackPower: 14, damageType: 'Дробящий', style: 8, ergonomics: 14, comfort: 13, maxDurability: 95, weight: 2.8, mult: 0.9 },
        weapon_spear: { kind: 'weapon', attackPower: 16, damageType: 'Колющий', style: 10, ergonomics: 12, comfort: 11, maxDurability: 105, weight: 3.1, mult: 0.95 },
        weapon_axe: { kind: 'weapon', attackPower: 18, damageType: 'Режущий', style: 11, ergonomics: 11, comfort: 10, maxDurability: 115, weight: 3.6, mult: 0.95 },

        // --- Оружие ближнего боя (Средний тир) ---
        weapon_stun_baton: { kind: 'weapon', attackPower: 25, damageType: 'Дробящий', style: 17, ergonomics: 18, comfort: 16, maxDurability: 155, weight: 2.4, mult: 1.3 },
        weapon_mantis_blades: { kind: 'weapon', attackPower: 28, damageType: 'Колющий', style: 24, ergonomics: 21, comfort: 18, maxDurability: 165, weight: 2.2, mult: 1.4 },
        weapon_kurokumo_katana: { kind: 'weapon', attackPower: 31, damageType: 'Режущий', style: 28, ergonomics: 22, comfort: 20, maxDurability: 185, weight: 2.5, mult: 1.45 },

        // --- Стрелковое / Огнестрел ---
        weapon_crossbow: { kind: 'weapon', attackPower: 20, damageType: 'Колющий', style: 13, ergonomics: 14, comfort: 13, maxDurability: 120, weight: 3.5, mult: 1.05 },
        weapon_rifle: { kind: 'weapon', attackPower: 34, damageType: 'Колющий', style: 23, ergonomics: 19, comfort: 17, maxDurability: 190, weight: 4.3, mult: 1.45 },
      
        crafted_bolt_pack: {
            kind: 'ammo', attackPower: 18, damageType: 'Колющий',
            style: 9, ergonomics: 14, comfort: 13, maxDurability: 55, weight: 1.5, mult: 1.35
        },
        crafted_ammo_box: {
            kind: 'ammo', attackPower: 32, damageType: 'Колющий',
            style: 15, ergonomics: 16, comfort: 15, maxDurability: 70, weight: 1.8, mult: 1.7
        }


    };

    const MATERIAL_STATS = ITEM_COMBAT_STATS;

    function formatCombatStatsLine(st) {
        if (!st) return '';
        if (st.kind === 'material') {
            return `Прочность: ${st.durability} | Пластичность: ${st.plasticity} | Вес: ${st.weight} кг | Проводимость: ${st.conductivity}`;
        }
        if (st.kind === 'armor_part' || st.kind === 'armor') {
            const pref = st.kind === 'armor_part' ? '+' : '';
            return `Сопротивление: ${pref}${st.resistance} | Вес: ${st.weight} кг | Стиль: ${st.style} | Удобство: ${st.convenience} | Макс. прочность: ${st.maxDurability}`;
        }
        if (st.kind === 'weapon_part') {
            return `Сила атаки: +${st.attackPower} | Стиль: ${st.style} | Эргономичность: ${st.ergonomics} | Комфорт: ${st.comfort} | Макс. прочность: ${st.maxDurability} | Вес: ${st.weight} кг`;
        }
        const dmgType = st.damageType || 'Дробящий';
        return `Сила атаки: ${st.attackPower} (${dmgType}) | Стиль: ${st.style} | Эргономичность: ${st.ergonomics} | Комфорт: ${st.comfort} | Макс. прочность: ${st.maxDurability} | Вес: ${st.weight} кг`;
    }


    function buildDynamicPriceLines(el, basePrice, currentPrice) {
        const modPct = getPriceModifierPercent(el);
        const modText = modPct !== 0 ? ` (${modPct > 0 ? '+' : ''}${modPct}%)` : '';
        const offer = (window.VisitorsModule && typeof window.VisitorsModule.getVisitorOfferForItem === 'function')
            ? window.VisitorsModule.getVisitorOfferForItem(el)
            : null;

        if (offer && offer.mode === 'buy_from_visitor') {
            return `База: ${basePrice} ₳ | Выкуп у клиента: ${offer.price} ₳ (-10%)\n[Товар посетителя • Скидка 10%]`;
        }
        if (offer && offer.mode === 'sell_to_visitor') {
            if (offer.eligible) {
                if (offer.isBulkBuyer) {
                    return `База: ${basePrice} ₳ | Скупщик: ${offer.price} ₳ (-15%, без наценки)`;
                }
                return `База: ${basePrice} ₳ | Ваша цена: ${currentPrice} ₳${modText}\nПродажа клиенту: ${offer.price} ₳`;
            }
            return `База: ${basePrice} ₳ | Ваша цена: ${currentPrice} ₳${modText}\n[${offer.label}]`;
        }
        return `База: ${basePrice} ₳ | Цена: ${currentPrice} ₳${modText}`;
    }

      function refreshElementTooltip(el) {
        if (!el) return;
        if (el.dataset.isContainer === '1') {
            const st = getContainerState(el);
            if (st) syncContainerVisuals(el, st);
            return;
        }
        if (el.dataset.type === 'module_crate') {
            const info = calculateElementPrice(el);
            const priceLines = buildDynamicPriceLines(el, info.basePrice, info.currentPrice);
            const contentsCount = Math.max(0, Math.round(Number(el.dataset.contentsCount || 0)));
            const contentsPrice = Math.max(0, Math.round(Number(el.dataset.contentsPrice || 0)));
            const extraText = contentsCount > 0 ? `\nВнутри предметов: ${contentsCount} шт. (+${contentsPrice} ₳)` : '';
            const body = `Упакованное оборудование. Вынесите на стену в режиме модулей, чтобы установить.${extraText}\n${priceLines}`;
            el.dataset.tipSub = `${formatTagsLine([ITEM_TAGS.MODULES])}\n${body}`;
            el.dataset.tipHtml = buildTooltipHtml([ITEM_TAGS.MODULES], body);
            return;
        }
        const def = LOOT_ITEMS[el.dataset.type];
        const info = calculateElementPrice(el);
        if (def && info.valid) {
            const tagsLine = formatTagsLine(def.tags);
            const priceLines = buildDynamicPriceLines(el, info.basePrice, info.currentPrice);
            let parsedStats = null;
            if (el.dataset.partStats) {
                try { parsedStats = JSON.parse(el.dataset.partStats); } catch (_) {}
            }
            const activeStats = parsedStats || ITEM_COMBAT_STATS[el.dataset.type] || null;
            const statsLine = activeStats ? `\n${formatCombatStatsLine(activeStats)}` : '';
            const body = `${def.desc}${statsLine}\n${priceLines}`;
            el.dataset.tipSub = `${tagsLine ? tagsLine + '\n' : ''}${body}`;
            el.dataset.tipHtml = buildTooltipHtml(def.tags, body);
        }
    }


    

    function setItemPriceModifier(el, modPct) {
        if (!el) return;
        el.dataset.priceModPct = String(Math.round(Number(modPct) || 0));
        refreshElementTooltip(el);
    }

    // =========================================================================
    // 4. ОТРИСОВКА КАПСУЛ, БИДОНА, ЦИСТЕРНЫ И ПРЕДМЕТОВ
    // =========================================================================
    function makeSprite(w, h, fn) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        fn(c.getContext('2d'));
        return c;
    }

    function drawLiquidBubbles(c, x, y, w, h, colorTop, seedOffset = 0) {
        if (w <= 4 || h <= 4) return;
        c.save();
        c.beginPath();
        c.rect(x, y, w, h);
        c.clip();

        c.fillStyle = colorTop;
        c.globalAlpha = 0.5;
        c.fillRect(x, y, w, Math.min(4, h));

        c.strokeStyle = '#ffffff';
        c.lineWidth = 1.25;
        c.globalAlpha = 0.58;
        const pts = [
            [0.32, 0.25, 3.2],
            [0.68, 0.44, 4.0],
            [0.42, 0.68, 2.8],
            [0.64, 0.84, 3.5],
            [0.28, 0.52, 2.2]
        ];
        for (let i = 0; i < pts.length; i++) {
            const [rx, ry, rr] = pts[(i + seedOffset) % pts.length];
            const bx = x + w * rx;
            const by = y + h * ry;
            if (by - rr > y + 2 && by + rr < y + h - 2 && bx - rr > x + 1 && bx + rr < x + w - 1) {
                c.beginPath();
                c.arc(bx, by, rr, 0, Math.PI * 2);
                c.stroke();
            }
        }
        c.restore();
    }

    function drawSmallCapsule(c, liq, fillRatio) {
        c.fillStyle = '#a3a8ab';
        c.strokeStyle = '#14100c';
        c.lineWidth = 2.5;

        c.beginPath();
        c.arc(24, 20, 14, Math.PI, 0);
        c.closePath();
        c.fill();
        c.stroke();

        c.beginPath();
        c.arc(24, 124, 14, 0, Math.PI);
        c.closePath();
        c.fill();
        c.stroke();

        c.fillStyle = '#f2e89d';
        c.fillRect(8, 20, 32, 104);
        c.strokeRect(8, 20, 32, 104);

        c.fillStyle = '#cf3f27';
        c.fillRect(21, 20, 6, 18);
        c.strokeRect(21, 20, 6, 18);
        c.fillRect(21, 106, 6, 18);
        c.strokeRect(21, 106, 6, 18);

        c.fillStyle = '#cf3f27';
        c.fillRect(11, 36, 26, 72);
        c.strokeRect(11, 36, 26, 72);

        const gx = 15, gy = 40, gw = 18, gh = 64;
        c.fillStyle = '#111619';
        c.fillRect(gx, gy, gw, gh);

        if (liq && fillRatio > 0.005) {
            const fh = Math.max(3, Math.round(gh * fillRatio));
            const fy = gy + gh - fh;
            const lg = c.createLinearGradient(0, fy, 0, gy + gh);
            lg.addColorStop(0, liq.colorTop);
            lg.addColorStop(0.5, liq.colorMid);
            lg.addColorStop(1, liq.colorBottom);
            c.fillStyle = lg;
            c.fillRect(gx, fy, gw, fh);
            drawLiquidBubbles(c, gx, fy, gw, fh, liq.colorTop, 0);
        }

        c.strokeStyle = '#14100c';
        c.lineWidth = 2;
        c.strokeRect(gx, gy, gw, gh);
    }

    function drawMediumCapsule(c, liq, fillRatio) {
        const cx = 72, cy = 72;

        c.fillStyle = '#14100c';
        c.beginPath();
        c.arc(cx, cy, 66, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = '#f2e89d';
        c.beginPath();
        c.arc(cx, cy, 61, 0, Math.PI * 2);
        c.fill();

        c.save();
        c.beginPath();
        c.arc(cx, cy, 61, 0, Math.PI * 2);
        c.clip();
        c.fillStyle = '#8f5932';
        c.fillRect(6, 98, 132, 42);
        c.strokeStyle = '#14100c';
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(6, 98);
        c.lineTo(138, 98);
        c.stroke();
        c.restore();

        c.strokeStyle = '#14100c';
        c.lineWidth = 2.5;
        [-2.35, -0.78, 0.55, 2.58].forEach(ang => {
            c.beginPath();
            c.moveTo(cx + Math.cos(ang) * 44, cy + Math.sin(ang) * 44);
            c.lineTo(cx + Math.cos(ang) * 61, cy + Math.sin(ang) * 61);
            c.stroke();
        });

        c.fillStyle = '#cf3f27';
        c.strokeStyle = '#14100c';
        c.lineWidth = 2.5;
        c.fillRect(cx - 5, 11, 10, 18);
        c.strokeRect(cx - 5, 11, 10, 18);
        c.fillRect(cx - 5, 113, 10, 20);
        c.strokeRect(cx - 5, 113, 10, 20);

        c.beginPath();
        c.arc(cx, cy - 2, 44, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        const winY = cy - 2, winR = 32;
        c.fillStyle = '#111619';
        c.beginPath();
        c.arc(cx, winY, winR, 0, Math.PI * 2);
        c.fill();

        if (liq && fillRatio > 0.005) {
            c.save();
            c.beginPath();
            c.arc(cx, winY, winR, 0, Math.PI * 2);
            c.clip();

            const fh = Math.max(4, Math.round(winR * 2 * fillRatio));
            const fy = winY + winR - fh;
            const lg = c.createLinearGradient(0, fy, 0, winY + winR);
            lg.addColorStop(0, liq.colorTop);
            lg.addColorStop(0.5, liq.colorMid);
            lg.addColorStop(1, liq.colorBottom);
            c.fillStyle = lg;
            c.fillRect(cx - winR, fy, winR * 2, fh);

            drawLiquidBubbles(c, cx - winR, fy, winR * 2, fh, liq.colorTop, 2);
            c.restore();
        }

        c.strokeStyle = '#14100c';
        c.lineWidth = 2.5;
        c.beginPath();
        c.arc(cx, winY, winR, 0, Math.PI * 2);
        c.stroke();
    }

    function drawLargeCapsule(c, liq, fillRatio) {
        c.strokeStyle = '#14100c';
        c.lineWidth = 3.5;
        c.lineJoin = 'round';

        c.fillStyle = '#a3a8ab';
        c.beginPath();
        c.roundRect(44, 10, 62, 18, 5);
        c.fill();
        c.stroke();

        c.fillStyle = '#1c2024';
        c.fillRect(54, 16, 42, 8);

        c.fillStyle = '#cf3f27';
        c.fillRect(118, 12, 32, 16);
        c.strokeRect(118, 12, 32, 16);

        c.fillStyle = '#14100c';
        c.beginPath();
        c.roundRect(14, 26, 164, 154, 12);
        c.fill();

        c.fillStyle = '#f2e89d';
        c.beginPath();
        c.roundRect(19, 31, 154, 144, 9);
        c.fill();

        c.fillStyle = '#dfd17c';
        c.beginPath();
        c.moveTo(148, 32);
        c.lineTo(172, 32);
        c.lineTo(172, 174);
        c.lineTo(148, 174);
        c.closePath();
        c.fill();
        c.strokeStyle = '#14100c';
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(148, 31);
        c.lineTo(148, 175);
        c.stroke();

        c.fillStyle = '#8f5932';
        c.fillRect(19, 152, 154, 22);
        c.strokeStyle = '#14100c';
        c.lineWidth = 2.5;
        c.strokeRect(19, 152, 154, 22);

        c.fillStyle = '#cf3f27';
        c.fillRect(77, 31, 14, 18);
        c.strokeRect(77, 31, 14, 18);
        c.fillRect(77, 136, 14, 16);
        c.strokeRect(77, 136, 14, 16);

        c.fillStyle = '#cf3f27';
        c.beginPath();
        c.roundRect(34, 46, 100, 92, 8);
        c.fill();
        c.stroke();

        const gx = 43, gy = 55, gw = 82, gh = 74;
        c.fillStyle = '#111619';
        c.fillRect(gx, gy, gw, gh);

        if (liq && fillRatio > 0.005) {
            const fh = Math.max(4, Math.round(gh * fillRatio));
            const fy = gy + gh - fh;
            const lg = c.createLinearGradient(0, fy, 0, gy + gh);
            lg.addColorStop(0, liq.colorTop);
            lg.addColorStop(0.5, liq.colorMid);
            lg.addColorStop(1, liq.colorBottom);
            c.fillStyle = lg;
            c.fillRect(gx, fy, gw, fh);
            drawLiquidBubbles(c, gx, fy, gw, fh, liq.colorTop, 1);
        }

        c.strokeStyle = '#14100c';
        c.lineWidth = 2.5;
        c.strokeRect(gx, gy, gw, gh);

        [[28, 40], [139, 40], [28, 143], [139, 143]].forEach(([rx, ry]) => {
            c.fillStyle = '#8f5932';
            c.beginPath();
            c.arc(rx, ry, 3.5, 0, Math.PI * 2);
            c.fill();
            c.strokeStyle = '#14100c';
            c.lineWidth = 1.5;
            c.stroke();
        });
    }

    // Бидон 600 мл (192x240 canvas -> 96x120 px) — футуристический ребристый баллон высокого давления со скошенным плечом и двойной шкалой
    function drawBidonCapsule(c, liq, fillRatio) {
        c.strokeStyle = '#14100c';
        c.lineWidth = 3.2;
        c.lineJoin = 'round';

        c.fillStyle = '#a3a8ab';
        c.beginPath();
        c.roundRect(58, 10, 76, 18, 4);
        c.fill();
        c.stroke();
        for (let vx = 68; vx <= 124; vx += 14) {
            c.beginPath();
            c.moveTo(vx, 10);
            c.lineTo(vx, 28);
            c.stroke();
        }

        c.fillStyle = '#cf3f27';
        c.fillRect(68, 28, 56, 12);
        c.strokeRect(68, 28, 56, 12);

        function traceFuturisticCylinder(inset) {
            const l = 20 + inset, r = 172 - inset;
            const t = 40 + inset, b = 228 - inset;
            const sh = 24;
            c.beginPath();
            c.moveTo(l + sh + 12, t);
            c.lineTo(r - sh - 12, t);
            c.lineTo(r, t + sh);
            c.lineTo(r, b - 14);
            c.lineTo(r - 14, b);
            c.lineTo(l + 14, b);
            c.lineTo(l, b - 14);
            c.lineTo(l, t + sh);
            c.closePath();
        }

        c.fillStyle = '#14100c';
        traceFuturisticCylinder(0);
        c.fill();

        c.fillStyle = '#f2e89d';
        traceFuturisticCylinder(5);
        c.fill();

        c.save();
        traceFuturisticCylinder(5);
        c.clip();

        c.fillStyle = '#dfd17c';
        c.fillRect(142, 40, 32, 190);
        c.strokeStyle = '#14100c';
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(142, 40);
        c.lineTo(142, 228);
        c.stroke();

        c.fillStyle = '#8f5932';
        for (let ry = 76; ry <= 164; ry += 22) {
            c.fillRect(18, ry, 18, 12);
            c.strokeRect(18, ry, 18, 12);
            c.fillRect(156, ry, 18, 12);
            c.strokeRect(156, ry, 18, 12);
        }

        c.fillStyle = '#8f5932';
        c.fillRect(18, 198, 156, 32);
        c.strokeStyle = '#14100c';
        c.lineWidth = 2.8;
        c.strokeRect(18, 198, 156, 32);
        c.restore();

        c.strokeStyle = '#14100c';
        c.lineWidth = 3.2;
        traceFuturisticCylinder(5);
        c.stroke();

        c.fillStyle = '#cf3f27';
        c.beginPath();
        c.roundRect(46, 56, 100, 134, 8);
        c.fill();
        c.stroke();

        [56, 102].forEach((gx, idx) => {
            const gy = 66, gw = 34, gh = 114;
            c.fillStyle = '#111619';
            c.fillRect(gx, gy, gw, gh);

            if (liq && fillRatio > 0.005) {
                const fh = Math.max(4, Math.round(gh * fillRatio));
                const fy = gy + gh - fh;
                const lg = c.createLinearGradient(0, fy, 0, gy + gh);
                lg.addColorStop(0, liq.colorTop);
                lg.addColorStop(0.5, liq.colorMid);
                lg.addColorStop(1, liq.colorBottom);
                c.fillStyle = lg;
                c.fillRect(gx, fy, gw, fh);
                drawLiquidBubbles(c, gx, fy, gw, fh, liq.colorTop, idx * 2 + 1);
            }

            c.strokeStyle = 'rgba(20, 16, 12, 0.65)';
            c.lineWidth = 1.6;
            for (let sy = gy + 22; sy < gy + gh; sy += 22) {
                c.beginPath();
                c.moveTo(gx, sy);
                c.lineTo(gx + 10, sy);
                c.stroke();
            }

            c.strokeStyle = '#14100c';
            c.lineWidth = 2.4;
            c.strokeRect(gx, gy, gw, gh);
        });
    }

    // Цистерна 1000 мл (240x288 canvas -> 120x144 px) — футуристический двухсекционный энергоблок-резервуар Крыла
    function drawCisternCapsule(c, liq, fillRatio) {
        c.strokeStyle = '#14100c';
        c.lineWidth = 3.5;
        c.lineJoin = 'round';

        c.fillStyle = '#a3a8ab';
        c.beginPath();
        c.roundRect(38, 10, 164, 18, 5);
        c.fill();
        c.stroke();

        c.fillStyle = '#cf3f27';
        c.fillRect(56, 14, 34, 14);
        c.strokeRect(56, 14, 34, 14);
        c.fillRect(150, 14, 34, 14);
        c.strokeRect(150, 14, 34, 14);

        function traceTechTank(inset) {
            const l = 14 + inset, r = 226 - inset;
            const t = 28 + inset, b = 274 - inset;
            const ch = 22;
            c.beginPath();
            c.moveTo(l + ch, t);
            c.lineTo(r - ch, t);
            c.lineTo(r, t + ch);
            c.lineTo(r, b - ch);
            c.lineTo(r - ch, b);
            c.lineTo(l + ch, b);
            c.lineTo(l, b - ch);
            c.lineTo(l, t + ch);
            c.closePath();
        }

        c.fillStyle = '#14100c';
        traceTechTank(0);
        c.fill();

        c.fillStyle = '#f2e89d';
        traceTechTank(6);
        c.fill();

        c.save();
        traceTechTank(6);
        c.clip();

        c.fillStyle = '#dfd17c';
        c.fillRect(192, 28, 36, 248);
        c.strokeStyle = '#14100c';
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(192, 28);
        c.lineTo(192, 274);
        c.stroke();

        c.fillStyle = '#8f5932';
        c.fillRect(14, 236, 212, 40);
        c.strokeStyle = '#14100c';
        c.lineWidth = 2.8;
        c.strokeRect(14, 236, 212, 40);

        c.fillStyle = '#14100c';
        [44, 104, 164].forEach(vx => {
            c.fillRect(vx, 248, 32, 12);
        });

        c.fillStyle = '#8f5932';
        c.fillRect(113, 30, 14, 206);
        c.strokeStyle = '#14100c';
        c.lineWidth = 2.6;
        c.strokeRect(113, 30, 14, 206);
        c.restore();

        c.strokeStyle = '#14100c';
        c.lineWidth = 3.5;
        traceTechTank(6);
        c.stroke();

        [34, 134].forEach((bx, sideIdx) => {
            c.fillStyle = '#cf3f27';
            c.fillRect(bx + 29, 34, 14, 18);
            c.strokeRect(bx + 29, 34, 14, 18);
            c.fillRect(bx + 29, 216, 14, 20);
            c.strokeRect(bx + 29, 216, 14, 20);

            c.fillStyle = '#cf3f27';
            c.beginPath();
            c.roundRect(bx, 50, 72, 168, 8);
            c.fill();
            c.stroke();

            const gx = bx + 9, gy = 60, gw = 54, gh = 148;
            c.fillStyle = '#111619';
            c.fillRect(gx, gy, gw, gh);

            if (liq && fillRatio > 0.005) {
                const fh = Math.max(5, Math.round(gh * fillRatio));
                const fy = gy + gh - fh;
                const lg = c.createLinearGradient(0, fy, 0, gy + gh);
                lg.addColorStop(0, liq.colorTop);
                lg.addColorStop(0.5, liq.colorMid);
                lg.addColorStop(1, liq.colorBottom);
                c.fillStyle = lg;
                c.fillRect(gx, fy, gw, fh);
                drawLiquidBubbles(c, gx, fy, gw, fh, liq.colorTop, sideIdx * 2 + 1);
            }

            c.fillStyle = '#cf3f27';
            c.strokeStyle = '#14100c';
            c.lineWidth = 2;
            for (let seg = 1; seg <= 3; seg++) {
                const barY = gy + Math.round((gh / 4) * seg) - 3;
                c.fillRect(gx - 2, barY, gw + 4, 6);
                c.strokeRect(gx - 2, barY, gw + 4, 6);
            }

            c.strokeStyle = '#14100c';
            c.lineWidth = 2.6;
            c.strokeRect(gx, gy, gw, gh);
        });
    }

    function drawCapsuleSprite(c, sizeKey, liquidType, fillRatio) {
        const liq = liquidType ? LIQUIDS[liquidType] : null;
        const clampedRatio = Math.max(0, Math.min(1, Number(fillRatio) || 0));
        if (sizeKey === 'cistern') drawCisternCapsule(c, liq, clampedRatio);
        else if (sizeKey === 'bidon') drawBidonCapsule(c, liq, clampedRatio);
        else if (sizeKey === 'large') drawLargeCapsule(c, liq, clampedRatio);
        else if (sizeKey === 'medium') drawMediumCapsule(c, liq, clampedRatio);
        else drawSmallCapsule(c, liq, clampedRatio);
    }

    function makeCapsuleDef(sizeKey, liquidType, initialMl) {
        const sizeCfg = CAPSULE_SIZES[sizeKey];
        const liqInfo = liquidType ? LIQUIDS[liquidType] : null;
        const sizeNames = {
            small: 'малая капсула',
            medium: 'средняя капсула',
            large: 'кубическая канистра',
            bidon: 'бидон',
            cistern: 'цистерна'
        };
        const emptyTitles = {
            small: 'Пустая малая капсула',
            medium: 'Пустая средняя капсула',
            large: 'Пустая кубическая канистра',
            bidon: 'Пустой бидон',
            cistern: 'Пустая цистерна'
        };
        const title = liqInfo && initialMl > 0
            ? `${liqInfo.name} (${sizeNames[sizeKey]})`
            : (emptyTitles[sizeKey] || `Пустая ${sizeNames[sizeKey]}`);

        const tags = computeContainerTags(liquidType, initialMl);
        const liquidCost = liqInfo ? Math.round(initialMl * liqInfo.pricePerMl) : 0;
        const basePrice = sizeCfg.emptyBasePrice + liquidCost;
        const body = `Объём: ${initialMl} / ${sizeCfg.maxMl} мл\nБаза: ${basePrice} ₳ | Цена: ${basePrice} ₳`;

        return {
            title,
            tags,
            basePrice,
            sub: `${formatTagsLine(tags)}\n${body}`,
            tipHtml: buildTooltipHtml(tags, body),
            w: sizeCfg.w,
            h: sizeCfg.h,
            isContainer: true,
            sizeKey,
            maxMl: sizeCfg.maxMl,
            initialMl,
            liquidType: liqInfo ? liquidType : '',
            render: () => makeSprite(sizeCfg.cw, sizeCfg.ch, c => {
                drawCapsuleSprite(c, sizeKey, liqInfo ? liquidType : null, initialMl / sizeCfg.maxMl);
            })
        };
    }

    function drawCheapStimulator(c) {
        c.strokeStyle = '#0c0e10';
        c.lineWidth = 2.5;

        c.fillStyle = '#7f8c8d';
        c.fillRect(16, 6, 16, 10);
        c.strokeRect(16, 6, 16, 10);

        c.fillStyle = '#8c6239';
        c.fillRect(8, 16, 32, 8);
        c.strokeRect(8, 16, 32, 8);

        c.fillStyle = '#3b332b';
        c.fillRect(11, 24, 26, 46);
        c.strokeRect(11, 24, 26, 46);

        c.fillStyle = '#111619';
        c.fillRect(16, 29, 16, 34);
        c.fillStyle = '#e67e22';
        c.fillRect(18, 33, 12, 28);
        c.strokeRect(16, 29, 16, 34);

        c.fillStyle = '#8c6239';
        c.fillRect(14, 70, 20, 9);
        c.strokeRect(14, 70, 20, 9);

        c.fillStyle = '#dce3e8';
        c.beginPath();
        c.moveTo(21, 79);
        c.lineTo(27, 79);
        c.lineTo(24, 91);
        c.closePath();
        c.fill();
        c.stroke();
    }

    function drawStandardStimulator(c) {
        c.strokeStyle = '#0c0e10';
        c.lineWidth = 2.5;

        c.fillStyle = '#95a5a6';
        c.fillRect(16, 8, 16, 14);
        c.strokeRect(16, 8, 16, 14);

        c.fillStyle = '#2980b9';
        c.fillRect(7, 22, 34, 10);
        c.strokeRect(7, 22, 34, 10);

        const g = c.createLinearGradient(10, 32, 38, 32);
        g.addColorStop(0, '#273847');
        g.addColorStop(0.5, '#4b6584');
        g.addColorStop(1, '#1a2530');
        c.fillStyle = g;
        c.fillRect(10, 32, 28, 78);
        c.strokeRect(10, 32, 28, 78);

        c.fillStyle = '#0f1417';
        c.fillRect(15, 40, 18, 60);
        c.fillStyle = '#5dade2';
        c.fillRect(17, 44, 14, 54);
        c.fillStyle = 'rgba(255,255,255,0.35)';
        c.fillRect(19, 46, 3, 50);
        c.strokeRect(15, 40, 18, 60);

        c.fillStyle = '#2980b9';
        c.fillRect(13, 110, 22, 12);
        c.strokeRect(13, 110, 22, 12);

        c.fillStyle = '#dce3e8';
        c.beginPath();
        c.moveTo(21, 122);
        c.lineTo(27, 122);
        c.lineTo(24, 138);
        c.closePath();
        c.fill();
        c.stroke();
    }

    function drawKCorpStimulator(c) {
        c.strokeStyle = '#0c0e10';
        c.lineWidth = 2.5;
        c.lineJoin = 'round';

        c.fillStyle = '#dce3e8';
        c.fillRect(34, 8, 28, 12);
        c.strokeRect(34, 8, 28, 12);

        c.fillStyle = '#1e272e';
        c.beginPath();
        c.roundRect(14, 18, 68, 60, 8);
        c.fill();
        c.stroke();

        c.fillStyle = '#1e8449';
        c.fillRect(18, 26, 8, 44);
        c.strokeRect(18, 26, 8, 44);
        c.fillRect(70, 26, 8, 44);
        c.strokeRect(70, 26, 8, 44);

        c.fillStyle = '#0c1410';
        c.fillRect(30, 24, 36, 48);

        const g = c.createLinearGradient(0, 26, 0, 70);
        g.addColorStop(0, '#7bed9f');
        g.addColorStop(0.5, '#2ed573');
        g.addColorStop(1, '#10ac84');
        c.fillStyle = g;
        c.fillRect(32, 28, 32, 42);
        drawLiquidBubbles(c, 32, 28, 32, 42, '#b8ffcc', 1);

        c.strokeStyle = '#0c0e10';
        c.lineWidth = 2;
        c.strokeRect(30, 24, 36, 48);

        c.fillStyle = '#8c969e';
        c.fillRect(36, 78, 24, 8);
        c.strokeRect(36, 78, 24, 8);

        c.fillStyle = '#2ed573';
        c.beginPath();
        c.moveTo(44, 86);
        c.lineTo(52, 86);
        c.lineTo(48, 93);
        c.closePath();
        c.fill();
        c.stroke();
    }

    function drawWireSpool(c, wireColor, wireHighlight, flangeColor, messy) {
        c.strokeStyle = '#0c0e10';
        c.lineWidth = 2.5;

        const wg = c.createLinearGradient(0, 18, 0, 78);
        wg.addColorStop(0, wireHighlight);
        wg.addColorStop(0.5, wireColor);
        wg.addColorStop(1, '#1a1410');
        c.fillStyle = wg;
        c.fillRect(30, 18, 84, 60);
        c.strokeRect(30, 18, 84, 60);

        c.strokeStyle = 'rgba(12, 10, 8, 0.55)';
        c.lineWidth = 2;
        for (let wx = 36; wx <= 108; wx += 6) {
            c.beginPath();
            c.moveTo(wx, 19);
            c.lineTo(wx + (messy ? (wx % 12 === 0 ? 3 : -2) : 0), 77);
            c.stroke();
        }
        c.strokeStyle = wireHighlight;
        c.lineWidth = 1.4;
        for (let wx = 39; wx <= 105; wx += 12) {
            c.beginPath();
            c.moveTo(wx, 20);
            c.lineTo(wx, 76);
            c.stroke();
        }

        c.strokeStyle = '#0c0e10';
        c.lineWidth = 2.5;
        c.fillStyle = flangeColor;
        c.beginPath();
        c.roundRect(16, 10, 16, 76, 4);
        c.fill();
        c.stroke();

        c.beginPath();
        c.roundRect(112, 10, 16, 76, 4);
        c.fill();
        c.stroke();

        c.fillStyle = '#181c20';
        c.fillRect(10, 41, 8, 14);
        c.strokeRect(10, 41, 8, 14);
        c.fillRect(126, 41, 8, 14);
        c.strokeRect(126, 41, 8, 14);

        c.strokeStyle = wireColor;
        c.lineWidth = 4;
        c.lineCap = 'round';
        c.beginPath();
        if (messy) {
            c.moveTo(96, 76);
            c.bezierCurveTo(106, 88, 126, 86, 136, 72);
        } else {
            c.moveTo(104, 72);
            c.quadraticCurveTo(122, 84, 136, 82);
        }
        c.stroke();

        c.strokeStyle = '#ffd082';
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(132, messy ? 76 : 82);
        c.lineTo(138, messy ? 70 : 81);
        c.stroke();
    }

    function drawMetalScrap(c, baseCol, lightCol, rustCol, style) {
        c.strokeStyle = '#0c0e10';
        c.lineWidth = 2.5;
        c.lineJoin = 'round';

        c.fillStyle = baseCol;
        c.beginPath();
        c.moveTo(14, 56);
        c.lineTo(128, 48);
        c.lineTo(134, 74);
        c.lineTo(22, 82);
        c.closePath();
        c.fill();
        c.stroke();

        c.fillStyle = rustCol;
        c.beginPath();
        c.moveTo(26, 62);
        c.lineTo(74, 58);
        c.lineTo(68, 74);
        c.lineTo(28, 76);
        c.closePath();
        c.fill();

        c.fillStyle = lightCol;
        c.beginPath();
        if (style === 'rusted') {
            c.moveTo(24, 24);
            c.lineTo(86, 16);
            c.lineTo(96, 36);
            c.lineTo(72, 46);
            c.lineTo(82, 56);
            c.lineTo(20, 52);
        } else if (style === 'alloy') {
            c.moveTo(22, 20);
            c.lineTo(118, 20);
            c.lineTo(124, 52);
            c.lineTo(18, 52);
        } else {
            c.moveTo(20, 22);
            c.lineTo(104, 18);
            c.lineTo(114, 48);
            c.lineTo(28, 54);
        }
        c.closePath();
        c.fill();
        c.stroke();

        c.fillStyle = '#14171a';
        [34, 66, 98].forEach(rx => {
            if (rx < 110) {
                c.beginPath();
                c.arc(rx, 35, 3, 0, Math.PI * 2);
                c.fill();
            }
        });

        c.fillStyle = baseCol;
        c.beginPath();
        c.roundRect(84, 34, 46, 16, 4);
        c.fill();
        c.stroke();
        c.fillStyle = '#14171a';
        c.beginPath();
        c.ellipse(128, 42, 4, 6, 0, 0, Math.PI * 2);
        c.fill();
    }

    function drawPlasticScrap(c, primaryCol, secondaryCol, cracked) {
        c.strokeStyle = '#0c0e10';
        c.lineWidth = 2.5;
        c.lineJoin = 'round';

        c.fillStyle = primaryCol;
        c.beginPath();
        c.moveTo(18, 30);
        c.lineTo(66, 24);
        c.lineTo(74, 76);
        c.lineTo(20, 80);
        c.closePath();
        c.fill();
        c.stroke();

        c.fillStyle = secondaryCol;
        c.fillRect(30, 14, 22, 12);
        c.strokeRect(30, 14, 22, 12);

        c.fillStyle = 'rgba(255,255,255,0.25)';
        c.fillRect(25, 34, 8, 38);

        if (cracked) {
            c.strokeStyle = '#0c0e10';
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(46, 28);
            c.lineTo(38, 48);
            c.lineTo(52, 60);
            c.lineTo(42, 76);
            c.stroke();
        }

        c.fillStyle = secondaryCol;
        c.beginPath();
        c.moveTo(64, 44);
        c.lineTo(126, 36);
        c.lineTo(132, 74);
        c.lineTo(68, 78);
        c.closePath();
        c.fill();
        c.stroke();

        c.strokeStyle = primaryCol;
        c.lineWidth = 6;
        c.beginPath();
        c.arc(104, 30, 14, 0, Math.PI * 1.4);
        c.stroke();
        c.strokeStyle = '#0c0e10';
        c.lineWidth = 2;
        c.beginPath();
        c.arc(104, 30, 17, 0, Math.PI * 1.4);
        c.stroke();
    }

    function drawJunkPile(c, accentCol, metalCol) {
        c.strokeStyle = '#0c0e10';
        c.lineWidth = 2.5;
        c.lineJoin = 'round';

        c.fillStyle = '#4a3c31';
        c.beginPath();
        c.moveTo(16, 46);
        c.lineTo(124, 42);
        c.lineTo(130, 80);
        c.lineTo(14, 82);
        c.closePath();
        c.fill();
        c.stroke();

        c.fillStyle = accentCol;
        c.beginPath();
        c.moveTo(28, 22);
        c.lineTo(82, 18);
        c.lineTo(88, 54);
        c.lineTo(32, 58);
        c.closePath();
        c.fill();
        c.stroke();

        c.fillStyle = '#181c20';
        c.fillRect(40, 28, 16, 14);
        c.fillStyle = '#d4a348';
        c.fillRect(62, 26, 14, 6);
        c.fillRect(62, 36, 14, 6);

        c.fillStyle = metalCol;
        c.beginPath();
        c.arc(104, 52, 18, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.fillStyle = '#181c20';
        c.beginPath();
        c.arc(104, 52, 7, 0, Math.PI * 2);
        c.fill();

        c.strokeStyle = '#222629';
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(22, 72);
        c.quadraticCurveTo(64, 58, 92, 76);
        c.stroke();
    }

    function makeLootItemDef(title, desc, basePrice, w, h, tags, renderFn) {
        const cleanTags = normalizeTags(tags);
        const tagsLine = formatTagsLine(cleanTags);
        const body = `${desc}\nБаза: ${basePrice} ₳ | Цена: ${basePrice} ₳`;
        return {
            title,
            desc,
            tags: cleanTags,
            basePrice,
            sub: `${tagsLine ? tagsLine + '\n' : ''}${body}`,
            tipHtml: buildTooltipHtml(cleanTags, body),
            w,
            h,
            render: renderFn
        };
    }
    function drawRecipeChip(c, accentCol, codeText) {
        c.strokeStyle = '#0c0e10';
        c.lineWidth = 2.4;
        c.fillStyle = '#1b2024';
        c.beginPath();
        c.roundRect(6, 6, 36, 36, 5);
        c.fill();
        c.stroke();

        c.fillStyle = '#c9923e';
        for (let i = 11; i <= 33; i += 7) {
            c.fillRect(i, 2, 3, 4);
            c.fillRect(i, 42, 3, 4);
            c.fillRect(2, i, 4, 3);
            c.fillRect(42, i, 4, 3);
        }

        c.fillStyle = accentCol;
        c.fillRect(10, 10, 28, 7);
        c.fillStyle = '#111417';
        c.font = 'bold 11px Share Tech Mono, monospace';
        c.textAlign = 'center';
        c.fillStyle = '#ebe0c9';
        c.fillText(codeText, 24, 33);
    }

    function drawFixerCoat(c, mainCol, lightCol, trimCol) {
        c.strokeStyle = '#0c0e10';
        c.lineWidth = 3;
        c.lineJoin = 'round';

        c.fillStyle = mainCol;
        c.beginPath();
        c.moveTo(42, 18);
        c.lineTo(102, 18);
        c.lineTo(126, 52);
        c.lineTo(116, 128);
        c.lineTo(28, 128);
        c.lineTo(18, 52);
        c.closePath();
        c.fill();
        c.stroke();

        c.fillStyle = lightCol;
        c.beginPath();
        c.moveTo(52, 20);
        c.lineTo(72, 54);
        c.lineTo(92, 20);
        c.lineTo(100, 36);
        c.lineTo(72, 68);
        c.lineTo(44, 36);
        c.closePath();
        c.fill();
        c.stroke();

        c.strokeStyle = trimCol;
        c.lineWidth = 2.6;
        c.beginPath();
        c.moveTo(72, 66);
        c.lineTo(72, 126);
        c.moveTo(32, 118);
        c.lineTo(112, 118);
        c.stroke();

        c.fillStyle = '#181c20';
        c.fillRect(36, 78, 72, 11);
        c.strokeStyle = trimCol;
        c.strokeRect(64, 76, 16, 15);
    }
    function drawCraftedWeapon(c, kind) {
        c.strokeStyle = '#0c0e10'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.lineCap = 'round';
        if (kind === 'bat') {
            c.fillStyle = '#3b2416'; c.fillRect(14, 38, 46, 12); c.strokeRect(14, 38, 46, 12);
            c.fillStyle = '#8c6239'; c.beginPath(); c.moveTo(58, 37); c.lineTo(174, 29); c.quadraticCurveTo(184, 44, 174, 59); c.lineTo(58, 51); c.closePath(); c.fill(); c.stroke();
            c.fillStyle = '#b8251e'; c.fillRect(140, 31, 12, 26);
        } else if (kind === 'spear') {
            c.fillStyle = '#5c4028'; c.fillRect(12, 41, 134, 6); c.strokeRect(12, 41, 134, 6);
            c.fillStyle = '#c9923e'; c.fillRect(138, 38, 12, 12); c.strokeRect(138, 38, 12, 12);
            c.fillStyle = '#d8e0e6'; c.beginPath(); c.moveTo(150, 34); c.lineTo(184, 44); c.lineTo(150, 54); c.closePath(); c.fill(); c.stroke();
        } else if (kind === 'axe') {
            c.fillStyle = '#5c4028'; c.fillRect(14, 40, 158, 8); c.strokeRect(14, 40, 158, 8);
            c.fillStyle = '#7f8c94'; c.beginPath(); c.moveTo(132, 40); c.lineTo(164, 16); c.quadraticCurveTo(178, 44, 164, 72); c.lineTo(132, 48); c.closePath(); c.fill(); c.stroke();
            c.strokeStyle = '#e6eef2'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(162, 19); c.quadraticCurveTo(174, 44, 162, 69); c.stroke();
        } else if (kind === 'stun_baton') {
            c.fillStyle = '#252a30'; c.fillRect(14, 37, 52, 14); c.strokeRect(14, 37, 52, 14);
            c.fillStyle = '#4ad4f6'; c.fillRect(66, 39, 108, 10); c.strokeRect(66, 39, 108, 10);
            c.fillStyle = '#ffb44c'; [84, 114, 144].forEach(x => { c.fillRect(x, 36, 8, 16); c.strokeRect(x, 36, 8, 16); });
        } else if (kind === 'mantis') {
            c.fillStyle = '#2b3036'; c.fillRect(16, 36, 56, 16); c.strokeRect(16, 36, 56, 16);
            c.fillStyle = '#c9923e'; c.fillRect(68, 34, 14, 20); c.strokeRect(68, 34, 14, 20);
            c.fillStyle = '#ff6b81';
            c.beginPath(); c.moveTo(82, 34); c.lineTo(182, 26); c.lineTo(154, 41); c.lineTo(82, 42); c.closePath(); c.fill(); c.stroke();
            c.beginPath(); c.moveTo(82, 46); c.lineTo(154, 47); c.lineTo(182, 62); c.lineTo(82, 54); c.closePath(); c.fill(); c.stroke();
        } else if (kind === 'katana') {
            c.fillStyle = '#1f161a'; c.fillRect(14, 39, 44, 10); c.strokeRect(14, 39, 44, 10);
            c.fillStyle = '#b8251e'; c.fillRect(58, 32, 8, 24); c.strokeRect(58, 32, 8, 24);
            c.fillStyle = '#eef4f7'; c.beginPath(); c.moveTo(66, 39); c.quadraticCurveTo(130, 35, 184, 28); c.lineTo(176, 42); c.quadraticCurveTo(125, 46, 66, 48); c.closePath(); c.fill(); c.stroke();
        } else if (kind === 'crossbow') {
            c.fillStyle = '#5c4028'; c.fillRect(22, 40, 136, 10); c.strokeRect(22, 40, 136, 10);
            c.strokeStyle = '#7f8c94'; c.lineWidth = 4; c.beginPath(); c.moveTo(138, 14); c.quadraticCurveTo(164, 45, 138, 76); c.stroke();
            c.strokeStyle = '#d9cbb8'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(138, 14); c.lineTo(74, 45); c.lineTo(138, 76); c.stroke();
        } else {
            c.fillStyle = '#4a3222'; c.beginPath(); c.moveTo(14, 38); c.lineTo(66, 38); c.lineTo(66, 50); c.lineTo(24, 62); c.lineTo(14, 58); c.closePath(); c.fill(); c.stroke();
            c.fillStyle = '#384047'; c.fillRect(64, 35, 62, 15); c.strokeRect(64, 35, 62, 15);
            c.fillStyle = '#7f8c94'; c.fillRect(126, 38, 56, 7); c.strokeRect(126, 38, 56, 7);
            c.fillStyle = '#c9923e'; c.fillRect(76, 26, 34, 7); c.strokeRect(76, 26, 34, 7);
        }
    }


    function drawFabricRoll(c, bottomCol, midCol, topCol, stitchCol, patched = false) {
        c.strokeStyle = '#0c0e10'; c.lineWidth = 2.8; c.lineJoin = 'round';
        c.fillStyle = bottomCol;
        c.beginPath(); c.moveTo(16, 66); c.lineTo(124, 62); c.lineTo(132, 76); c.lineTo(22, 80); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = midCol;
        c.beginPath(); c.moveTo(20, 48); c.lineTo(128, 44); c.lineTo(122, 64); c.lineTo(14, 68); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = topCol;
        c.beginPath();
        c.moveTo(24, 24); c.quadraticCurveTo(72, 16, 122, 26);
        c.lineTo(130, 48); c.quadraticCurveTo(72, 40, 18, 50); c.closePath(); c.fill(); c.stroke();
        c.strokeStyle = stitchCol; c.lineWidth = 1.8; c.setLineDash([5, 4]);
        c.beginPath(); c.moveTo(28, 34); c.quadraticCurveTo(72, 26, 118, 35); c.stroke();
        c.setLineDash([]);
        if (patched) {
            c.fillStyle = midCol;
            c.fillRect(58, 28, 22, 14);
            c.strokeRect(58, 28, 22, 14);
        }
    }

    function drawAmmoBox(c) {
        c.strokeStyle = '#0c0e10';
        c.lineWidth = 2.6;
        c.fillStyle = '#3b4a36';
        c.beginPath();
        c.roundRect(14, 22, 68, 58, 5);
        c.fill();
        c.stroke();

        c.fillStyle = '#c9923e';
        c.fillRect(14, 38, 68, 16);
        c.strokeRect(14, 38, 68, 16);

        for (let i = 0; i < 4; i++) {
            const bx = 22 + i * 14;
            c.fillStyle = '#d4a348';
            c.fillRect(bx, 12, 9, 10);
            c.strokeRect(bx, 12, 9, 10);
            c.fillStyle = '#b85d19';
            c.beginPath();
            c.arc(bx + 4.5, 12, 4.5, Math.PI, 0);
            c.fill();
        }
    }
    function drawBoltPack(c) {
        c.strokeStyle = '#0c0e10'; c.lineWidth = 2.6; c.lineJoin = 'round';
        c.fillStyle = '#4a3222';
        c.beginPath(); c.roundRect(16, 34, 64, 52, 6); c.fill(); c.stroke();
        c.fillStyle = '#c9923e'; c.fillRect(16, 48, 64, 12); c.strokeRect(16, 48, 64, 12);
        [28, 48, 68].forEach(bx => {
            c.fillStyle = '#7f8c94'; c.fillRect(bx - 2, 16, 4, 20); c.strokeRect(bx - 2, 16, 4, 20);
            c.fillStyle = '#dce3e8';
            c.beginPath(); c.moveTo(bx - 6, 18); c.lineTo(bx, 6); c.lineTo(bx + 6, 18); c.closePath(); c.fill(); c.stroke();
        });
    }
    const CHIP_SHOP_PRICES = {
        chip_part_lining: 400,
        chip_weapon_bat: 420,
        chip_fixer_suit_low: 450,
        chip_weapon_spear: 480,
        chip_weapon_axe: 540,
        chip_part_frame: 550,
        chip_weapon_crossbow: 700,
        chip_part_core: 800,
        chip_fixer_suit_mid: 900,
        chip_weapon_stun_baton: 950,
        chip_weapon_mantis: 1100,
        chip_bolt_pack: 1150,
        chip_weapon_katana: 1250,
        chip_weapon_rifle: 1450,
        chip_fixer_suit_high: 1650,
        chip_ammo_pack: 1800,
        chip_fixer_suit_corp: 2000
    };
    function drawSodaCan(c, bodyCol, stripeCol, accentCol, labelText, fizzCol = null) {
        c.strokeStyle = '#0c0e10';
        c.lineWidth = 2.6;
        c.lineJoin = 'round';

        c.fillStyle = '#b0bac2';
        c.beginPath();
        c.roundRect(14, 14, 44, 8, 3);
        c.fill();
        c.stroke();

        c.beginPath();
        c.roundRect(14, 78, 44, 8, 3);
        c.fill();
        c.stroke();

        c.fillStyle = bodyCol;
        c.fillRect(12, 20, 48, 60);
        c.strokeRect(12, 20, 48, 60);

        c.fillStyle = stripeCol;
        c.beginPath();
        c.moveTo(12, 36);
        c.quadraticCurveTo(36, 28, 60, 38);
        c.lineTo(60, 62);
        c.quadraticCurveTo(36, 70, 12, 60);
        c.closePath();
        c.fill();
        c.stroke();

        c.fillStyle = accentCol;
        c.font = 'bold 10.5px Share Tech Mono, monospace';
        c.textAlign = 'center';
        c.fillText(labelText, 36, 53);

        if (fizzCol) {
            c.fillStyle = fizzCol;
            [[24, 9, 2.5], [36, 6, 3], [46, 10, 2]].forEach(([bx, by, br]) => {
                c.beginPath();
                c.arc(bx, by, br, 0, Math.PI * 2);
                c.fill();
            });
        }
    }

    // =========================================================================
    // 5. РЕЕСТР ВСЕХ ПРЕДМЕТОВ ЛУТА (СБАЛАНСИРОВАНО ПО ТИРАМ И ПЕРЕРАБОТКЕ)
    // =========================================================================
    const LOOT_ITEMS = {
        // --- Ёмкости для жидкостей (50 / 150 / 300 / 600 / 1000 мл) ---
        small_capsule_empty: makeCapsuleDef('small', null, 0),
        medium_capsule_empty: makeCapsuleDef('medium', null, 0),
        large_capsule_empty: makeCapsuleDef('large', null, 0),
        bidon_empty: makeCapsuleDef('bidon', null, 0),
        cistern_empty: makeCapsuleDef('cistern', null, 0),

        enkephalin_capsule_small: makeCapsuleDef('small', 'enkephalin', 50),
        enkephalin_capsule_medium: makeCapsuleDef('medium', 'enkephalin', 150),
        enkephalin_capsule_large: makeCapsuleDef('large', 'enkephalin', 300),
        enkephalin_bidon: makeCapsuleDef('bidon', 'enkephalin', 600),
        enkephalin_cistern: makeCapsuleDef('cistern', 'enkephalin', 1000),

        water_capsule_small: makeCapsuleDef('small', 'water', 50),
        water_capsule_medium: makeCapsuleDef('medium', 'water', 150),
        water_capsule_large: makeCapsuleDef('large', 'water', 300),
        water_bidon: makeCapsuleDef('bidon', 'water', 600),
        water_cistern: makeCapsuleDef('cistern', 'water', 1000),

        // --- Стимуляторы (Т1 Переулки: 45 ₳ -> Т2 Корректировщики: 115 ₳ -> Т3 Крыло K: 260 ₳) ---
        cheap_stimulator: makeLootItemDef(
            'Дешёвый стимулятор',
            'Компактный тонизирующий автоинжектор из Переулков.',
            45, 24, 48,
            [ITEM_TAGS.MEDICINE],
            () => makeSprite(48, 96, drawCheapStimulator)
        ),
        standard_stimulator: makeLootItemDef(
            'Стандартный стимулятор',
            'Надёжный медицинский стимулятор для Корректировщиков.',
            115, 24, 72,
            [ITEM_TAGS.MEDICINE],
            () => makeSprite(48, 144, drawStandardStimulator)
        ),
        combat_stimulator: makeLootItemDef(
            'Стимулятор K-Корп',
            'Фирменная регенерационная ампула Крыла K с высоким концентратом.',
            260, 48, 48,
            [ITEM_TAGS.MEDICINE],
            () => makeSprite(96, 96, drawKCorpStimulator)
        ),

        // --- Катушки проводов (16 -> 36 -> 80 -> 180 ₳) ---
        wiring_low: makeLootItemDef(
            'Катушка проводов (Низкая)',
            'Старая катушка со спутанным проводом и потёртой изоляцией.',
            16, 72, 48,
            [ITEM_TAGS.MATERIALS],
            () => makeSprite(144, 96, c => drawWireSpool(c, '#636e72', '#95a5a6', '#4a3525', true))
        ),
        wiring_mid: makeLootItemDef(
            'Катушка проводов (Средняя)',
            'Катушка целого медного провода для бытовой и уличной техники.',
            36, 72, 48,
            [ITEM_TAGS.MATERIALS],
            () => makeSprite(144, 96, c => drawWireSpool(c, '#b85d19', '#e67e22', '#5c4028', false))
        ),
        wiring_high: makeLootItemDef(
            'Катушка проводов (Высокая)',
            'Катушка экранированного силового кабеля повышенной проводимости.',
            80, 72, 48,
            [ITEM_TAGS.MATERIALS],
            () => makeSprite(144, 96, c => drawWireSpool(c, '#c9923e', '#f1c40f', '#38424a', false))
        ),
        wiring_corp: makeLootItemDef(
            'Катушка проводов (Корпоративная)',
            'Катушка сверхпроводящего шлейфа стандарта Крыльев.',
            180, 72, 48,
            [ITEM_TAGS.MATERIALS],
            () => makeSprite(144, 96, c => drawWireSpool(c, '#1e8449', '#2ecc71', '#22282e', false))
        ),

        // --- Куски металлолома (20 -> 45 -> 100 -> 220 ₳) ---
        scrap_metal_low: makeLootItemDef(
            'Куски металлолома (Низкий)',
            'Ржавые обрезки жести, труба и погнутые пластины.',
            20, 72, 48,
            [ITEM_TAGS.MATERIALS],
            () => makeSprite(144, 96, c => drawMetalScrap(c, '#57606f', '#747d8c', '#8c4a27', 'rusted'))
        ),
        scrap_metal_mid: makeLootItemDef(
            'Куски металлолома (Средний)',
            'Добротные стальные обрезки и детали механизмов.',
            45, 72, 48,
            [ITEM_TAGS.MATERIALS],
            () => makeSprite(144, 96, c => drawMetalScrap(c, '#6c7780', '#95a5a6', '#5c4636', 'steel'))
        ),
        scrap_metal_high: makeLootItemDef(
            'Куски металлолома (Высокий)',
            'Легированные бронепластины и заготовки мастерских.',
            100, 72, 48,
            [ITEM_TAGS.MATERIALS],
            () => makeSprite(144, 96, c => drawMetalScrap(c, '#3c5a73', '#5dade2', '#2c3e50', 'alloy'))
        ),
        scrap_metal_corp: makeLootItemDef(
            'Куски металлолома (Корпоративный)',
            'Сверхпрочные композитные пластины корпораций.',
            220, 72, 48,
            [ITEM_TAGS.MATERIALS],
            () => makeSprite(144, 96, c => drawMetalScrap(c, '#4a355c', '#9b59b6', '#2c2238', 'alloy'))
        ),

        // --- Пластиковый хлам (12 -> 28 -> 62 -> 140 ₳) ---
        plastic_waste_low: makeLootItemDef(
            'Пластиковый хлам (Низкий)',
            'Треснувшие канистры и обломки дешёвого полимера.',
            12, 72, 48,
            [ITEM_TAGS.MATERIALS],
            () => makeSprite(144, 96, c => drawPlasticScrap(c, '#7f8c8d', '#95a5a6', true))
        ),
        plastic_waste_mid: makeLootItemDef(
            'Пластиковый хлам (Средний)',
            'Плотные технические корпуса, трубки и ёмкости.',
            28, 72, 48,
            [ITEM_TAGS.MATERIALS],
            () => makeSprite(144, 96, c => drawPlasticScrap(c, '#16a085', '#48c9b0', false))
        ),
        plastic_waste_high: makeLootItemDef(
            'Пластиковый хлам (Высокий)',
            'Обломки термостойкого промышленного поликарбоната.',
            62, 72, 48,
            [ITEM_TAGS.MATERIALS],
            () => makeSprite(144, 96, c => drawPlasticScrap(c, '#d35400', '#f39c12', false))
        ),
        plastic_waste_corp: makeLootItemDef(
            'Пластиковый хлам (Корпоративный)',
            'Детали синтетического полимера закрытых лабораторий.',
            140, 72, 48,
            [ITEM_TAGS.MATERIALS],
            () => makeSprite(144, 96, c => drawPlasticScrap(c, '#922b21', '#e74c3c', false))
        ),

        // --- Технический мусор (8 -> 18 -> 40 -> 90 ₳) ---
        junk_low: makeLootItemDef(
            'Мусор (Низкий)',
            'Бесполезный хлам, шестерни и обрывки шлангов с обочины.',
            8, 72, 48,
            [ITEM_TAGS.MATERIALS, ITEM_TAGS.HOUSEHOLD],
            () => makeSprite(144, 96, c => drawJunkPile(c, '#4b555c', '#6c7780'))
        ),
        junk_mid: makeLootItemDef(
            'Мусор (Средний)',
            'Сломанные мелкие приборы и платы на разбор.',
            18, 72, 48,
            [ITEM_TAGS.MATERIALS, ITEM_TAGS.HOUSEHOLD],
            () => makeSprite(144, 96, c => drawJunkPile(c, '#2e6b5e', '#8c969e'))
        ),
        junk_high: makeLootItemDef(
            'Мусор (Высокий)',
            'Уцелевшие платы и узлы неизвестного оборудования.',
            40, 72, 48,
            [ITEM_TAGS.MATERIALS],
            () => makeSprite(144, 96, c => drawJunkPile(c, '#b57b1b', '#b0bac2'))
        ),
        junk_corp: makeLootItemDef(
            'Мусор (Корпоративный)',
            'Списанные электронные блоки с маркировкой Крыла.',
            90, 72, 48,
            [ITEM_TAGS.MATERIALS],
            () => makeSprite(144, 96, c => drawJunkPile(c, '#1e828c', '#dce3e8'))
        ),

        // --- Аномальное сырьё и продукция переработчика ---
        strange_meat: makeLootItemDef(
            'Странное мясо',
            'Комок сырого аномального фарша.',
            55, 48, 48,
            [ITEM_TAGS.ANOMALOUS, ITEM_TAGS.FOOD],
            () => makeSprite(96, 96, c => {
                c.strokeStyle = '#14080a';
                c.lineWidth = 2.8;
                c.lineJoin = 'round';
                c.lineCap = 'round';

                const baseGrad = c.createRadialGradient(46, 46, 8, 48, 52, 36);
                baseGrad.addColorStop(0, '#c43b48');
                baseGrad.addColorStop(0.65, '#8f1d28');
                baseGrad.addColorStop(1, '#591017');
                c.fillStyle = baseGrad;
                c.beginPath();
                c.moveTo(16, 62);
                c.quadraticCurveTo(14, 34, 34, 24);
                c.quadraticCurveTo(50, 16, 66, 26);
                c.quadraticCurveTo(84, 38, 80, 62);
                c.quadraticCurveTo(72, 78, 48, 78);
                c.quadraticCurveTo(22, 78, 16, 62);
                c.closePath();
                c.fill();
                c.stroke();

                const curls = [
                    { x: 34, y: 36, r: 10, col: '#b8323e' },
                    { x: 54, y: 34, r: 11, col: '#cc4452' },
                    { x: 66, y: 48, r: 10, col: '#9e222e' },
                    { x: 28, y: 52, r: 10, col: '#a82834' },
                    { x: 46, y: 50, r: 12, col: '#d44c59' },
                    { x: 38, y: 66, r: 9, col: '#941e29' },
                    { x: 58, y: 64, r: 10, col: '#b5303c' }
                ];
                curls.forEach(item => {
                    c.fillStyle = item.col;
                    c.beginPath();
                    c.arc(item.x, item.y, item.r, 0, Math.PI * 2);
                    c.fill();
                    c.strokeStyle = '#3d0a0f';
                    c.lineWidth = 2;
                    c.beginPath();
                    c.arc(item.x, item.y, item.r * 0.68, -0.4, 2.3);
                    c.stroke();
                });

                c.fillStyle = '#f5c6c2';
                [
                    [31, 32, 2.4], [52, 29, 2.8], [44, 46, 2.5],
                    [63, 45, 2.2], [26, 49, 2.0], [55, 61, 2.4], [36, 63, 2.0]
                ].forEach(([fx, fy, fr]) => {
                    c.beginPath();
                    c.arc(fx, fy, fr, 0, Math.PI * 2);
                    c.fill();
                });
            })
        ),
        ego_material: makeLootItemDef(
            'E.G.O-материал',
            'Кристаллизованная эссенция, выжатая из 2 комков Странного мяса.',
            195, 48, 48,
            [ITEM_TAGS.ANOMALOUS, ITEM_TAGS.MATERIALS],
            () => makeSprite(96, 96, c => {
                c.strokeStyle = '#0d090c'; c.lineWidth = 2.8;
                c.fillStyle = '#241b22';
                c.beginPath(); c.arc(48, 48, 34, 0, Math.PI * 2); c.fill(); c.stroke();
                const g = c.createRadialGradient(48, 48, 4, 48, 48, 24);
                g.addColorStop(0, '#ff7675'); g.addColorStop(0.5, '#d63031'); g.addColorStop(1, '#5e1118');
                c.fillStyle = g;
                c.beginPath(); c.arc(48, 48, 22, 0, Math.PI * 2); c.fill(); c.stroke();
                c.strokeStyle = '#e1b12c'; c.lineWidth = 3;
                c.beginPath(); c.arc(48, 48, 28, -0.6, 0.6); c.stroke();
                c.beginPath(); c.arc(48, 48, 28, Math.PI - 0.6, Math.PI + 0.6); c.stroke();
                c.fillStyle = '#12080a';
                c.beginPath(); c.ellipse(48, 48, 4, 13, 0, 0, Math.PI * 2); c.fill();
            })
        ),
        strange_fabric: makeLootItemDef(
            'Странная ткань',
            'Плотное аномальное полотно, сотканное из 2 комков Странного мяса.',
            155, 72, 48,
            [ITEM_TAGS.ANOMALOUS, ITEM_TAGS.MATERIALS],
            () => makeSprite(144, 96, c => {
                c.strokeStyle = '#0c0e10'; c.lineWidth = 2.8; c.lineJoin = 'round';
                c.fillStyle = '#1e3740';
                c.beginPath(); c.moveTo(16, 66); c.lineTo(124, 62); c.lineTo(132, 76); c.lineTo(22, 80); c.closePath(); c.fill(); c.stroke();
                c.fillStyle = '#274954';
                c.beginPath(); c.moveTo(20, 48); c.lineTo(128, 44); c.lineTo(122, 64); c.lineTo(14, 68); c.closePath(); c.fill(); c.stroke();
                c.fillStyle = '#16a085';
                c.beginPath();
                c.moveTo(24, 24); c.quadraticCurveTo(72, 16, 122, 26);
                c.lineTo(130, 48); c.quadraticCurveTo(72, 40, 18, 50); c.closePath(); c.fill(); c.stroke();
                c.strokeStyle = '#7bed9f'; c.lineWidth = 1.8; c.setLineDash([5, 4]);
                c.beginPath(); c.moveTo(28, 34); c.quadraticCurveTo(72, 26, 118, 35); c.stroke();
                c.setLineDash([]);
            })
        ),
        cheap_fabric: makeLootItemDef(
            'Дешёвая ткань',
            'Грубая синтетическая ветошь из Переулков с потёртыми швами.',
            14, 72, 48,
            [ITEM_TAGS.MATERIALS, ITEM_TAGS.HOUSEHOLD],
            () => makeSprite(144, 96, c => drawFabricRoll(c, '#3d3935', '#5c554e', '#7a7167', '#a89f94', true))
        ),
        natural_fabric: makeLootItemDef(
            'Натуральная ткань',
            'Плотный хлопково-льняной отрез для добротной одежды и подкладок.',
            42, 72, 48,
            [ITEM_TAGS.MATERIALS, ITEM_TAGS.HOUSEHOLD],
            () => makeSprite(144, 96, c => drawFabricRoll(c, '#5c4632', '#876749', '#b58d67', '#e6cfa8', false))
        ),
        // --- Напитки Города (создаются в Диспенсере напитков) ---
        // --- Напитки Города (создаются в автомате WellCheers) ---
        drink_herbal_brew: makeLootItemDef(
            'Травяной отвар Переулков',
            'Успокаивающий настой из натуральных волокон и очищенной воды. Популярен в бедных кварталах.',
            80, 24, 48,
            [ITEM_TAGS.FOOD, ITEM_TAGS.MEDICINE],
            () => makeSprite(72, 96, c => drawSodaCan(c, '#3d5c43', '#78a86b', '#f2ece1', 'HERB', '#b8e6b0'))
        ),
        drink_alley_tonic: makeLootItemDef(
            'Синтез-тоник Переулков',
            'Дешёвый уличный энергетик на основе простейшего стимулятора. Быстро снимает усталость.',
            90, 24, 48,
            [ITEM_TAGS.FOOD, ITEM_TAGS.ENERGY],
            () => makeSprite(72, 96, c => drawSodaCan(c, '#3b281c', '#e67e22', '#fff0d4', 'TONIC', '#f39c12'))
        ),
        drink_office_raf: makeLootItemDef(
            'Бодрящий раф Офиса',
            'Крепкий тонизирующий напиток для Фиксеров на ночных дежурствах.',
            210, 24, 48,
            [ITEM_TAGS.FOOD, ITEM_TAGS.ENERGY, ITEM_TAGS.MEDICINE],
            () => makeSprite(72, 96, c => drawSodaCan(c, '#4a3525', '#5dade2', '#ffffff', 'RAF', '#a3d8ff'))
        ),
        drink_canned_experience: makeLootItemDef(
            'Консервированный опыт (N-Корп)',
            'Стерильная банка с синтезированным переживанием из уличных автоматов Района 14. Передаёт чужой вкус, эмоцию или миг.',
            265, 24, 48,
            [ITEM_TAGS.FOOD, ITEM_TAGS.LUXURY, ITEM_TAGS.ANOMALOUS],
            () => makeSprite(72, 96, c => drawSodaCan(c, '#f2f3f5', '#a82424', '#d9a73e', 'N-EXP', '#ffffff'))
        ),
        drink_shrimp_soda: makeLootItemDef(
            'Креветочная сода «WellCheers»',
            'Легендарная морская содовая в сине-оранжевой банке. Навевает шум прибоя и далёких рыболовных судов.',
            440, 24, 48,
            [ITEM_TAGS.FOOD, ITEM_TAGS.ANOMALOUS, ITEM_TAGS.EGO],
            () => makeSprite(72, 96, c => drawSodaCan(c, '#1e5f9e', '#ff7f27', '#ffffff', 'SHRIMP', '#74b9ff'))
        ),
        drink_kcorp_elixir: makeLootItemDef(
            'Ампула-эликсир «K-Корп»',
            'Элитный регенерационный напиток на базе ампулы Крыла K и чистого Энкифалина.',
            550, 24, 48,
            [ITEM_TAGS.FOOD, ITEM_TAGS.MEDICINE, ITEM_TAGS.LUXURY],
            () => makeSprite(72, 96, c => drawSodaCan(c, '#dfe6e9', '#10ac84', '#14171a', 'K-ELX', '#55efc4'))
        ),


        // =====================================================================
        // ЧИПЫ РЕЦЕПТОВ (1×1 КЛЕТКА): ДЕТАЛИ И МОДУЛЬНОЕ СНАРЯЖЕНИЕ
        // =====================================================================
        chip_part_lining: makeLootItemDef('Чип: Бронеподкладка', 'Схема [Этап 1]: базовый крой защитной подкладки (1×1). Цена у поставщиков: 400 ₳.', 50, 24, 24, [ITEM_TAGS.MODULES, ITEM_TAGS.ARMOR], () => makeSprite(48, 48, c => drawRecipeChip(c, '#4ad4f6', 'P-1'))),
        chip_part_frame: makeLootItemDef('Чип: Оружейная рама', 'Схема [Этап 1]: силовой каркас для сборки оружия (1×1). Цена у поставщиков: 550 ₳.', 65, 24, 24, [ITEM_TAGS.MODULES, ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(48, 48, c => drawRecipeChip(c, '#ffb44c', 'P-2'))),
        chip_part_core: makeLootItemDef('Чип: Баллистический затвор', 'Схема [Этап 1]: ударно-спусковой узел для огнестрела (1×1). Цена у поставщиков: 800 ₳.', 90, 24, 24, [ITEM_TAGS.MODULES, ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(48, 48, c => drawRecipeChip(c, '#ff6b81', 'P-3'))),

        chip_fixer_suit_low: makeLootItemDef('Чип: Плащ Фиксера (Базовый)', 'Схема [Этап 2 • Низ]: стандартный плащ Фиксера (1×1). Цена у поставщиков: 450 ₳.', 55, 24, 24, [ITEM_TAGS.MODULES, ITEM_TAGS.ARMOR], () => makeSprite(48, 48, c => drawRecipeChip(c, '#747d8c', 'A-1'))),
        chip_fixer_suit_mid: makeLootItemDef('Чип: Плащ Цвай', 'Схема [Этап 2 • Сред]: модульная броня Ассоциации Цвай (1×1). Цена у поставщиков: 900 ₳.', 100, 24, 24, [ITEM_TAGS.MODULES, ITEM_TAGS.ARMOR], () => makeSprite(48, 48, c => drawRecipeChip(c, '#3c5a73', 'A-2'))),
        chip_fixer_suit_high: makeLootItemDef('Чип: Плащ Лю', 'Схема [Этап 2 • Выс]: термо-контурный плащ Ассоциации Лю (1×1). Цена у поставщиков: 1650 ₳.', 170, 24, 24, [ITEM_TAGS.MODULES, ITEM_TAGS.ARMOR, ITEM_TAGS.ANOMALOUS], () => makeSprite(48, 48, c => drawRecipeChip(c, '#b8251e', 'A-3'))),
        chip_fixer_suit_corp: makeLootItemDef('Чип: Мундир Хана', 'Схема [Этап 2 • Корп]: элитный барьерный мундир Хана (1×1). Цена у поставщиков: 2000 ₳.', 200, 24, 24, [ITEM_TAGS.MODULES, ITEM_TAGS.ARMOR, ITEM_TAGS.EGO], () => makeSprite(48, 48, c => drawRecipeChip(c, '#f2c14e', 'A-4'))),

        chip_weapon_bat: makeLootItemDef('Чип: Бита', 'Схема [Этап 2 • Низ]: тяжёлая утяжелённая бита (1×1). Цена у поставщиков: 420 ₳.', 50, 24, 24, [ITEM_TAGS.MODULES, ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(48, 48, c => drawRecipeChip(c, '#a88256', 'W-1'))),
        chip_weapon_spear: makeLootItemDef('Чип: Копьё', 'Схема [Этап 2 • Низ]: длинное колющее копьё (1×1). Цена у поставщиков: 480 ₳.', 60, 24, 24, [ITEM_TAGS.MODULES, ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(48, 48, c => drawRecipeChip(c, '#8fb1cc', 'W-2'))),
        chip_weapon_axe: makeLootItemDef('Чип: Топор', 'Схема [Этап 2 • Низ]: боевой рубящий топор (1×1). Цена у поставщиков: 540 ₳.', 65, 24, 24, [ITEM_TAGS.MODULES, ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(48, 48, c => drawRecipeChip(c, '#c9923e', 'W-3'))),
        chip_weapon_crossbow: makeLootItemDef('Чип: Арбалет', 'Схема [Этап 2 • Низ]: стрелковый арбалет (1×1). Цена у поставщиков: 700 ₳.', 80, 24, 24, [ITEM_TAGS.MODULES, ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(48, 48, c => drawRecipeChip(c, '#7f8c94', 'R-1'))),
        chip_weapon_stun_baton: makeLootItemDef('Чип: Электродубинка', 'Схема [Этап 2 • Сред]: шоковая дубинка (1×1). Цена у поставщиков: 950 ₳.', 105, 24, 24, [ITEM_TAGS.MODULES, ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(48, 48, c => drawRecipeChip(c, '#4ad4f6', 'W-4'))),
        chip_weapon_mantis: makeLootItemDef('Чип: Клинки богомола', 'Схема [Этап 2 • Сред]: парные колющие клинки (1×1). Цена у поставщиков: 1100 ₳.', 120, 24, 24, [ITEM_TAGS.MODULES, ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(48, 48, c => drawRecipeChip(c, '#ff6b81', 'W-5'))),
        chip_weapon_katana: makeLootItemDef('Чип: Катана Куракумо', 'Схема [Этап 2 • Сред]: клинок синдиката Куракумо (1×1). Цена у поставщиков: 1250 ₳.', 135, 24, 24, [ITEM_TAGS.MODULES, ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(48, 48, c => drawRecipeChip(c, '#b8251e', 'W-6'))),
        chip_weapon_rifle: makeLootItemDef('Чип: Винтовка', 'Схема [Этап 2 • Сред]: нарезная боевая винтовка (1×1). Цена у поставщиков: 1450 ₳.', 150, 24, 24, [ITEM_TAGS.MODULES, ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(48, 48, c => drawRecipeChip(c, '#ffb44c', 'R-2'))),

        chip_bolt_pack: makeLootItemDef('Чип: Арбалетные болты', 'Схема [Этап 2 • Дефицит]: кованые болты с индукционным сердечником (1×1). Цена у поставщиков: 1150 ₳.', 125, 24, 24, [ITEM_TAGS.MODULES, ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(48, 48, c => drawRecipeChip(c, '#4ad4f6', 'BLT'))),
        chip_ammo_pack: makeLootItemDef('Чип: Винтовочные патроны', 'Схема [Этап 2 • Корп.]: бронебойно-аномальные боеприпасы (1×1). Цена у поставщиков: 1800 ₳.', 185, 24, 24, [ITEM_TAGS.MODULES, ITEM_TAGS.WEAPONS_AMMO, ITEM_TAGS.ANOMALOUS], () => makeSprite(48, 48, c => drawRecipeChip(c, '#ff4757', 'AMO'))),

        // =====================================================================
        // ЭТАП 1: КРАФТОВЫЕ ДЕТАЛИ (ПРОМЕЖУТОЧНЫЕ КОМПОНЕНТЫ)
        // =====================================================================
        part_armor_lining: makeLootItemDef('Бронеподкладка [Деталь]', 'Многослойная подкладка из полимера и проволоки для пошива плащей.', 42, 48, 48, [ITEM_TAGS.MATERIALS, ITEM_TAGS.ARMOR], () => makeSprite(96, 96, c => drawJunkPile(c, '#747d8c', '#c9923e'))),
        part_weapon_frame: makeLootItemDef('Оружейная рама [Деталь]', 'Усиленный стальной каркас с проводкой для модульного оружия.', 115, 72, 48, [ITEM_TAGS.MATERIALS, ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(144, 96, c => drawMetalScrap(c, '#3c5a73', '#8ab4d9', '#2c3e50', 'alloy'))),
        part_ballistic_core: makeLootItemDef('Баллистический затвор [Деталь]', 'Прецизионный барабан и ствол высокого давления.', 175, 48, 48, [ITEM_TAGS.MATERIALS, ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(96, 96, c => drawJunkPile(c, '#3c5a73', '#dce3e8'))),


         // =====================================================================
        // ЭТАП 2: МОДУЛЬНАЯ БРОНЯ И ОРУЖИЕ (СО СВОИМИ СВОЙСТВАМИ И ЦЕНОЙ)
        // =====================================================================
        fixer_coat_low: makeLootItemDef(
            'Плащ Фиксера (Серый • Базовый)',
            '[Свойство: Карманы Офиса] Базовый защитный плащ из бронеподкладки и стальных вставок.',
            95, 72, 72,
            [ITEM_TAGS.ARMOR, ITEM_TAGS.HOUSEHOLD],
            () => makeSprite(144, 144, c => drawFixerCoat(c, '#57606f', '#747d8c', '#c9923e'))
        ),
        fixer_coat_mid: makeLootItemDef(
            'Модульный плащ Цвай (Синий)',
            '[Свойство: Кевларовый демпфер] Модульная броня Ассоциации Цвай с поглощением ударов.',
            185, 72, 72,
            [ITEM_TAGS.ARMOR],
            () => makeSprite(144, 144, c => drawFixerCoat(c, '#23354a', '#3c5a73', '#8ab4d9'))
        ),
        fixer_coat_high: makeLootItemDef(
            'Модульный плащ Лю (Багровый)',
            '[Свойство: Термо-контур E.G.O] Боевой модульный плащ с контуром рассеивания жара.',
            560, 72, 72,
            [ITEM_TAGS.ARMOR, ITEM_TAGS.ANOMALOUS],
            () => makeSprite(144, 144, c => drawFixerCoat(c, '#8c1d16', '#b8251e', '#f2c14e'))
        ),
        fixer_coat_corp: makeLootItemDef(
            'Модульный мундир Хана (Бело-золотой)',
            '[Свойство: Барьерное поле Крыла] Элитный модульный мундир высшего ранга.',
            860, 72, 72,
            [ITEM_TAGS.ARMOR, ITEM_TAGS.LUXURY, ITEM_TAGS.EGO],
            () => makeSprite(144, 144, c => drawFixerCoat(c, '#eae8e1', '#ffffff', '#d9a73e'))
        ),
        weapon_bat: makeLootItemDef('Бита', 'Армированная бита Переулков с металлической обмоткой.', 125, 96, 48, [ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(192, 96, c => drawCraftedWeapon(c, 'bat'))),
        weapon_spear: makeLootItemDef('Копьё', 'Древковое копьё со стальным гранёным наконечником.', 140, 96, 48, [ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(192, 96, c => drawCraftedWeapon(c, 'spear'))),
        weapon_axe: makeLootItemDef('Топор', 'Утяжелённый боевой топор для пробития плотной одежды.', 155, 96, 48, [ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(192, 96, c => drawCraftedWeapon(c, 'axe'))),
        weapon_crossbow: makeLootItemDef('Арбалет', 'Бесшумный механический арбалет со стальной дугой.', 250, 96, 48, [ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(192, 96, c => drawCraftedWeapon(c, 'crossbow'))),
        weapon_stun_baton: makeLootItemDef('Электродубинка', 'Дубинка с высоковольтным разрядником на ударной части.', 330, 96, 48, [ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(192, 96, c => drawCraftedWeapon(c, 'stun_baton'))),
        weapon_mantis_blades: makeLootItemDef('Клинки богомола', 'Сдвоенные выдвижные клинки для стремительных выпадов.', 385, 96, 48, [ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(192, 96, c => drawCraftedWeapon(c, 'mantis'))),
        weapon_kurokumo_katana: makeLootItemDef('Катана Куракумо', 'Изогнутый клинок в стиле клана Куракумо для глубоких разрезов.', 435, 96, 48, [ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(192, 96, c => drawCraftedWeapon(c, 'katana'))),
        weapon_rifle: makeLootItemDef('Винтовка', 'Дальнобойная нарезная винтовка с оптическим прицелом.', 680, 96, 48, [ITEM_TAGS.WEAPONS_AMMO], () => makeSprite(192, 96, c => drawCraftedWeapon(c, 'rifle'))),
        crafted_bolt_pack: makeLootItemDef(
            'Арбалетные болты (10 шт.)',
            '[Свойство: Индукционный наконечник] Дорогие утяжелённые болты для арбалетов Фиксеров.',
            420, 48, 48,
            [ITEM_TAGS.WEAPONS_AMMO],
            () => makeSprite(96, 96, drawBoltPack)
        ),
        crafted_ammo_box: makeLootItemDef(
            'Винтовочные патроны (12 шт.)',
            '[Свойство: Аномальный сердечник] Дефицитные патроны Крыльев с запредельной пробивной силой.',
            780, 48, 48,
            [ITEM_TAGS.WEAPONS_AMMO, ITEM_TAGS.ANOMALOUS],
            () => makeSprite(96, 96, drawAmmoBox)
        )

    };




    // =========================================================================
    // 6. АДАПТИВНАЯ СКОРОСТЬ ПЕРЕЛИВАНИЯ, АКТИВАЦИЯ ПО ДАБЛ-КЛИКУ И АВТОСЛИВ (0.5 СЕК)
    // =========================================================================
    const HOVER_DELAY_MS = 500;
    const DBLCLICK_WINDOW_MS = 350;

    let selectedSourceEl = null;
    let pourMenuEl = null;
    let pourHudEl = null;
    let heldBadgeEl = null;
    let activePourLoopId = null;
    let lastPourTickTs = 0;

    let lastClickEl = null;
    let lastClickTs = 0;

    let hoverTargetEl = null;
    let hoverStartTs = 0;

    function isFluidModule(el) {
        if (!el) return false;
        const defId = el.dataset.moduleDefId || '';
        return defId === 'mod-faucet-1' || defId === 'mod-drain-1' || defId === 'mod-recycler-1';
    }

    function resolveRecyclerCapsule(el) {
        if (!el) return null;
        if (el.dataset.moduleDefId === 'mod-recycler-1' && typeof el._getInsertedCapsule === 'function') {
            const cap = el._getInsertedCapsule();
            return cap ? cap.el : null;
        }
        return null;
    }

    function notifyRecyclerChanged(containerEl) {
        if (!containerEl) return;
        const slot = containerEl.closest('[data-zone$="-slot"]');
        if (!slot) return;
        const modId = slot.dataset.zone.replace(/-slot$/, '');
        const modEl = document.getElementById(modId);
        if (modEl && typeof modEl._onInsertedCapsuleChanged === 'function') {
            modEl._onInsertedCapsuleChanged();
        }
    }

    function getPourRateForPair(srcEl, dstEl) {
        const srcSt = getContainerState(srcEl);
        const dstSt = getContainerState(dstEl);
        const srcCfg = CAPSULE_SIZES[srcSt ? srcSt.sizeKey : 'small'] || CAPSULE_SIZES.small;
        const dstCfg = CAPSULE_SIZES[dstSt ? dstSt.sizeKey : 'small'] || CAPSULE_SIZES.small;
        return Math.max(srcCfg.pourRateMlPerSec, dstCfg.pourRateMlPerSec);
    }

    function ensurePourHud() {
        if (!pourHudEl) {
            pourHudEl = document.createElement('div');
            pourHudEl.id = 'loot-pour-hud';
            pourHudEl.style.cssText = `
                position: fixed;
                left: 0;
                top: 0;
                padding: 6px 10px;
                background: linear-gradient(180deg, rgba(36, 23, 16, 0.97) 0%, rgba(16, 19, 22, 0.97) 100%);
                border: 1.5px solid #c9923e;
                border-left: 4px solid #4af626;
                border-radius: 4px;
                box-shadow: 0 6px 18px rgba(0,0,0,0.92);
                font: bold 12px 'Chakra Petch', sans-serif;
                color: #ebe0c9;
                pointer-events: none;
                z-index: 20005;
                display: none;
                white-space: nowrap;
            `;
            document.body.appendChild(pourHudEl);
        }
        return pourHudEl;
    }

    function hidePourHud() {
        if (pourHudEl) {
            pourHudEl.style.display = 'none';
        }
    }

    function showPourHud(rect, title, subText, accentColor = '#4af626') {
        const hud = ensurePourHud();
        hud.style.borderLeftColor = accentColor;
        hud.innerHTML = `<div style="color:#ffb44c;font-size:12.5px;">${title}</div><div style="color:#f5ebd6;font-size:11.5px;margin-top:2px;">${subText}</div>`;
        hud.style.display = 'block';
        const hw = hud.offsetWidth || 180;
        const hh = hud.offsetHeight || 42;
        const x = Math.max(8, Math.min(window.innerWidth - hw - 8, rect.left + rect.width / 2 - hw / 2));
        const y = Math.max(8, rect.top - hh - 8);
        hud.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
    }

    function ensureHeldBadge() {
        if (!heldBadgeEl) {
            heldBadgeEl = document.createElement('div');
            heldBadgeEl.id = 'held-container-counter';
            heldBadgeEl.style.cssText = `
                position: fixed;
                left: 0;
                top: 0;
                padding: 3px 8px;
                background: rgba(18, 22, 26, 0.94);
                border: 1.5px solid #c9923e;
                border-radius: 4px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.9);
                font: bold 12px 'Share Tech Mono', monospace;
                color: #ffb44c;
                white-space: nowrap;
                pointer-events: none;
                z-index: 20001;
                display: none;
            `;
            document.body.appendChild(heldBadgeEl);
        }
        return heldBadgeEl;
    }

    function hideHeldBadge() {
        if (heldBadgeEl) {
            heldBadgeEl.style.display = 'none';
        }
    }

    function updateHeldBadge(grabbed) {
        if (!grabbed || !grabbed.isConnected || grabbed.dataset.isContainer !== '1') {
            hideHeldBadge();
            return;
        }
        const badge = ensureHeldBadge();
        const st = getContainerState(grabbed);
        const ml = st ? st.ml : Math.max(0, Math.round(Number(grabbed.dataset.liquidMl || 0)));
        const maxMl = st ? st.maxMl : Math.max(1, Math.round(Number(grabbed.dataset.maxMl || 50)));
        const liqType = st ? st.liquidType : (grabbed.dataset.liquidType || '');

        badge.textContent = `${ml}/${maxMl} мл`;
        if (ml > 0 && liqType === 'enkephalin') {
            badge.style.borderColor = '#2ecc71';
            badge.style.color = '#7bed9f';
        } else if (ml > 0 && liqType === 'water') {
            badge.style.borderColor = '#3498db';
            badge.style.color = '#74b9ff';
        } else {
            badge.style.borderColor = '#c9923e';
            badge.style.color = '#ffb44c';
        }

        badge.style.display = 'block';
        const r = grabbed.getBoundingClientRect();
        const bw = badge.offsetWidth || 64;
        const bh = badge.offsetHeight || 22;
        const x = Math.min(window.innerWidth - bw - 8, r.right + 8);
        const y = Math.max(8, Math.min(window.innerHeight - bh - 8, r.top + r.height / 2 - bh / 2));
        badge.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
    }

    function ensurePourMenu() {
        if (!pourMenuEl) {
            pourMenuEl = document.createElement('div');
            pourMenuEl.id = 'loot-pour-menu';
            pourMenuEl.style.cssText = `
                position: fixed;
                left: 0;
                top: 0;
                padding: 8px;
                background: linear-gradient(180deg, #2b1a11 0%, #14171a 100%);
                border: 2px solid #c9923e;
                border-radius: 5px;
                box-shadow: 0 10px 26px rgba(0,0,0,0.96);
                font: bold 12px 'Chakra Petch', sans-serif;
                color: #ebe0c9;
                z-index: 20010;
                display: none;
                flex-direction: column;
                gap: 6px;
                min-width: 170px;
            `;
            document.body.appendChild(pourMenuEl);
        }
        return pourMenuEl;
    }

    function closePourMenu() {
        if (pourMenuEl) {
            pourMenuEl.style.display = 'none';
            pourMenuEl.innerHTML = '';
        }
    }

    function clearSelectedSource() {
        if (selectedSourceEl) {
            selectedSourceEl.style.outline = '';
            selectedSourceEl.style.boxShadow = '';
            selectedSourceEl = null;
        }
        closePourMenu();
    }

    function selectSourceEntity(el) {
        if (!el) {
            clearSelectedSource();
            return false;
        }
        if (selectedSourceEl === el) {
            clearSelectedSource();
            return true;
        }
        if (el.dataset.isContainer === '1') {
            if (!getContainerState(el)) {
                clearSelectedSource();
                return false;
            }
        } else if (!isFluidModule(el)) {
            clearSelectedSource();
            return false;
        }

        clearSelectedSource();
        selectedSourceEl = el;
        el.style.outline = '2px solid #ffb44c';
        el.style.boxShadow = '0 0 14px rgba(255, 180, 76, 0.75)';
        if (window.BoothModules && typeof window.BoothModules.playTone === 'function') {
            window.BoothModules.playTone('click');
        }
        return true;
    }

    function renderAmountButtonsMenu(anchorEl, titleText, maxPossible, onExecute) {
        const menu = ensurePourMenu();
        menu.innerHTML = '';

        const header = document.createElement('div');
        header.style.cssText = 'color:#ffb44c;font-size:12px;border-bottom:1px solid #596269;padding-bottom:4px;display:flex;justify-content:space-between;align-items:center;gap:8px;';
        header.innerHTML = `<span>${titleText}</span>`;

        const closeBtn = document.createElement('button');
        closeBtn.textContent = '✕';
        closeBtn.style.cssText = 'background:#2d3338;border:1px solid #8a959e;color:#fff;width:18px;height:18px;border-radius:3px;font-size:10px;cursor:pointer;';
        closeBtn.addEventListener('click', ev => {
            ev.stopPropagation();
            clearSelectedSource();
        });
        header.appendChild(closeBtn);
        menu.appendChild(header);

        const btnGrid = document.createElement('div');
        btnGrid.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;';

        const presets = new Array(1, 5, 10, 25, 50, 100);
        presets.forEach(val => {
            if (val < maxPossible) {
                const b = document.createElement('button');
                b.textContent = `${val} мл`;
                b.style.cssText = 'padding:5px 4px;background:#362217;border:1px solid #c9923e;border-radius:3px;color:#ffd591;font:bold 11.5px "Chakra Petch",sans-serif;cursor:pointer;';
                b.addEventListener('click', ev => {
                    ev.stopPropagation();
                    const moved = onExecute(val);
                    if (moved > 0 && window.BoothModules && typeof window.BoothModules.playTone === 'function') {
                        window.BoothModules.playTone('drop');
                    }
                    clearSelectedSource();
                });
                btnGrid.appendChild(b);
            }
        });

        const allBtn = document.createElement('button');
        allBtn.textContent = `Всё (${maxPossible} мл)`;
        allBtn.style.cssText = 'grid-column:1 / -1;padding:5px 6px;background:#286b24;border:1px solid #c9923e;border-radius:3px;color:#e4ffe3;font:bold 11.5px "Chakra Petch",sans-serif;cursor:pointer;';
        allBtn.addEventListener('click', ev => {
            ev.stopPropagation();
            const moved = onExecute(maxPossible);
            if (moved > 0 && window.BoothModules && typeof window.BoothModules.playTone === 'function') {
                window.BoothModules.playTone('drop');
            }
            clearSelectedSource();
        });
        btnGrid.appendChild(allBtn);
        menu.appendChild(btnGrid);

        menu.style.display = 'flex';
        const r = anchorEl.getBoundingClientRect();
        const mw = menu.offsetWidth || 180;
        const mh = menu.offsetHeight || 110;
        const x = Math.max(8, Math.min(window.innerWidth - mw - 8, r.right + 8));
        const y = Math.max(8, Math.min(window.innerHeight - mh - 8, r.top));
        menu.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
    }

    function openPourChoiceMenu(srcEl, dstEl) {
        const playErr = () => {
            if (window.BoothModules && typeof window.BoothModules.playTone === 'function') {
                window.BoothModules.playTone('err');
            }
        };

        if (srcEl.dataset.moduleDefId === 'mod-faucet-1' || dstEl.dataset.moduleDefId === 'mod-faucet-1') {
            const containerEl = srcEl.dataset.isContainer === '1' ? srcEl : dstEl;
            const st = getContainerState(containerEl);
            if (!st || (st.ml > 0 && st.liquidType && st.liquidType !== 'water')) {
                playErr();
                clearSelectedSource();
                return;
            }
            const free = st.maxMl - st.ml;
            if (free <= 0) {
                playErr();
                clearSelectedSource();
                return;
            }
            renderAmountButtonsMenu(dstEl, 'НАБРАТЬ ВОДУ', free, amount => fillContainerWithLiquid(containerEl, 'water', amount));
            return;
        }

        if (srcEl.dataset.moduleDefId === 'mod-drain-1' || dstEl.dataset.moduleDefId === 'mod-drain-1') {
            const containerEl = srcEl.dataset.isContainer === '1' ? srcEl : dstEl;
            const st = getContainerState(containerEl);
            if (!st || st.ml <= 0 || !st.liquidType) {
                playErr();
                clearSelectedSource();
                return;
            }
            const liqInfo = LIQUIDS[st.liquidType];
            renderAmountButtonsMenu(dstEl, `СЛИТЬ (${liqInfo ? liqInfo.name : 'жидкость'})`, st.ml, amount => drainContainerLiquid(containerEl, amount));
            return;
        }

        const realSrc = resolveRecyclerCapsule(srcEl) || srcEl;
        const realDst = resolveRecyclerCapsule(dstEl) || dstEl;
        if ((srcEl.dataset.moduleDefId === 'mod-recycler-1' && realSrc === srcEl) ||
            (dstEl.dataset.moduleDefId === 'mod-recycler-1' && realDst === dstEl)) {
            playErr();
            clearSelectedSource();
            return;
        }

        const src = getContainerState(realSrc);
        const dst = getContainerState(realDst);
        if (!src || !dst || src.ml <= 0 || !src.liquidType) {
            playErr();
            clearSelectedSource();
            return;
        }
        if (dst.ml > 0 && dst.liquidType && dst.liquidType !== src.liquidType) {
            playErr();
            return;
        }
        const maxPossible = Math.min(src.ml, dst.maxMl - dst.ml);
        if (maxPossible <= 0) {
            playErr();
            return;
        }

        const liqInfo = LIQUIDS[src.liquidType];
        renderAmountButtonsMenu(dstEl, `ПЕРЕЛИТЬ (${liqInfo ? liqInfo.name : ''})`, maxPossible, amount => transferExactMl(realSrc, realDst, amount));
    }

    function findTargetContainerUnderPointer(grabbedEl) {
        cleanupDetachedContainers();
        const gr = grabbedEl.getBoundingClientRect();
        const px = gr.left + gr.width / 2;
        const py = gr.top + gr.height / 2;

        let best = null;
        let bestDist = Infinity;

        for (const cand of ALL_CONTAINERS) {
            if (cand === grabbedEl || !cand.isConnected) continue;
            if (cand.dataset.isContainer !== '1') continue;
            const cr = cand.getBoundingClientRect();
            if (cr.width <= 0 || cr.height <= 0) continue;

            if (px >= cr.left - 6 && px <= cr.right + 6 && py >= cr.top - 6 && py <= cr.bottom + 6) {
                const dist = Math.hypot((cr.left + cr.width / 2) - px, (cr.top + cr.height / 2) - py);
                if (dist < bestDist) {
                    bestDist = dist;
                    best = cand;
                }
            }
        }
        return best;
    }

    function stopHeldPourLoop() {
        if (activePourLoopId !== null) {
            cancelAnimationFrame(activePourLoopId);
            activePourLoopId = null;
        }
        hoverTargetEl = null;
        hoverStartTs = 0;
        hidePourHud();
        hideHeldBadge();
    }

    function startHeldPourLoop() {
        if (activePourLoopId !== null) return;
        let pourAccumulator = 0;
        lastPourTickTs = performance.now();

        function tick(now) {
            const dt = Math.min(0.12, Math.max(0.001, (now - lastPourTickTs) / 1000));
            lastPourTickTs = now;

            const grabbed = document.querySelector('.stage-prop.grabbed');
            if (!grabbed || grabbed.dataset.isContainer !== '1') {
                stopHeldPourLoop();
                return;
            }

            updateHeldBadge(grabbed);

            // Проверяем наведение тары в руке на Переработчик (работает как Кран: наливает ИЗ внутренней тары В тару в руке)
            const gr = grabbed.getBoundingClientRect();
            const px = gr.left + gr.width / 2;
            const py = gr.top + gr.height / 2;
            let hoveredRecyclerCap = null;
            document.querySelectorAll('.booth-module[data-module-def-id="mod-recycler-1"]').forEach(rec => {
                if (hoveredRecyclerCap || !rec.isConnected || typeof rec._getInsertedCapsule !== 'function') return;
                const rr = rec.getBoundingClientRect();
                if (px >= rr.left && px <= rr.right && py >= rr.top && py <= rr.bottom) {
                    const cap = rec._getInsertedCapsule();
                    if (cap && cap.el && cap.el !== grabbed) hoveredRecyclerCap = { recEl: rec, capEl: cap.el };
                }
            });

            if (hoveredRecyclerCap) {
                const { recEl, capEl } = hoveredRecyclerCap;
                if (hoverTargetEl !== capEl) {
                    hoverTargetEl = capEl;
                    hoverStartTs = now;
                    pourAccumulator = 0;
                }
                const recSt = getContainerState(capEl);
                const handSt = getContainerState(grabbed);
                const recRect = recEl.getBoundingClientRect();

                if (!recSt || recSt.ml <= 0 || !recSt.liquidType) {
                    showPourHud(recRect, 'Бак переработчика пуст', 'Внутри нет жидкости для набора', '#ff9d2e');
                    activePourLoopId = requestAnimationFrame(tick);
                    return;
                }
                if (handSt.ml > 0 && handSt.liquidType && handSt.liquidType !== recSt.liquidType) {
                    showPourHud(recRect, 'Нельзя смешивать', 'В вашей таре другая жидкость', '#ff3b30');
                    activePourLoopId = requestAnimationFrame(tick);
                    return;
                }
                if (handSt.ml >= handSt.maxMl) {
                    showPourHud(recRect, 'Ваша тара полна', `${handSt.ml} / ${handSt.maxMl} мл`, '#ff9d2e');
                    activePourLoopId = requestAnimationFrame(tick);
                    return;
                }

                const elapsed = now - hoverStartTs;
                const liqInfo = LIQUIDS[recSt.liquidType];
                if (elapsed < HOVER_DELAY_MS) {
                    const leftSec = ((HOVER_DELAY_MS - elapsed) / 1000).toFixed(1);
                    showPourHud(recRect, `Набор (${leftSec} с)...`, `${liqInfo ? liqInfo.name : 'Жидкость'}: ${handSt.ml} / ${handSt.maxMl} мл`, '#ff9d2e');
                    activePourLoopId = requestAnimationFrame(tick);
                    return;
                }

                const rate = getPourRateForPair(capEl, grabbed);
                pourAccumulator += rate * dt;
                const wholeMl = Math.floor(pourAccumulator);
                if (wholeMl >= 1) {
                    const moved = transferExactMl(capEl, grabbed, wholeMl);
                    pourAccumulator -= wholeMl;
                    if (moved > 0) updateHeldBadge(grabbed);
                }
                showPourHud(recRect, `Набор: ${liqInfo ? liqInfo.name : ''}`, `Внутри: ${recSt.ml} мл ➔ В руке: ${handSt.ml} / ${handSt.maxMl} мл`, '#4af626');
                activePourLoopId = requestAnimationFrame(tick);
                return;
            }

            const target = findTargetContainerUnderPointer(grabbed);
            if (!target) {
                hoverTargetEl = null;
                hoverStartTs = 0;
                pourAccumulator = 0;
                hidePourHud();
                activePourLoopId = requestAnimationFrame(tick);
                return;
            }

            if (target !== hoverTargetEl) {
                hoverTargetEl = target;
                hoverStartTs = now;
                pourAccumulator = 0;
            }

            const srcSt = getContainerState(grabbed);
            const dstSt = getContainerState(target);
            if (!srcSt || !dstSt || srcSt.ml <= 0 || !srcSt.liquidType) {
                hidePourHud();
                activePourLoopId = requestAnimationFrame(tick);
                return;
            }

            const targetRect = target.getBoundingClientRect();
            if (dstSt.ml > 0 && dstSt.liquidType && dstSt.liquidType !== srcSt.liquidType) {
                showPourHud(targetRect, 'Нельзя смешивать', 'В целевой капсуле другая жидкость', '#ff3b30');
                activePourLoopId = requestAnimationFrame(tick);
                return;
            }

            if (dstSt.ml >= dstSt.maxMl) {
                showPourHud(targetRect, 'Капсула полна', `${dstSt.ml} / ${dstSt.maxMl} мл`, '#ff9d2e');
                activePourLoopId = requestAnimationFrame(tick);
                return;
            }

            const elapsed = now - hoverStartTs;
            const liqInfo = LIQUIDS[srcSt.liquidType];
            if (elapsed < HOVER_DELAY_MS) {
                const leftSec = ((HOVER_DELAY_MS - elapsed) / 1000).toFixed(1);
                showPourHud(
                    targetRect,
                    `Удерживайте (${leftSec} с)...`,
                    `${liqInfo ? liqInfo.name : 'Жидкость'}: ${dstSt.ml} / ${dstSt.maxMl} мл`,
                    '#ff9d2e'
                );
                activePourLoopId = requestAnimationFrame(tick);
                return;
            }

            const rate = getPourRateForPair(grabbed, target);
            pourAccumulator += rate * dt;
            const wholeMl = Math.floor(pourAccumulator);
            if (wholeMl >= 1) {
                const moved = transferExactMl(grabbed, target, wholeMl);
                pourAccumulator -= wholeMl;
                if (moved > 0) {
                    updateHeldBadge(grabbed);
                }
            }

            showPourHud(
                targetRect,
                `Переливание: ${liqInfo ? liqInfo.name : ''}`,
                `Источник: ${srcSt.ml} мл ➔ Цель: ${dstSt.ml} / ${dstSt.maxMl} мл`,
                '#4af626'
            );

            activePourLoopId = requestAnimationFrame(tick);
        }

        activePourLoopId = requestAnimationFrame(tick);
    }

    function bindPourSystem() {
        if (window.__lootPourSystemBound) return;
        window.__lootPourSystemBound = true;

        document.addEventListener('mousedown', e => {
            if (e.button !== 0) return;
            if (e.target.closest('#loot-pour-menu')) return;
            if (document.body.classList.contains('module-edit-mode')) return;

            const prop = e.target.closest('.stage-prop');
            const mod = e.target.closest('.booth-module');
            const clickedContainer = prop && prop.dataset.isContainer === '1' ? prop : null;
            const clickedFluidMod = mod && isFluidModule(mod) ? mod : null;
            const interactiveEl = clickedContainer || clickedFluidMod;

            if (selectedSourceEl) {
                if (!selectedSourceEl.isConnected) {
                    clearSelectedSource();
                } else if (interactiveEl && interactiveEl !== selectedSourceEl) {
                    const srcIsCont = selectedSourceEl.dataset.isContainer === '1';
                    const dstIsCont = !!clickedContainer;
                    const srcIsMod = isFluidModule(selectedSourceEl);
                    const dstIsMod = !!clickedFluidMod;

                    if ((srcIsCont && (dstIsCont || dstIsMod)) || (srcIsMod && dstIsCont)) {
                        e.stopImmediatePropagation();
                        e.preventDefault();
                        openPourChoiceMenu(selectedSourceEl, interactiveEl);
                        return;
                    }
                    clearSelectedSource();
                } else if (interactiveEl !== selectedSourceEl) {
                    clearSelectedSource();
                }
            }

            if (!interactiveEl) {
                lastClickEl = null;
                lastClickTs = 0;
                return;
            }

            const now = performance.now();
            if (lastClickEl === interactiveEl && (now - lastClickTs) <= DBLCLICK_WINDOW_MS) {
                lastClickEl = null;
                lastClickTs = 0;
                e.stopImmediatePropagation();
                e.preventDefault();
                selectSourceEntity(interactiveEl);
                return;
            }

            lastClickEl = interactiveEl;
            lastClickTs = now;
            if (clickedContainer) {
                setTimeout(() => {
                    const grabbed = document.querySelector('.stage-prop.grabbed');
                    if (grabbed && grabbed.dataset.isContainer === '1') {
                        clearSelectedSource();
                        startHeldPourLoop();
                    }
                }, 0);
            }
        }, true);

        document.addEventListener('touchstart', e => {
            const prop = e.target.closest('.stage-prop');
            if (!prop || prop.dataset.isContainer !== '1') return;
            setTimeout(() => {
                const grabbed = document.querySelector('.stage-prop.grabbed');
                if (grabbed && grabbed.dataset.isContainer === '1') {
                    clearSelectedSource();
                    startHeldPourLoop();
                }
            }, 0);
        }, { capture: true, passive: true });

        window.addEventListener('mouseup', () => {
            stopHeldPourLoop();
        }, true);

        window.addEventListener('touchend', () => {
            stopHeldPourLoop();
        }, true);
    }

    // =========================================================================
    // 7. РЕГИСТРАЦИЯ ЛУТА В ЯДРЕ И ЛЕНИВОЙ ДЕБАГ-КОНСОЛИ
    // =========================================================================
    function applyDefMetadataToElement(el, def) {
        if (!el || !def) return;
        if (Array.isArray(def.tags) && def.tags.length > 0) {
            el.dataset.tags = normalizeTags(def.tags).join(',');
        }
        if (def.tipHtml) {
            el.dataset.tipHtml = def.tipHtml;
        }
        if (typeof def.basePrice === 'number') {
            el.dataset.basePrice = String(def.basePrice);
        }
    }

    function createLootElement(key, zoneId = 'counter-near', col = 0, row = 0) {
        const bm = window.BoothModules;
        const def = LOOT_ITEMS[key];
        if (!bm || !def) return null;

        bm.registerProp(key, def);
        const el = bm.spawnProp(zoneId, key, col, row);
        if (el) {
            applyDefMetadataToElement(el, def);
            if (def.isContainer) {
                initContainerState(el, def.sizeKey, def.liquidType || null, def.initialMl || 0);
            }
        }
        return el;
    }

    function getDebugEntries() {
        return Object.keys(LOOT_ITEMS).map(key => {
            const def = LOOT_ITEMS[key];
            const firstTag = def.tags && def.tags.length ? ` • ${def.tags[0]}` : '';
            return {
                id: `${key}${firstTag}`,
                title: `${def.title} (${def.basePrice} ₳)`,
                spawn: () => createLootElement(key, 'counter-near', 0, 0)
            };
        });
    }

    function registerAllLoot() {
        const bm = window.BoothModules;
        if (!bm) return;

        Object.keys(LOOT_ITEMS).forEach(key => {
            bm.registerProp(key, LOOT_ITEMS[key]);
        });

        if (typeof bm.registerDebugProvider === 'function') {
            bm.registerDebugProvider('loot', getDebugEntries);
        }

        if (!bm.__lootWrappedSpawn) {
            bm.__lootWrappedSpawn = true;
            const origSpawn = bm.spawnProp;
            bm.spawnProp = function (zId, k, col, row) {
                if (LOOT_ITEMS[k]) {
                    bm.registerProp(k, LOOT_ITEMS[k]);
                }
                const el = origSpawn.apply(this, arguments);
                const def = LOOT_ITEMS[k];
                if (el && def) {
                    applyDefMetadataToElement(el, def);
                    if (def.isContainer && el.dataset.isContainer !== '1') {
                        initContainerState(el, def.sizeKey, def.liquidType || null, def.initialMl || 0);
                    }
                    setItemPriceModifier(el, 15);
                }
                return el;
            };
        }

        bindPourSystem();
    }

    registerAllLoot();
    window.addEventListener('DOMContentLoaded', registerAllLoot);
    window.addEventListener('load', registerAllLoot);

    return {
        tags: ITEM_TAGS,
        tagStyles: TAG_STYLES,
        allTags: ALL_TAG_LIST,
        liquids: LIQUIDS,
        capsuleSizes: CAPSULE_SIZES,
        items: LOOT_ITEMS,
        materialStats: MATERIAL_STATS,
        itemStats: ITEM_COMBAT_STATS,
        chipShopPrices: CHIP_SHOP_PRICES,
        materialStats: MATERIAL_STATS,
        registerAllLoot,
        createLootElement,
        initContainerState,
        getContainerState,
        getElementTags,
        hasElementTag,
        getTagStyle,
        formatTagsHtml,
        buildTooltipHtml,
        transferExactMl,
        fillContainerWithLiquid,
        drainContainerLiquid,
        calculateElementPrice,
        setItemPriceModifier,
        refreshElementTooltip
    };
})();
