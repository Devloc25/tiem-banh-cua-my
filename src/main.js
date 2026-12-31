import './style.css';
import { CafeScene3D } from './game/scene3d.js';
import { GameState } from './game/gameState.js';
import { CookingWorkbench } from './game/cookingMinigame.js';
import { sound } from './game/sound.js';
import { CHEFS, DAYS, MENU_ITEMS, SHOP_UPGRADES, SHOP_DECOR } from './game/recipes.js';

const state = new GameState();
sound.enabled = state.save.soundEnabled !== false;

const canvas = document.getElementById('game-canvas');
const scene3d = new CafeScene3D(canvas, {
  onChefClick: () => {
    sound.playServe(2);
    const activeChef = CHEFS.find((c) => c.id === state.save.selectedChef) || CHEFS[0];
    spawnFloatingText(window.innerWidth * 0.5, window.innerHeight * 0.36, `💕 Xin chào ${activeChef.name}!`);
  },
  onCustomerClick: (customerId) => {
    handleServeCustomer(customerId);
  },
  onStationClick: (stationId) => {
    openCookingStation(stationId);
  },
});

// Apply initial saved chef & 3D decor
scene3d.setChef(state.save.selectedChef);
scene3d.applyDecor(state.save.decor);
scene3d.setMode('menu');

// DOM References
const screenMenu = document.getElementById('screen-menu');
const screenPlay = document.getElementById('screen-play');
const bubblesLayer = document.getElementById('customer-bubbles');
const fxLayer = document.getElementById('floating-fx');
const tipBanner = document.getElementById('tip-banner');
const kitchenDock = document.querySelector('.kitchen-dock');
let openStationTimer = null;

const modalSummary = document.getElementById('modal-summary');
const modalShop = document.getElementById('modal-shop');
const modalPause = document.getElementById('modal-pause');

function exitStationVisuals() {
  if (openStationTimer) {
    clearTimeout(openStationTimer);
    openStationTimer = null;
  }
  state.cookingFocus = false;
  scene3d.focusStation(null);
  bubblesLayer.classList.remove('station-dim');
  kitchenDock.classList.remove('in-station');
}

// Interactive hands-on cooking workbench
const workbench = new CookingWorkbench(
  {
    panel: document.getElementById('cooking-workbench'),
    title: document.getElementById('wb-title'),
    stepPill: document.getElementById('wb-step-pill'),
    instruction: document.getElementById('wb-instruction'),
    canvas: document.getElementById('wb-canvas'),
    controls: document.getElementById('wb-controls'),
    closeBtn: document.getElementById('wb-close'),
  },
  {
    onComplete: (itemId, isPerfect) => {
      exitStationVisuals();
      if (state.addToTray(itemId, isPerfect)) {
        const item = MENU_ITEMS[itemId];
        scene3d.triggerChefHappy(0.95);
        spawnFloatingText(
          window.innerWidth * 0.5,
          window.innerHeight * 0.52,
          isPerfect ? `✨ ${item.emoji} Siêu Ngon! (+20% xu)` : `🎀 ${item.emoji} Đã lên khay!`,
          isPerfect ? '#D98200' : '#E55C8A'
        );
        renderTray();
        renderStations();
      }
    },
    onAction: (payload) => {
      scene3d.syncChefAction(payload);
    },
    onClose: () => {
      exitStationVisuals();
    },
  }
);

// Track bubble DOM nodes by customerId for smooth 60fps positioning
const bubbleElements = new Map();

// Active drag-to-serve state from serving tray onto 3D customers / bubbles
let trayDrag = null; // { slotIdx, itemId, perfect, ghostEl, hoveredCustomerId }

function syncSoundIcons() {
  const icon = sound.enabled ? '🎵' : '🔇';
  document.getElementById('btn-sound-menu').textContent = icon;
  document.getElementById('btn-sound-play').textContent = icon;
}

function toggleSound() {
  const on = sound.toggle();
  state.save.soundEnabled = on;
  state.persist();
  syncSoundIcons();
  if (on) sound.playPop(1.2);
}

