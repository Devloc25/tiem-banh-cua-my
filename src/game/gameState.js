import {
  CHEFS,
  CUSTOMER_TYPES,
  VIP_CUSTOMER,
  MENU_ITEMS,
  DAYS,
  SHOP_UPGRADES,
  SHOP_DECOR,
} from './recipes.js';

const STORAGE_KEY = 'momos_pink_cafe_save_v1';

export class GameState {
  constructor() {
    this.save = this.loadSave();
    this.selectedDay = 1;

    // Live day state
    this.running = false;
    this.paused = false;
    this.dayConfig = DAYS[0];
    this.timeLeft = 75;
    this.score = 0;
    this.dayCoins = 0;
    this.servedCount = 0;
    this.combo = 0;
    this.maxCombo = 1;
    this.nextCustomerId = 1;
    this.spawnCooldown = 1.2;

    this.customers = []; // { id, slot, type, name, vip, items: [{ id, delivered }], patience, maxPatience }
    this.tray = [null, null]; // { id, perfect } | null
    this.cookingFocus = false;

    this.stations = this.createInitialStations();
  }

  createInitialStations() {
    return {
      boba: { state: 'idle', flavor: null, progress: 0, duration: 1.15, readyItem: null },
      cupcake: { state: 'idle', progress: 0, duration: 1.4, readyItem: null },
      pancake: { state: 'idle', progress: 0, duration: 1.5, readyItem: null },
      macaron: { state: 'idle', pieces: [], readyItem: null },
    };
  }

  loadSave() {
    const defaults = {
      coins: 30,
      selectedChef: 'chibi',
      unlockedDay: 1,
      dayStars: {},
      upgrades: [],
      decor: [],
      soundEnabled: true,
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return { ...defaults, ...parsed };
    } catch {
      return defaults;
    }
  }

  persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.save));
    } catch {
      // Ignore storage quota errors
    }
  }

  hasUpgrade(id) {
    return this.save.upgrades.includes(id);
  }

  hasDecor(id) {
    return this.save.decor.includes(id);
  }

  setChef(chefId) {
    if (!CHEFS.some((c) => c.id === chefId)) return;
    this.save.selectedChef = chefId;
    this.persist();
  }

  isDayUnlocked(dayNum) {
    const cfg = DAYS.find((d) => d.day === dayNum);
    if (!cfg) return false;
    if (cfg.isEndless) return true; // Cozy Endless always accessible to explore all 4 foods!
    return dayNum <= this.save.unlockedDay;
  }

  buyShopItem(kind, itemId) {
    const list = kind === 'upgrade' ? SHOP_UPGRADES : SHOP_DECOR;
    const item = list.find((x) => x.id === itemId);
    if (!item) return { ok: false, reason: 'not_found' };
    const bag = kind === 'upgrade' ? this.save.upgrades : this.save.decor;
    if (bag.includes(itemId)) return { ok: false, reason: 'owned' };
    if (this.save.coins < item.price) return { ok: false, reason: 'no_coins' };
    this.save.coins -= item.price;
    bag.push(itemId);
    this.persist();
    return { ok: true, item };
  }

  startDay(dayNum) {
    const cfg = DAYS.find((d) => d.day === dayNum) || DAYS[0];
    this.selectedDay = cfg.day;
    this.dayConfig = cfg;
    this.running = true;
    this.paused = false;
    this.timeLeft = cfg.duration;
    this.score = 0;
    this.dayCoins = 0;
    this.servedCount = 0;
    this.combo = 0;
    this.maxCombo = 1;
    this.customers = [];
    this.tray = [null, null];
    this.cookingFocus = false;
    this.stations = this.createInitialStations();
    this.spawnCooldown = 0.8;
  }

  getCookSpeedMultiplier() {
    return this.hasUpgrade('fast_cook') ? 0.65 : 1.0;
  }

  getPatienceMultiplier() {
    return this.hasUpgrade('cozy_music') ? 1.3 : 1.0;
  }

  // Place finished item on first free tray slot
  hasTraySpace() {
    return this.tray.some((s) => s === null);
  }

  addToTray(itemId, perfect = false) {
    const idx = this.tray.findIndex((s) => s === null);
    if (idx === -1) return false;
    this.tray[idx] = { id: itemId, perfect: !!perfect };
    return true;
  }

  trayHasItem(itemId) {
    return this.tray.some((slot) => slot && slot.id === itemId);
  }

  clearTraySlot(slotIdx) {
    if (slotIdx < 0 || slotIdx >= this.tray.length) return false;
    if (!this.tray[slotIdx]) return false;
    this.tray[slotIdx] = null;
    return true;
  }

  // Station interactions
  interactStation(stationId, action) {
    if (!this.running || this.paused) return { changed: false };
    if (!this.dayConfig.unlockedStations.includes(stationId)) {
      return { changed: false, event: 'locked' };
    }
    const st = this.stations[stationId];

    // If station holds a finished item waiting for tray space
    if (st.readyItem && action === 'collect') {
      if (this.addToTray(st.readyItem)) {
        const picked = st.readyItem;
        st.readyItem = null;
        st.state = 'idle';
        st.progress = 0;
        if (stationId === 'macaron') st.pieces = [];
        return { changed: true, event: 'collected', itemId: picked };
      }
      return { changed: false, event: 'tray_full' };
    }

    if (stationId === 'boba') {
      if (action === 'cup' && st.state === 'idle') {
        st.state = 'cup_ready';
        return { changed: true, event: 'pop' };
      }
      if ((action === 'boba_pink' || action === 'boba_matcha') && st.state === 'cup_ready') {
        st.state = 'pouring';
        st.flavor = action;
        st.progress = 0;
        st.duration = 1.15 * this.getCookSpeedMultiplier();
        return { changed: true, event: 'pour' };
      }
    }

    if (stationId === 'cupcake') {
      if (action === 'bake' && st.state === 'idle') {
        st.state = 'baking';
        st.progress = 0;
        st.duration = 1.4 * this.getCookSpeedMultiplier();
        return { changed: true, event: 'sizzle' };
      }
      if (action === 'frost' && st.state === 'baked') {
        if (this.addToTray('cupcake')) {
          st.state = 'idle';
          st.progress = 0;
          return { changed: true, event: 'completed', itemId: 'cupcake' };
        }
        st.readyItem = 'cupcake';
        st.state = 'ready';
        return { changed: true, event: 'tray_full' };
      }
    }

    if (stationId === 'pancake') {
      if (action === 'grill' && st.state === 'idle') {
        st.state = 'grilling';
        st.progress = 0;
        st.duration = 1.5 * this.getCookSpeedMultiplier();
        return { changed: true, event: 'sizzle' };
      }
      if (action === 'top' && st.state === 'grilled') {
        if (this.addToTray('pancake')) {
          st.state = 'idle';
          st.progress = 0;
          return { changed: true, event: 'completed', itemId: 'pancake' };
        }
        st.readyItem = 'pancake';
        st.state = 'ready';
        return { changed: true, event: 'tray_full' };
      }
    }

    if (stationId === 'macaron') {
      if (['pink', 'yellow', 'mint'].includes(action) && st.state === 'idle') {
        if (st.pieces.length < 3) {
          st.pieces.push(action);
          if (st.pieces.length === 3) {
            if (this.addToTray('macaron')) {
              st.pieces = [];
              return { changed: true, event: 'completed', itemId: 'macaron' };
            }
            st.readyItem = 'macaron';
            st.state = 'ready';
            return { changed: true, event: 'tray_full' };
          }
          return { changed: true, event: 'pop' };
        }
      }
    }

    return { changed: false };
  }

  // Update cooking timers, day clock, and customer patience
  tick(dt) {
    if (!this.running || this.paused) return [];
    const events = [];

    // 1. Day timer
    if (!this.dayConfig.isEndless) {
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (this.timeLeft <= 0) {
        this.finishDay();
        events.push({ type: 'day_complete', stars: this.getCurrentStars() });
        return events;
      }
    }

    // 2. Station progress
    const boba = this.stations.boba;
    if (boba.state === 'pouring') {
      boba.progress += dt / boba.duration;
      if (boba.progress >= 1) {
        boba.progress = 1;
        const item = boba.flavor;
        if (this.addToTray(item)) {
          boba.state = 'idle';
          boba.flavor = null;
          boba.progress = 0;
          events.push({ type: 'station_done', station: 'boba', itemId: item, autoPlaced: true });
        } else {
          boba.state = 'ready';
          boba.readyItem = item;
          events.push({ type: 'station_done', station: 'boba', itemId: item, autoPlaced: false });
        }
      }
    }

    const cup = this.stations.cupcake;
    if (cup.state === 'baking') {
      cup.progress += dt / cup.duration;
      if (cup.progress >= 1) {
        cup.progress = 1;
        cup.state = 'baked';
        events.push({ type: 'station_step_ready', station: 'cupcake' });
      }
    }

    const pan = this.stations.pancake;
    if (pan.state === 'grilling') {
      pan.progress += dt / pan.duration;
      if (pan.progress >= 1) {
        pan.progress = 1;
        pan.state = 'grilled';
        events.push({ type: 'station_step_ready', station: 'pancake' });
      }
    }

    // 3. Spawn customers gently
    this.spawnCooldown -= dt;
    if (this.spawnCooldown <= 0 && this.customers.length < this.dayConfig.maxCustomers) {
      const freeSlots = [0, 1, 2].filter((s) => !this.customers.some((c) => c.slot === s));
      if (freeSlots.length > 0) {
        const slot = freeSlots[Math.floor(Math.random() * freeSlots.length)];
        const cust = this.createCustomer(slot);
        this.customers.push(cust);
        events.push({ type: 'customer_arrived', customer: cust });
        this.spawnCooldown = this.dayConfig.spawnInterval * (0.85 + Math.random() * 0.35);
      }
    }

    // 4. Customer patience (gentle, and 50% slower while player is actively cooking a mini-game!)
    const patienceRate = this.cookingFocus ? 0.5 : 1.0;
    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];
      c.patience -= dt * patienceRate;
      if (c.patience <= 0) {
        this.customers.splice(i, 1);
        this.combo = 0;
        events.push({ type: 'customer_left', customer: c });
      }
    }

    return events;
  }

  createCustomer(slot) {
    const vipBonus = this.hasDecor('lucky_cat') ? 0.12 : 0;
    const isVip = Math.random() < this.dayConfig.vipChance + vipBonus;
    const template = isVip
      ? VIP_CUSTOMER
      : CUSTOMER_TYPES[Math.floor(Math.random() * CUSTOMER_TYPES.length)];

    const pool = this.dayConfig.availableItems;
    const itemCount = (isVip || Math.random() < this.dayConfig.twoItemChance) ? 2 : 1;
    const items = [];
    for (let i = 0; i < itemCount; i++) {
      const pick = pool[Math.floor(Math.random() * pool.length)];
      items.push({ id: pick, delivered: false });
    }

    const maxPatience =
      (this.dayConfig.patienceBase + (itemCount === 2 ? 12 : 0)) * this.getPatienceMultiplier();

    return {
      id: this.nextCustomerId++,
      slot,
      type: template.id,
      name: template.name,
      vip: isVip,
      items,
      patience: maxPatience,
      maxPatience,
    };
  }

  serveCustomer(customerId) {
    if (!this.running || this.paused) return { ok: false };
    const cIdx = this.customers.findIndex((c) => c.id === customerId);
    if (cIdx === -1) return { ok: false };
    const cust = this.customers[cIdx];

    // Find first undelivered order item present on tray
    let matchedOrder = null;
    let matchedTrayIdx = -1;
    for (const order of cust.items) {
      if (order.delivered) continue;
      const tIdx = this.tray.findIndex((t) => t && t.id === order.id);
      if (tIdx !== -1) {
        matchedOrder = order;
        matchedTrayIdx = tIdx;
        break;
      }
    }

    if (!matchedOrder) {
      const needed = cust.items.find((o) => !o.delivered);
      return { ok: false, reason: 'no_match', neededId: needed?.id };
    }

    // Deliver item!
    const deliveredTrayItem = this.tray[matchedTrayIdx];
    this.tray[matchedTrayIdx] = null;
    matchedOrder.delivered = true;
    matchedOrder.perfect = !!deliveredTrayItem?.perfect;

    const allDone = cust.items.every((o) => o.delivered);
    if (!allDone) {
      // Gentle patience refresh for partial delivery
      cust.patience = Math.min(cust.maxPatience, cust.patience + cust.maxPatience * 0.28);
      return {
        ok: true,
        completedOrder: false,
        customer: cust,
        itemId: matchedOrder.id,
        perfect: matchedOrder.perfect,
      };
    }

    // Full order completed!
    const moodRatio = cust.patience / cust.maxPatience;
    if (moodRatio >= 0.42) {
      this.combo += 1;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    } else {
      this.combo = 1;
    }

    const baseCoins = cust.items.reduce(
      (sum, o) => sum + Math.round(MENU_ITEMS[o.id].price * (o.perfect ? 1.2 : 1)),
      0
    );
    const baseScore = cust.items.reduce(
      (sum, o) => sum + Math.round(MENU_ITEMS[o.id].score * (o.perfect ? 1.2 : 1)),
      0
    );
    const hasPerfect = cust.items.some((o) => o.perfect);
    const vipMult = cust.vip ? 2 : 1;
    const comboBonusMult = 1 + Math.min(this.combo - 1, 5) * (this.hasUpgrade('combo_charm') ? 0.35 : 0.2);

    const earnedCoins = Math.round(baseCoins * vipMult * comboBonusMult);
    const earnedScore = Math.round(baseScore * vipMult * (1 + Math.min(this.combo - 1, 5) * 0.25));

    this.dayCoins += earnedCoins;
    this.save.coins += earnedCoins;
    this.score += earnedScore;
    this.servedCount += 1;
    this.persist();

    this.customers.splice(cIdx, 1);

    return {
      ok: true,
      completedOrder: true,
      customer: cust,
      earnedCoins,
      earnedScore,
      combo: this.combo,
      hasPerfect,
    };
  }

  getCurrentStars() {
    const [s1, s2, s3] = this.dayConfig.starThresholds;
    if (this.score >= s3) return 3;
    if (this.score >= s2) return 2;
    if (this.score >= s1) return 1;
    return 0;
  }

  finishDay() {
    this.running = false;
    const stars = this.getCurrentStars();
    const prev = this.save.dayStars[this.dayConfig.day] || 0;
    if (stars > prev) {
      this.save.dayStars[this.dayConfig.day] = stars;
    }
    // Cozy friendly progression: unlock next day if >= 1 star (or served >= 2 customers)
    if (!this.dayConfig.isEndless && (stars >= 1 || this.servedCount >= 2)) {
      const nextDay = Math.min(5, this.dayConfig.day + 1);
      if (nextDay > this.save.unlockedDay) {
        this.save.unlockedDay = nextDay;
      }
    }
    this.persist();
  }
}