// ---------- FLOATING FX ----------
function spawnFloatingText(x, y, text, color = '#E55C8A') {
  const el = document.createElement('div');
  el.className = 'fx-float';
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.color = color;
  fxLayer.appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

// ---------- MENU RENDERING ----------
function renderMenu() {
  document.querySelector('#menu-coins span').textContent = state.save.coins;

  // Chef cards
  const chefBox = document.getElementById('chef-selector');
  chefBox.innerHTML = CHEFS.map((c) => {
    const sel = c.id === state.save.selectedChef ? 'selected' : '';
    return `
      <button class="chef-card ${sel}" data-chef="${c.id}">
        <span class="chef-emoji">${c.emoji}</span>
        <div class="chef-name">${c.name}</div>
        <div class="chef-role">${c.role}</div>
      </button>
    `;
  }).join('');

  chefBox.querySelectorAll('.chef-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.ensureContext();
      sound.startBgm();
      sound.playPop(1.15);
      const id = btn.dataset.chef;
      state.setChef(id);
      scene3d.setChef(id);
      renderMenu();
    });
  });

  const activeChef = CHEFS.find((c) => c.id === state.save.selectedChef) || CHEFS[0];
  document.getElementById('chef-tagline').textContent = `${activeChef.emoji} ${activeChef.name}: ${activeChef.tagline}`;

  // Day selector pills
  const dayBox = document.getElementById('day-selector');
  dayBox.innerHTML = DAYS.map((d) => {
    const unlocked = state.isDayUnlocked(d.day);
    const sel = d.day === state.selectedDay ? 'selected' : '';
    const stars = state.save.dayStars[d.day] || 0;
    const starStr = d.isEndless
      ? '☕ Tự do'
      : unlocked
        ? '⭐'.repeat(stars) + '☆'.repeat(3 - stars)
        : '🔒';
    return `
      <button class="day-pill ${sel} ${unlocked ? '' : 'locked'}" data-day="${d.day}" ${unlocked ? '' : 'disabled'}>
        <span>${d.isEndless ? '♾️ Thư giãn' : `Ngày ${d.day}`}</span>
        <span class="day-pill-stars">${starStr}</span>
      </button>
    `;
  }).join('');

  dayBox.querySelectorAll('.day-pill:not(:disabled)').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.playPop(1.05);
      state.selectedDay = Number(btn.dataset.day);
      renderMenu();
    });
  });

  const cfg = DAYS.find((d) => d.day === state.selectedDay) || DAYS[0];
  document.getElementById('day-description').textContent = `${cfg.title} — ${cfg.description}`;
  document.getElementById('btn-start-day').textContent = cfg.isEndless
    ? '☕ Vào Chế Độ Thư Giãn!'
    : `✨ Mở Quán Ngày ${cfg.day}!`;
}

// ---------- SHOP MODAL ----------
function renderShop() {
  document.querySelector('#shop-coins span').textContent = state.save.coins;
  document.querySelector('#menu-coins span').textContent = state.save.coins;

  const renderList = (containerId, list, kind) => {
    const el = document.getElementById(containerId);
    el.innerHTML = list.map((item) => {
      const owned = kind === 'upgrade' ? state.hasUpgrade(item.id) : state.hasDecor(item.id);
      const canAfford = state.save.coins >= item.price;
      return `
        <div class="shop-item">
          <div class="shop-item-info">
            <span class="shop-item-icon">${item.icon}</span>
            <div>
              <div class="shop-item-name">${item.name}</div>
              <div class="shop-item-desc">${item.desc}</div>
            </div>
          </div>
          <button class="shop-buy-btn ${owned ? 'owned' : ''}"
                  data-kind="${kind}" data-id="${item.id}"
                  ${owned || !canAfford ? 'disabled' : ''}>
            ${owned ? '✓ Đã có' : `❤️ ${item.price}`}
          </button>
        </div>
      `;
    }).join('');

    el.querySelectorAll('.shop-buy-btn:not(.owned)').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = state.buyShopItem(btn.dataset.kind, btn.dataset.id);
        if (res.ok) {
          sound.playBuy();
          scene3d.applyDecor(state.save.decor);
          scene3d.triggerChefHappy(1.3);
          renderShop();
          renderMenu();
        }
      });
    });
  };

  renderList('shop-upgrades', SHOP_UPGRADES, 'upgrade');
  renderList('shop-decor', SHOP_DECOR, 'decor');
}

function openShop() {
  sound.playPop(1.1);
  renderShop();
  modalShop.classList.remove('hidden');
}

function closeShop() {
  sound.playPop(0.95);
  modalShop.classList.add('hidden');
}

// ---------- GAMEPLAY START / EXIT ----------
function startSelectedDay(dayNum = state.selectedDay) {
  sound.ensureContext();
  sound.startBgm();
  sound.playBuy();

  modalSummary.classList.add('hidden');
  modalPause.classList.add('hidden');
  modalShop.classList.add('hidden');
  workbench.close();
  screenMenu.classList.add('hidden');
  screenPlay.classList.remove('hidden');

  clearAllBubbles();
  scene3d.clearCustomers();
  scene3d.setMode('play');
  scene3d.applyDecor(state.save.decor);

  state.startDay(dayNum);
  scene3d.syncUnlockedStations3D(state.dayConfig.unlockedStations);
  exitStationVisuals();
  renderHud();
  renderTray();
  renderStations();
  updateTipBanner();
}

function goToMenu() {
  state.running = false;
  state.paused = false;
  workbench.close();
  modalSummary.classList.add('hidden');
  modalPause.classList.add('hidden');
  screenPlay.classList.add('hidden');
  screenMenu.classList.remove('hidden');
  clearAllBubbles();
  scene3d.setMode('menu');
  scene3d.setChef(state.save.selectedChef);
  scene3d.applyDecor(state.save.decor);
  renderMenu();
}

// ---------- HUD & TRAY & STATIONS ----------
function updateTipBanner() {
  if (state.dayConfig.day === 1 && state.servedCount === 0) {
    tipBanner.textContent = '💡 Mẹo: Bấm "🧋 Pha Trà Sữa" bên dưới để múc trân châu, rót trà & lắc ly giao khách nhé!';
    tipBanner.classList.remove('hidden');
  } else {
    tipBanner.classList.add('hidden');
  }
}

function renderHud() {
  document.getElementById('hud-day').textContent = state.dayConfig.isEndless
    ? '♾️ Thư Giãn'
    : `🌸 Ngày ${state.dayConfig.day}`;
  document.querySelector('#hud-coins span').textContent = state.save.coins;
  document.querySelector('#hud-score span').textContent = state.score;

  const comboEl = document.getElementById('hud-combo');
  if (state.combo >= 2) {
    comboEl.textContent = `✨ COMBO x${state.combo}`;
    comboEl.classList.remove('hidden');
  } else {
    comboEl.classList.add('hidden');
  }

  const maxTarget = state.dayConfig.starThresholds[2];
  const pct = Math.min(100, (state.score / maxTarget) * 100);
  document.getElementById('hud-star-fill').style.width = `${pct}%`;
  const stars = state.getCurrentStars();
  document.getElementById('hud-stars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);

  const timerEl = document.getElementById('hud-timer');
  if (state.dayConfig.isEndless) {
    timerEl.textContent = '☕ Tự do';
  } else {
    const secs = Math.ceil(state.timeLeft);
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    timerEl.textContent = `⏱ ${m}:${s}`;
  }
}

function renderTray() {
  const slotsEl = document.getElementById('tray-slots');
  slotsEl.innerHTML = state.tray.map((slot, idx) => {
    if (!slot) {
      return `<div class="tray-slot empty" data-slot="${idx}"><span>Ô ${idx + 1}: Trống</span></div>`;
    }
    const item = MENU_ITEMS[slot.id];
    const starBadge = slot.perfect ? ' ✨' : '';
    return `
      <div class="tray-slot filled ${slot.perfect ? 'perfect' : ''}" data-slot="${idx}">
        <span>${item.emoji} ${item.shortName}${starBadge}</span>
        <button class="tray-trash-btn" data-clear="${idx}" title="Bỏ món này">🗑️</button>
      </div>
    `;
  }).join('');

  slotsEl.querySelectorAll('[data-clear]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = Number(btn.dataset.clear);
      if (state.clearTraySlot(idx)) {
        sound.playSoftError();
        renderTray();
        renderStations();
      }
    });
  });

  // Allow dragging a finished dish directly from the Serving Tray onto any 3D customer or bubble!
  slotsEl.querySelectorAll('.tray-slot.filled').forEach((slotEl) => {
    slotEl.addEventListener('pointerdown', (e) => {
      if (e.target.closest('[data-clear]')) return;
      const idx = Number(slotEl.dataset.slot);
      const slot = state.tray[idx];
      if (!slot || !state.running || state.paused) return;
      e.preventDefault();
      const item = MENU_ITEMS[slot.id];
      const ghost = document.createElement('div');
      ghost.className = 'tray-drag-ghost';
      ghost.textContent = `${item.emoji} ${item.shortName}${slot.perfect ? ' ✨' : ''}`;
      ghost.style.left = `${e.clientX}px`;
      ghost.style.top = `${e.clientY}px`;
      document.body.appendChild(ghost);
      slotEl.classList.add('dragging-source');
      sound.playPop(1.1);
      trayDrag = {
        slotIdx: idx,
        itemId: slot.id,
        perfect: slot.perfect,
        slotEl,
        ghostEl: ghost,
        hoveredCustomerId: null,
      };
    });
  });

  const hasFood = state.tray.some(Boolean);
  document.getElementById('tray-hint').textContent = hasFood
    ? '🖐️ KÉO món từ khay thả vào khách (hoặc bấm vào bong bóng) để giao!'
    : 'Bấm vào một trạm bếp bên dưới để tự tay kéo thả pha chế & nấu ăn nhé!';

  // Sync 3D miniature dishes on counter!
  scene3d.updateTrayVisuals(state.tray);
  syncCustomerBubbles();
}

function findCustomerAtScreenPoint(clientX, clientY) {
  // 1. Check order bubble hitboxes first
  for (const [id, rec] of bubbleElements.entries()) {
    const r = rec.el.getBoundingClientRect();
    if (clientX >= r.left - 18 && clientX <= r.right + 18 && clientY >= r.top - 18 && clientY <= r.bottom + 36) {
      return id;
    }
  }
  // 2. Check proximity to 3D customer bodies below their bubbles
  let bestId = null;
  let bestDist = 115;
  state.customers.forEach((cust) => {
    const pos = scene3d.getCustomerScreenPosition(cust.id);
    if (!pos) return;
    const bodyY = pos.y + 85;
    const dist = Math.hypot(clientX - pos.x, clientY - bodyY);
    if (dist < bestDist) {
      bestDist = dist;
      bestId = cust.id;
    }
  });
  return bestId;
}

window.addEventListener('pointermove', (e) => {
  if (!trayDrag) return;
  trayDrag.ghostEl.style.left = `${e.clientX}px`;
  trayDrag.ghostEl.style.top = `${e.clientY}px`;
  const hitId = findCustomerAtScreenPoint(e.clientX, e.clientY);
  if (trayDrag.hoveredCustomerId !== hitId) {
    if (trayDrag.hoveredCustomerId != null) {
      bubbleElements.get(trayDrag.hoveredCustomerId)?.el.classList.remove('drag-hover');
    }
    trayDrag.hoveredCustomerId = hitId;
    if (hitId != null) {
      bubbleElements.get(hitId)?.el.classList.add('drag-hover');
    }
  }
});

window.addEventListener('pointerup', (e) => {
  if (!trayDrag) return;
  const drag = trayDrag;
  trayDrag = null;
  drag.ghostEl.remove();
  drag.slotEl.classList.remove('dragging-source');
  if (drag.hoveredCustomerId != null) {
    bubbleElements.get(drag.hoveredCustomerId)?.el.classList.remove('drag-hover');
  }
  const hitId = findCustomerAtScreenPoint(e.clientX, e.clientY);
  if (hitId != null) {
    handleServeCustomer(hitId);
  }
});

function openCookingStation(stationId) {
  if (!state.running || state.paused || workbench.active) return;
  if (!state.dayConfig.unlockedStations.includes(stationId)) return;
  if (!state.hasTraySpace()) {
    sound.playSoftError();
    spawnFloatingText(window.innerWidth * 0.5, window.innerHeight * 0.65, '🍽️ Khay đầy 2 món! Hãy giao khách trước nhé!', '#B34D72');
    return;
  }
  // Step 1: Cinematic 3D camera swoop into the chosen station + chef hops over!
  state.cookingFocus = true;
  sound.playFlip();
  scene3d.focusStation(stationId);
  bubblesLayer.classList.add('station-dim');
  kitchenDock.classList.add('in-station');

  // Step 2: Smoothly zoom-in the themed cooking station stage as camera arrives!
  if (openStationTimer) clearTimeout(openStationTimer);
  openStationTimer = setTimeout(() => {
    openStationTimer = null;
    if (!state.running || state.paused) return;
    workbench.open(stationId, { fastMode: state.hasUpgrade('fast_cook') });
  }, 210);
}

function renderStations() {
  const grid = document.getElementById('stations-grid');
  const unlocked = state.dayConfig.unlockedStations;
  const full = !state.hasTraySpace();

  const stationDefs = [
    { id: 'boba',    icon: '🧋', name: 'Trà Sữa',  action: 'Vào pha →',  unlockDay: 1, cls: 'orb-boba' },
    { id: 'cupcake', icon: '🧁', name: 'Cupcake',  action: 'Vào nướng →', unlockDay: 2, cls: 'orb-cupcake' },
    { id: 'pancake', icon: '🥞', name: 'Pancake',  action: 'Vào chiên →', unlockDay: 3, cls: 'orb-pancake' },
    { id: 'macaron', icon: '🍬', name: 'Macaron',  action: 'Vào gói →',   unlockDay: 4, cls: 'orb-macaron' },
  ];

  grid.innerHTML = stationDefs
    .map((s) => {
      const ok = unlocked.includes(s.id);
      const subText = !ok ? `🔒 Ngày ${s.unlockDay}` : full ? 'Khay đầy' : s.action;
      return `
        <button class="station-orb ${s.cls} ${ok ? '' : 'locked'}"
                data-open-st="${s.id}"
                ${!ok || full ? 'disabled' : ''}>
          <span class="orb-icon">${s.icon}</span>
          <span class="orb-text">
            <span class="orb-name">${s.name}</span>
            <span class="orb-action">${subText}</span>
          </span>
        </button>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-open-st]').forEach((btn) => {
    btn.addEventListener('click', () => openCookingStation(btn.dataset.openSt));
  });
}

// ---------- CUSTOMER BUBBLES ----------
function clearAllBubbles() {
  bubblesLayer.innerHTML = '';
  bubbleElements.clear();
}

function handleServeCustomer(customerId) {
  const pos = scene3d.getCustomerScreenPosition(customerId) || { x: window.innerWidth / 2, y: window.innerHeight * 0.4 };
  const res = state.serveCustomer(customerId);
  if (!res.ok) {
    if (res.reason === 'no_match' && res.neededId) {
      sound.playSoftError();
      const item = MENU_ITEMS[res.neededId];
      spawnFloatingText(pos.x, pos.y - 20, `Cần: ${item.emoji} ${item.shortName}`, '#946A78');
    }
    return;
  }

  renderTray();
  renderStations();
  renderHud();
  updateTipBanner();

  if (!res.completedOrder) {
    sound.playTing();
    scene3d.celebrateCustomer(customerId);
    spawnFloatingText(pos.x, pos.y - 24, '💕 Tuyệt vời! Còn 1 món nữa!', '#218562');
    return;
  }

  // Full order complete!
  sound.playServe(res.combo);
  scene3d.triggerChefHappy(1.1);
  scene3d.removeCustomer(customerId, true);
  removeCustomerBubble(customerId);

  const comboTxt = res.combo >= 2 ? ` • COMBO x${res.combo}!` : '';
  spawnFloatingText(pos.x, pos.y - 26, `+${res.earnedCoins} ❤️${comboTxt}`, res.customer.vip ? '#D98200' : '#E55C8A');
}

function removeCustomerBubble(customerId) {
  const rec = bubbleElements.get(customerId);
  if (rec) {
    rec.el.remove();
    bubbleElements.delete(customerId);
  }
}

function syncCustomerBubbles() {
  // Remove stale bubbles
  for (const [id, rec] of bubbleElements.entries()) {
    if (!state.customers.some((c) => c.id === id)) {
      rec.el.remove();
      bubbleElements.delete(id);
    }
  }

  state.customers.forEach((cust) => {
    let rec = bubbleElements.get(cust.id);
    if (!rec) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `order-bubble ${cust.vip ? 'vip' : ''} ${cust.slot === 1 ? 'slot-center' : ''}`;
      el.dataset.customerId = String(cust.id);
      el.setAttribute('aria-label', `Phục vụ ${cust.name}`);

      const headerEl = document.createElement('div');
      headerEl.className = 'order-header';
      headerEl.innerHTML = `<span>${cust.name}</span>${cust.vip ? '<span>x2 ❤️</span>' : ''}`;

      const itemsEl = document.createElement('div');
      itemsEl.className = 'order-items';

      const moodBar = document.createElement('div');
      moodBar.className = 'mood-bar';
      const moodFill = document.createElement('div');
      moodFill.className = 'mood-fill';
      moodBar.appendChild(moodFill);

      const ctaEl = document.createElement('div');
      ctaEl.className = 'serve-cta hidden';
      ctaEl.textContent = '✨ Bấm để giao!';

      el.append(headerEl, itemsEl, moodBar, ctaEl);
      el.addEventListener('click', () => handleServeCustomer(cust.id));
      bubblesLayer.appendChild(el);

      rec = { el, itemsEl, moodFill, ctaEl, lastSig: '' };
      bubbleElements.set(cust.id, rec);
    }

    const pos = scene3d.getCustomerScreenPosition(cust.id);
    if (pos) {
      const isNarrow = window.innerWidth < 600;
      // On desktop offset center slot slightly right; on narrow portrait place center bubble slightly lower over counter so chef's face shines clearly above!
      const xOffset = !isNarrow && cust.slot === 1 ? Math.min(115, window.innerWidth * 0.09) : 0;
      const yOffset = isNarrow ? (cust.slot === 1 ? 26 : 12) : (cust.slot === 1 ? 18 : -4);
      const halfW = (rec.el.offsetWidth || (isNarrow ? 96 : 120)) / 2;
      const minX = halfW + 6;
      const maxX = window.innerWidth - halfW - 6;
      const lx = Math.round(Math.max(minX, Math.min(maxX, pos.x + xOffset)));
      const ly = Math.round(Math.max(isNarrow ? 118 : 122, pos.y + yOffset));
      if (rec.lastX !== lx) {
        rec.lastX = lx;
        rec.el.style.left = `${lx}px`;
      }
      if (rec.lastY !== ly) {
        rec.lastY = ly;
        rec.el.style.top = `${ly}px`;
      }
    }

    const remaining = cust.items.filter((o) => !o.delivered);
    const canServe = remaining.some((o) => state.trayHasItem(o.id));
    rec.el.classList.toggle('can-serve', canServe);

    // Update smooth mood bar without touching any other DOM nodes
    const moodPct = Math.max(0, Math.min(100, (cust.patience / cust.maxPatience) * 100));
    const moodColor = moodPct > 55 ? '#6ADAB1' : moodPct > 28 ? '#FFD166' : '#FF85A9';
    rec.moodFill.style.width = `${moodPct}%`;
    rec.moodFill.style.backgroundColor = moodColor;

    // Only rebuild item chips when remaining order or tray match status actually changes!
    const sig =
      remaining.map((o) => `${o.id}:${state.trayHasItem(o.id) ? 1 : 0}`).join('|') +
      `#${canServe ? 1 : 0}`;
    if (sig !== rec.lastSig) {
      rec.lastSig = sig;
      rec.itemsEl.innerHTML = remaining
        .map((o) => {
          const item = MENU_ITEMS[o.id];
          const matched = state.trayHasItem(o.id);
          return `
            <div class="order-item-chip ${matched ? 'matched' : ''}">
              <span class="order-item-emoji">${item.emoji}</span>
              <span class="order-item-label">${item.shortName}</span>
            </div>
          `;
        })
        .join('');
      rec.ctaEl.classList.toggle('hidden', !canServe);
    }
  });
}

// ---------- DAY SUMMARY MODAL ----------
function showDaySummary(stars) {
  sound.playDayComplete(stars);
  document.getElementById('summary-title').textContent = `${state.dayConfig.title} — Hoàn Thành!`;
  document.getElementById('summary-stars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
  document.getElementById('sum-served').textContent = `${state.servedCount} khách`;
  document.getElementById('sum-combo').textContent = `x${state.maxCombo}`;
  document.getElementById('sum-coins').textContent = `+${state.dayCoins} ❤️`;

  const note =
    stars === 3
      ? '🎉 Xuất sắc 3 sao! Các bé thú cưng mê mẩn quầy bánh hồng của bạn luôn!'
      : stars === 2
        ? '🌸 Rất tuyệt! Ghé Cửa Hàng nâng cấp bếp để săn 3 sao siêu dễ nhé!'
        : '💕 Một ngày mở quán thật êm dịu! Hãy tiếp tục mở khóa món mới nhé!';
  document.getElementById('summary-note').textContent = note;

  const nextBtn = document.getElementById('btn-sum-next');
  const hasNext = state.dayConfig.day < 6;
  nextBtn.classList.toggle('hidden', !hasNext);
  if (hasNext) {
    nextBtn.textContent = state.dayConfig.day === 5 ? '♾️ Vào Chế Độ Thư Giãn' : `➡️ Mở Ngày ${state.dayConfig.day + 1}`;
  }

  modalSummary.classList.remove('hidden');
}

// ---------- GLOBAL BUTTON BINDINGS ----------
document.getElementById('btn-sound-menu').addEventListener('click', toggleSound);
document.getElementById('btn-sound-play').addEventListener('click', toggleSound);
document.getElementById('btn-shop-menu').addEventListener('click', openShop);
document.getElementById('btn-sum-shop').addEventListener('click', openShop);
document.getElementById('btn-close-shop').addEventListener('click', closeShop);

document.getElementById('btn-start-day').addEventListener('click', () => startSelectedDay(state.selectedDay));
document.getElementById('btn-back-menu').addEventListener('click', goToMenu);

document.getElementById('btn-pause').addEventListener('click', () => {
  if (!state.running) return;
  workbench.close();
  state.paused = true;
  modalPause.classList.remove('hidden');
});
document.getElementById('btn-resume').addEventListener('click', () => {
  state.paused = false;
  modalPause.classList.add('hidden');
});
document.getElementById('btn-pause-restart').addEventListener('click', () => startSelectedDay(state.dayConfig.day));
document.getElementById('btn-pause-menu').addEventListener('click', goToMenu);

document.getElementById('btn-sum-replay').addEventListener('click', () => startSelectedDay(state.dayConfig.day));
document.getElementById('btn-sum-next').addEventListener('click', () => {
  const next = Math.min(6, state.dayConfig.day + 1);
  state.selectedDay = next;
  startSelectedDay(next);
});

// ---------- MAIN ANIMATION & GAME LOOP ----------
let lastTime = performance.now();
let uiTimerAcc = 0;

function mainLoop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  if (state.running && !state.paused) {
    const events = state.tick(dt);
    let needStationsRender = false;
    let needTrayRender = false;

    events.forEach((ev) => {
      if (ev.type === 'customer_arrived') {
        scene3d.addCustomer(ev.customer);
        sound.playPop(0.95);
      } else if (ev.type === 'customer_left') {
        scene3d.removeCustomer(ev.customer.id, false);
        removeCustomerBubble(ev.customer.id);
      } else if (ev.type === 'station_done') {
        sound.playTing();
        needStationsRender = true;
        if (ev.autoPlaced) needTrayRender = true;
      } else if (ev.type === 'station_step_ready') {
        sound.playTing();
        needStationsRender = true;
      } else if (ev.type === 'day_complete') {
        workbench.close();
        clearAllBubbles();
        showDaySummary(ev.stars);
      }
    });

    workbench.update(dt);

    if (needTrayRender) renderTray();
    if (needStationsRender) renderStations();

    // Update smooth progress bars without rebuilding station DOM every frame
    ['boba', 'cupcake', 'pancake'].forEach((id) => {
      const fill = document.querySelector(`[data-prog="${id}"]`);
      if (fill) {
        fill.style.width = `${Math.round(state.stations[id].progress * 100)}%`;
      }
    });

    uiTimerAcc += dt;
    if (uiTimerAcc >= 0.12) {
      uiTimerAcc = 0;
      renderHud();
      syncCustomerBubbles();
    }
  }

  scene3d.update();
  requestAnimationFrame(mainLoop);
}

syncSoundIcons();
renderMenu();
requestAnimationFrame(mainLoop);
