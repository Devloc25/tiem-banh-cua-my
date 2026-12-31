import { sound } from './sound.js';
import { MENU_ITEMS } from './recipes.js';

// Interactive Drag-and-Drop + Gesture Cozy Cooking Workbench:
// 1. boba: Choose flavor -> DRAG pearl scoop to cup (x3) -> HOLD pour tea to sweet spot -> SWIPE/SHAKE cup -> DRAG straw & berry onto lid!
// 2. cupcake: DRAG flour & strawberry sauce into bowl -> SWIRL whisk -> STOP oven needle -> DRAG frosting bag (x3) & DRAG strawberry onto top!
// 3. pancake: HOLD to pour batter -> SWIPE UP to flip pancake mid-air -> DRAG butter, honey & strawberries onto pancake stack!
// 4. macaron: DRAG cream bag & DRAG colored top shells to sandwich 3 macarons -> DRAG satin pink bow onto gift box!

export class CookingWorkbench {
  constructor(dom, callbacks = {}) {
    this.panel = dom.panel;
    this.titleEl = dom.title;
    this.stepPillEl = dom.stepPill;
    this.instructionEl = dom.instruction;
    this.canvas = dom.canvas;
    this.ctx = dom.canvas.getContext('2d');
    this.controlsEl = dom.controls;
    this.closeBtn = dom.closeBtn;

    this.callbacks = callbacks;
    this.active = false;
    this.station = null;
    this.fastMode = false;
    this.data = null;

    // Interaction state
    this.holding = false;
    this.dragItem = null; // { id, x, y, homeX, homeY, label, color, ... }
    this.swipeStart = null;
    this.lastPointer = null;
    this.pointerInCanvas = false;
    this.time = 0;
    this.pourSoundAcc = 0;
    this.finishTimeout = null;
    this.particles = [];

    this.closeBtn.addEventListener('click', () => this.close());
    this.bindCanvasInteractions();
  }

  open(stationId, options = {}) {
    if (this.finishTimeout) {
      clearTimeout(this.finishTimeout);
      this.finishTimeout = null;
    }
    this.active = true;
    this.station = stationId;
    this.fastMode = !!options.fastMode;
    this.holding = false;
    this.dragItem = null;
    this.swipeStart = null;
    this.particles = [];
    this.time = 0;

    if (stationId === 'boba') {
      this.titleEl.textContent = '🧋 Quầy Pha Trà Sữa Boba';
      this.data = {
        step: 0, // 0: flavor, 1: drag pearl scoop (x3), 2: hold pour, 3: swipe/shake cup, 4: drag straw+berry to lid, 5: done
        flavor: null,
        pearls: [],
        pearlCount: 0,
        fill: 0,
        targetMin: this.fastMode ? 0.68 : 0.72,
        targetMax: this.fastMode ? 0.96 : 0.93,
        perfectPour: false,
        shakes: 0,
        shakeTarget: this.fastMode ? 3 : 4,
        shakeVel: 0,
        shakeOffset: 0,
        lastShakeDir: 0,
        hasStraw: false,
        done: false,
      };
    } else if (stationId === 'cupcake') {
      this.titleEl.textContent = '🧁 Bàn Làm Cupcake Kem Hồng';
      this.data = {
        step: 0, // 0: drag flour & strawberry into bowl, 1: swirl whisk, 2: oven needle, 3: drag frosting x3 & drag berry, 4: done
        addedFlour: false,
        addedBerrySauce: false,
        whiskProgress: 0,
        whiskAngle: 0,
        needlePos: 0.15,
        needleDir: 1,
        zoneStart: this.fastMode ? 0.34 : 0.38,
        zoneEnd: this.fastMode ? 0.72 : 0.68,
        perfectBake: false,
        frostLayers: 0, // 0..3 frosting, 4 = strawberry placed
        done: false,
      };
    } else if (stationId === 'pancake') {
      this.titleEl.textContent = '🥞 Chảo Chiên Pancake Dâu Bơ';
      this.data = {
        step: 0, // 0: hold pour batter, 1: bubbles + swipe up to flip, 2: drag butter/honey/berry onto stack, 3: done
        batterSize: 0,
        cookTimer: 0,
        flipping: false,
        flipProgress: 0,
        perfectFlip: false,
        toppings: { butter: false, honey: false, berry: false },
        done: false,
      };
    } else if (stationId === 'macaron') {
      this.titleEl.textContent = '🍬 Bàn Đóng Hộp Macaron Pastel';
      this.data = {
        step: 0, // 0: drag cream bag -> drag shell top (x3), 1: drag satin bow onto box, 2: done
        colors: [
          { id: 'pink', name: 'Hồng Dâu 🌸', shell: '#FF9EBB', cream: '#FFF7F2' },
          { id: 'yellow', name: 'Vàng Bơ 🍋', shell: '#FFE699', cream: '#FFFDF5' },
          { id: 'mint', name: 'Bạc Hà 🌿', shell: '#AEEFE0', cream: '#FFF9FB' },
        ],
        currentIdx: 0,
        subStage: 0, // 0: drag cream bag, 1: drag matching shell top
        crafted: 0,
        bowProgress: 0,
        done: false,
      };
    }

    this.panel.classList.remove('hidden');
    this.resizeCanvas();
    this.renderControls();
    sound.playPop(1.1);
  }

  close() {
    if (!this.active) return;
    if (this.finishTimeout) {
      clearTimeout(this.finishTimeout);
      this.finishTimeout = null;
    }
    this.active = false;
    this.holding = false;
    this.dragItem = null;
    this.panel.classList.add('hidden');
    this.callbacks.onClose?.();
  }

  resizeCanvas() {
    // Use clientWidth/clientHeight (unaffected by CSS transform: scale() zoom-in animation!)
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  getSize() {
    return {
      w: this.canvas.clientWidth || 440,
      h: this.canvas.clientHeight || 215,
    };
  }

  spawnSparkles(x, y, count = 8, colors = ['#FF75A0', '#FFE8A3', '#B8F2E6', '#FFFFFF']) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const spd = 48 + Math.random() * 78;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 35,
        size: 4 + Math.random() * 4,
        color: colors[i % colors.length],
        life: 1,
      });
    }
  }

  // ---------- DRAGGABLE ITEMS & DROP TARGET GEOMETRY PER STEP ----------
  getDraggables() {
    const { w, h } = this.getSize();
    const d = this.data;
    if (!d || d.done) return [];

    if (this.station === 'boba') {
      if (d.step === 1) {
        return [{
          id: 'scoop',
          x: w * 0.18,
          y: h * 0.54,
          r: 34,
          targetX: w * 0.54,
          targetY: h * 0.34,
          targetR: 68,
          emoji: '🥄',
          label: 'Muôi Trân Châu',
        }];
      }
      if (d.step === 4) {
        return [{
          id: 'straw',
          x: w * 0.82,
          y: h * 0.48,
          r: 36,
          targetX: w * 0.5,
          targetY: h * 0.28,
          targetR: 72,
          emoji: '🍓',
          label: 'Ống hút & Dâu',
        }];
      }
    } else if (this.station === 'cupcake') {
      if (d.step === 0) {
        const list = [];
        if (!d.addedFlour) {
          list.push({
            id: 'flour',
            x: w * 0.16,
            y: h * 0.48,
            r: 34,
            targetX: w * 0.5,
            targetY: h * 0.54,
            targetR: 70,
            emoji: '🥣',
            label: 'Bột Vani',
          });
        }
        if (!d.addedBerrySauce) {
          list.push({
            id: 'sauce',
            x: w * 0.84,
            y: h * 0.48,
            r: 34,
            targetX: w * 0.5,
            targetY: h * 0.54,
            targetR: 70,
            emoji: '🍓',
            label: 'Sốt Dâu',
          });
        }
        return list;
      }
      if (d.step === 3) {
        if (d.frostLayers < 3) {
          return [{
            id: 'frostbag',
            x: w * 0.82,
            y: h * 0.45,
            r: 36,
            targetX: w * 0.48,
            targetY: h * 0.42,
            targetR: 72,
            emoji: '🍦',
            label: 'Túi Kem',
          }];
        }
        return [{
          id: 'topberry',
          x: w * 0.82,
          y: h * 0.45,
          r: 34,
          targetX: w * 0.48,
          targetY: h * 0.3,
          targetR: 68,
          emoji: '🍓',
          label: 'Quả Dâu',
        }];
      }
    } else if (this.station === 'pancake') {
      if (d.step === 2) {
        const list = [];
        if (!d.toppings.butter) {
          list.push({
            id: 'butter',
            x: w * 0.83,
            y: h * 0.24,
            r: 28,
            targetX: w * 0.44,
            targetY: h * 0.46,
            targetR: 74,
            emoji: '🧈',
            label: 'Bơ Vàng',
          });
        }
        if (!d.toppings.honey) {
          list.push({
            id: 'honey',
            x: w * 0.83,
            y: h * 0.52,
            r: 28,
            targetX: w * 0.44,
            targetY: h * 0.46,
            targetR: 74,
            emoji: '🍯',
            label: 'Mật Ong',
          });
        }
        if (!d.toppings.berry) {
          list.push({
            id: 'berry',
            x: w * 0.83,
            y: h * 0.79,
            r: 28,
            targetX: w * 0.44,
            targetY: h * 0.46,
            targetR: 74,
            emoji: '🍓',
            label: 'Dâu Tươi',
          });
        }
        return list;
      }
    } else if (this.station === 'macaron') {
      if (d.step === 0) {
        const targetX = w * 0.5 + (d.currentIdx - 1) * 62;
        const targetY = h * 0.42;
        if (d.subStage === 0) {
          return [{
            id: 'mac_cream',
            x: w * 0.16,
            y: h * 0.78,
            r: 34,
            targetX,
            targetY,
            targetR: 64,
            emoji: '🍦',
            label: 'Kem Nhân',
          }];
        }
        const cur = d.colors[d.currentIdx];
        return [{
          id: 'mac_shell',
          x: w * 0.84,
          y: h * 0.78,
          r: 34,
          targetX,
          targetY,
          targetR: 64,
          shellColor: cur.shell,
          label: `Vỏ ${cur.name}`,
        }];
      }
      if (d.step === 1) {
        return [{
          id: 'mac_bow',
          x: w * 0.5,
          y: h * 0.82,
          r: 36,
          targetX: w * 0.5,
          targetY: h * 0.44,
          targetR: 76,
          emoji: '🎀',
          label: 'Nơ Hồng',
        }];
      }
    }

    return [];
  }

  bindCanvasInteractions() {
    const getPos = (e) => {
      const r = this.canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.active || !this.data || this.data.done) return;
      this.pointerInCanvas = true;
      const p = getPos(e);
      this.lastPointer = p;

      // 1. Check draggable pick-up first!
      const draggables = this.getDraggables();
      for (const item of draggables) {
        if (Math.hypot(p.x - item.x, p.y - item.y) <= item.r + 14) {
          this.dragItem = { ...item, curX: p.x, curY: p.y };
          sound.playPop(1.08);
          try { this.canvas.setPointerCapture(e.pointerId); } catch {}
          return;
        }
      }

      // 2. Non-drag gestures on canvas
      if (this.station === 'boba') {
        if (this.data.step === 2) this.startHoldPour();
        else if (this.data.step === 3) this.doBobaShake(1);
      } else if (this.station === 'cupcake') {
        if (this.data.step === 1) this.doWhiskPulse(0.2);
        else if (this.data.step === 2) this.doCupcakeStopOven();
      } else if (this.station === 'pancake') {
        if (this.data.step === 0) this.startHoldPour();
        else if (this.data.step === 1) this.swipeStart = p;
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.active || !this.data || this.data.done) return;
      const p = getPos(e);

      // Active drag movement -> sync 3D chef eyes & hands in real time!
      if (this.dragItem) {
        this.dragItem.curX = p.x;
        this.dragItem.curY = p.y;
        const { w, h } = this.getSize();
        this.callbacks.onAction?.({
          type: 'drag',
          nx: (p.x / w) * 2 - 1,
          ny: (p.y / h) * 2 - 1,
        });
        return;
      }

      if (this.lastPointer) {
        const dx = p.x - this.lastPointer.x;
        const dy = p.y - this.lastPointer.y;
        const dist = Math.hypot(dx, dy);

        // Boba step 3: swipe left & right to shake cup!
        if (this.station === 'boba' && this.data.step === 3 && Math.abs(dx) > 10) {
          const dir = Math.sign(dx);
          if (dir !== this.data.lastShakeDir) {
            this.data.lastShakeDir = dir;
            this.doBobaShake(dir);
          }
        }

        // Cupcake step 1: swirl whisk inside bowl!
        if (this.station === 'cupcake' && this.data.step === 1 && dist > 5) {
          this.doWhiskPulse(dist * 0.0024);
        }

        // Pancake step 1: swipe UP to flip pancake mid-air!
        if (this.station === 'pancake' && this.data.step === 1 && this.swipeStart && !this.data.flipping) {
          if (this.swipeStart.y - p.y > 32) {
            this.swipeStart = null;
            this.doPancakeFlip();
          }
        }
      }
      this.lastPointer = p;
    });

    const endPointer = () => {
      this.pointerInCanvas = false;
      this.lastPointer = null;
      this.swipeStart = null;

      // Check drag drop on target!
      if (this.dragItem) {
        const item = this.dragItem;
        this.dragItem = null;
        this.callbacks.onAction?.({ type: 'drag_end' });
        const distToTarget = Math.hypot(item.curX - item.targetX, item.curY - item.targetY);
        if (distToTarget <= item.targetR) {
          this.handleDragDropSuccess(item);
        } else {
          sound.playSoftError();
        }
      }

      if (this.holding) this.stopHoldAction();
    };
    window.addEventListener('pointerup', endPointer);
    window.addEventListener('pointercancel', endPointer);
  }

  handleDragDropSuccess(item) {
    if (this.station === 'boba') {
      if (item.id === 'scoop') this.doBobaScoop();
      else if (item.id === 'straw') this.doBobaInsertStraw();
    } else if (this.station === 'cupcake') {
      if (item.id === 'flour') this.doCupcakeAddIngredient('flour');
      else if (item.id === 'sauce') this.doCupcakeAddIngredient('sauce');
      else if (item.id === 'frostbag' || item.id === 'topberry') this.doCupcakePipe();
    } else if (this.station === 'pancake') {
      if (['butter', 'honey', 'berry'].includes(item.id)) {
        this.doPancakeTopping(item.id);
      }
    } else if (this.station === 'macaron') {
      if (item.id === 'mac_cream' || item.id === 'mac_shell') this.doMacaronStep();
      else if (item.id === 'mac_bow') this.doMacaronTieBow();
    }
  }

  // ---------- STATION ACTIONS ----------
  startHoldPour() {
    if (this.holding) return;
    this.holding = true;
    this.callbacks.onAction?.({ type: 'pour_start' });
    if (this.station === 'pancake') sound.playSizzle();
    else sound.playPourTick(this.data.fill || 0.2);
  }

  stopHoldAction() {
    if (!this.holding) return;
    this.holding = false;
    this.callbacks.onAction?.({ type: 'pour_end' });
    if (!this.active || !this.data || this.data.done) return;

    if (this.station === 'boba' && this.data.step === 2 && this.data.fill >= 0.45) {
      this.finishBobaPour();
    } else if (this.station === 'pancake' && this.data.step === 0 && this.data.batterSize >= 0.65) {
      this.finishPancakePour();
    }
  }

  // 1. BOBA
  chooseBobaFlavor(flavorId) {
    if (this.station !== 'boba' || this.data.step !== 0) return;
    this.data.flavor = flavorId;
    this.data.step = 1;
    sound.playPop(1.15);
    this.renderControls();
  }

  doBobaScoop() {
    if (this.station !== 'boba' || this.data.step !== 1) return;
    const d = this.data;
    d.pearlCount++;
    sound.playBubbleDrop(d.pearlCount);
    this.callbacks.onAction?.({ type: 'scoop' });
    const { w, h } = this.getSize();
    const cx = w * 0.54;
    for (let i = 0; i < 3; i++) {
      d.pearls.push({
        x: cx + (Math.random() - 0.5) * 44,
        y: h * 0.28 - i * 10,
        vy: 30,
        targetY: h * 0.8 - Math.floor(d.pearls.length / 4) * 11,
      });
    }
    this.spawnSparkles(cx, h * 0.4, 8);
    if (d.pearlCount >= 3) {
      d.step = 2;
    }
    this.renderControls();
  }

  finishBobaPour() {
    const d = this.data;
    d.perfectPour = d.fill >= d.targetMin && d.fill <= d.targetMax;
    const { w, h } = this.getSize();
    if (d.perfectPour) {
      sound.playPerfect();
      this.spawnSparkles(w * 0.5, h * 0.36, 14, ['#FFD166', '#FF75A0', '#FFFFFF']);
    } else {
      sound.playTing();
    }
    d.step = 3;
    this.renderControls();
  }

  doBobaShake(dir = 1) {
    if (this.station !== 'boba' || this.data.step !== 3) return;
    const d = this.data;
    d.shakes++;
    d.shakeVel = dir * 24;
    sound.playShake();
    this.callbacks.onAction?.({ type: 'shake', dir });
    const { w, h } = this.getSize();
    this.spawnSparkles(w * 0.5, h * 0.44, 6);
    if (d.shakes >= d.shakeTarget) {
      d.step = 4;
      sound.playTing();
    }
    this.renderControls();
  }

  doBobaInsertStraw() {
    if (this.station !== 'boba' || this.data.step !== 4) return;
    const d = this.data;
    d.hasStraw = true;
    d.step = 5;
    this.callbacks.onAction?.({ type: 'pipe' });
    const { w, h } = this.getSize();
    this.spawnSparkles(w * 0.5, h * 0.28, 14);
    this.completeDish(d.flavor, d.perfectPour);
  }

  // 2. CUPCAKE
  doCupcakeAddIngredient(kind) {
    if (this.station !== 'cupcake' || this.data.step !== 0) return;
    const d = this.data;
    const { w, h } = this.getSize();
    this.callbacks.onAction?.({ type: 'scoop' });
    if (kind === 'flour' && !d.addedFlour) {
      d.addedFlour = true;
      sound.playBubbleDrop(1);
      this.spawnSparkles(w * 0.5, h * 0.52, 9, ['#FFF7F2', '#FFE8A3', '#FFFFFF']);
    } else if (kind === 'sauce' && !d.addedBerrySauce) {
      d.addedBerrySauce = true;
      sound.playSquirt(2);
      this.spawnSparkles(w * 0.5, h * 0.52, 9, ['#FF75A0', '#FFB3C6', '#FFFFFF']);
    }
    if (d.addedFlour && d.addedBerrySauce) {
      d.step = 1;
      sound.playTing();
    }
    this.renderControls();
  }

  doWhiskPulse(amount = 0.22) {
    if (this.station !== 'cupcake' || this.data.step !== 1) return;
    const d = this.data;
    d.whiskProgress = Math.min(1, d.whiskProgress + amount * (this.fastMode ? 1.3 : 1));
    d.whiskAngle += 0.85;
    this.callbacks.onAction?.({ type: 'whisk', angle: d.whiskAngle });
    if (Math.random() < 0.45) sound.playWhisk();
    if (d.whiskProgress >= 1) {
      d.step = 2;
      sound.playTing();
      const { w, h } = this.getSize();
      this.spawnSparkles(w * 0.5, h * 0.5, 10);
      this.renderControls();
    }
  }

  doCupcakeStopOven() {
    if (this.station !== 'cupcake' || this.data.step !== 2) return;
    const d = this.data;
    d.perfectBake = d.needlePos >= d.zoneStart && d.needlePos <= d.zoneEnd;
    const { w, h } = this.getSize();
    if (d.perfectBake) {
      sound.playPerfect();
      this.spawnSparkles(w * 0.5, h * 0.48, 14, ['#FFD166', '#FF85A9', '#FFFFFF']);
    } else {
      sound.playTing();
    }
    d.step = 3;
    this.renderControls();
  }

  doCupcakePipe() {
    if (this.station !== 'cupcake' || this.data.step !== 3) return;
    const d = this.data;
    d.frostLayers++;
    sound.playSquirt(d.frostLayers);
    this.callbacks.onAction?.({ type: 'pipe' });
    const { w, h } = this.getSize();
    this.spawnSparkles(w * 0.48, h * (0.58 - d.frostLayers * 0.08), 9);
    if (d.frostLayers >= 4) {
      d.step = 4;
      this.completeDish('cupcake', d.perfectBake);
    } else {
      this.renderControls();
    }
  }

  // 3. PANCAKE
  finishPancakePour() {
    const d = this.data;
    d.batterSize = Math.max(0.75, Math.min(1, d.batterSize));
    d.step = 1;
    d.cookTimer = 0;
    sound.playSizzle();
    this.renderControls();
  }

  doPancakeFlip() {
    if (this.station !== 'pancake' || this.data.step !== 1 || this.data.flipping) return;
    const d = this.data;
    d.flipping = true;
    d.flipProgress = 0;
    d.perfectFlip = d.cookTimer >= 0.48 && d.cookTimer <= 0.94;
    sound.playFlip();
    this.callbacks.onAction?.({ type: 'flip' });
    const { w, h } = this.getSize();
    this.spawnSparkles(w * 0.5, h * 0.42, d.perfectFlip ? 14 : 7);
    this.renderControls();
  }

  doPancakeTopping(key) {
    if (this.station !== 'pancake' || this.data.step !== 2) return;
    const d = this.data;
    if (d.toppings[key]) return;
    d.toppings[key] = true;
    sound.playSquirt(Object.values(d.toppings).filter(Boolean).length);
    this.callbacks.onAction?.({ type: 'pipe' });
    const { w, h } = this.getSize();
    this.spawnSparkles(w * 0.44, h * 0.48, 10);
    if (d.toppings.butter && d.toppings.honey && d.toppings.berry) {
      d.step = 3;
      this.completeDish('pancake', d.perfectFlip);
    } else {
      this.renderControls();
    }
  }

  // 4. MACARON
  doMacaronStep() {
    if (this.station !== 'macaron' || this.data.step !== 0) return;
    const d = this.data;
    const { w, h } = this.getSize();
    const tx = w * 0.5 + (d.currentIdx - 1) * 62;
    this.callbacks.onAction?.({ type: 'pipe' });
    if (d.subStage === 0) {
      d.subStage = 1;
      sound.playSquirt(d.currentIdx);
      this.spawnSparkles(tx, h * 0.42, 7);
    } else {
      d.crafted++;
      d.currentIdx++;
      d.subStage = 0;
      sound.playPop(1.1 + d.crafted * 0.12);
      this.spawnSparkles(tx, h * 0.4, 11);
      if (d.crafted >= 3) {
        d.step = 1;
      }
    }
    this.renderControls();
  }

  doMacaronTieBow() {
    if (this.station !== 'macaron' || this.data.step !== 1) return;
    const d = this.data;
    d.bowProgress = 1;
    d.step = 2;
    const { w, h } = this.getSize();
    this.spawnSparkles(w * 0.5, h * 0.44, 16, ['#FF75A0', '#FFE8A3', '#B8F2E6', '#FFFFFF']);
    this.completeDish('macaron', true);
  }

  // ---------- COMPLETE ----------
  completeDish(itemId, isPerfect) {
    this.data.done = true;
    this.holding = false;
    this.dragItem = null;
    this.callbacks.onAction?.({ type: 'complete', perfect: isPerfect });
    const item = MENU_ITEMS[itemId];
    this.stepPillEl.textContent = isPerfect ? '✨ SIÊU NGON! +20% XU' : '🎀 HOÀN THÀNH!';
    this.stepPillEl.className = 'wb-step-pill perfect';
    this.instructionEl.textContent = `${item.emoji} ${item.name} đã sẵn sàng lên khay phục vụ!`;
    this.controlsEl.innerHTML = `<div class="wb-done-badge">${isPerfect ? '✨ Chuẩn vị tuyệt hảo!' : '💕 Thơm ngon dễ thương!'} Đang đặt lên khay...</div>`;
    if (isPerfect) sound.playPerfect();
    else sound.playTing();

    this.finishTimeout = setTimeout(() => {
      this.active = false;
      this.panel.classList.add('hidden');
      this.callbacks.onComplete?.(itemId, isPerfect);
    }, 620);
  }

  // ---------- CONTROLS & GUIDANCE ----------
  renderControls() {
    if (!this.active || !this.data || this.data.done) return;
    const d = this.data;
    this.stepPillEl.className = 'wb-step-pill';

    if (this.station === 'boba') {
      if (d.step === 0) {
        this.stepPillEl.textContent = 'Bước 1/5';
        this.instructionEl.textContent = 'Chọn vị trà sữa bạn muốn pha nhé!';
        this.controlsEl.innerHTML = `
          <button class="cook-btn highlight" id="wb-boba-pink">🍓 Trà Sữa Dâu Hồng</button>
          <button class="cook-btn mint" id="wb-boba-matcha">🍵 Trà Sữa Matcha</button>
        `;
        document.getElementById('wb-boba-pink').onclick = () => this.chooseBobaFlavor('boba_pink');
        document.getElementById('wb-boba-matcha').onclick = () => this.chooseBobaFlavor('boba_matcha');
      } else if (d.step === 1) {
        this.stepPillEl.textContent = `Bước 2/5 • Kéo thả (${d.pearlCount}/3)`;
        this.instructionEl.textContent = '🖐️ KÉO chiếc muôi trân châu bên trái thả vào miệng ly (3 lần)!';
        this.controlsEl.innerHTML = `<button class="cook-btn" id="wb-scoop-alt">🥄 Hỗ trợ bấm múc (${d.pearlCount}/3)</button>`;
        document.getElementById('wb-scoop-alt').onclick = () => this.doBobaScoop();
      } else if (d.step === 2) {
        this.stepPillEl.textContent = 'Bước 3/5 • Nhấn giữ';
        this.instructionEl.textContent = '🧋 Nhấn GIỮ để rót trà sữa, thả tay ở vạch vàng-hồng để đạt ✨ Siêu Ngon!';
        this.controlsEl.innerHTML = `<button class="cook-btn highlight" id="wb-hold-pour">🧋 Nhấn GIỮ Để Rót Trà</button>`;
        const btn = document.getElementById('wb-hold-pour');
        btn.addEventListener('pointerdown', (e) => { e.preventDefault(); this.startHoldPour(); });
        btn.addEventListener('pointerup', () => this.stopHoldAction());
        btn.addEventListener('pointerleave', () => { if (this.holding && !this.pointerInCanvas) this.stopHoldAction(); });
      } else if (d.step === 3) {
        this.stepPillEl.textContent = `Bước 4/5 • Lắc (${d.shakes}/${d.shakeTarget})`;
        this.instructionEl.textContent = '↔ Quơ chuột qua lại trên ly để lắc đều trà sữa nổi bọt kem!';
        this.controlsEl.innerHTML = `<button class="cook-btn butter" id="wb-shake">🥤 Lắc Đều Ly (${d.shakes}/${d.shakeTarget})</button>`;
        document.getElementById('wb-shake').onclick = () => this.doBobaShake(d.shakes % 2 === 0 ? 1 : -1);
      } else if (d.step === 4) {
        this.stepPillEl.textContent = 'Bước 5/5 • Kéo thả';
        this.instructionEl.textContent = '🖐️ KÉO ống hút & quả dâu bên phải cắm vào nắp ly để hoàn thành!';
        this.controlsEl.innerHTML = `<button class="cook-btn highlight" id="wb-straw-alt">🍓 Cắm Ống Hút &amp; Dâu</button>`;
        document.getElementById('wb-straw-alt').onclick = () => this.doBobaInsertStraw();
      }
    } else if (this.station === 'cupcake') {
      if (d.step === 0) {
        const left = (!d.addedFlour ? 1 : 0) + (!d.addedBerrySauce ? 1 : 0);
        this.stepPillEl.textContent = `Bước 1/4 • Kéo nguyên liệu`;
        this.instructionEl.textContent = `🖐️ KÉO 🥣 Bột Vani và 🍓 Sốt Dâu hai bên thả vào tô hồng! (Còn ${left})`;
        this.controlsEl.innerHTML = `
          ${!d.addedFlour ? `<button class="cook-btn butter" id="wb-add-flour">🥣 Bỏ Bột</button>` : ''}
          ${!d.addedBerrySauce ? `<button class="cook-btn highlight" id="wb-add-sauce">🍓 Bỏ Sốt Dâu</button>` : ''}
        `;
        const b1 = document.getElementById('wb-add-flour');
        const b2 = document.getElementById('wb-add-sauce');
        if (b1) b1.onclick = () => this.doCupcakeAddIngredient('flour');
        if (b2) b2.onclick = () => this.doCupcakeAddIngredient('sauce');
      } else if (d.step === 1) {
        this.stepPillEl.textContent = 'Bước 2/4 • Xoay khuấy';
        this.instructionEl.textContent = '🌀 Kéo xoay vòng chuột trong tô để đánh mịn bột kem hồng!';
        this.controlsEl.innerHTML = `<button class="cook-btn highlight" id="wb-whisk">🥣 Khuấy Bột</button>`;
        document.getElementById('wb-whisk').onclick = () => this.doWhiskPulse(0.28);
      } else if (d.step === 2) {
        this.stepPillEl.textContent = 'Bước 3/4 • Canh lò';
        this.instructionEl.textContent = '🔥 Canh kim vào vùng vàng-hồng giữa lò rồi bấm Lấy Bánh!';
        this.controlsEl.innerHTML = `<button class="cook-btn butter" id="wb-oven-stop">🔥 Lấy Bánh Ra Lò!</button>`;
        document.getElementById('wb-oven-stop').onclick = () => this.doCupcakeStopOven();
      } else if (d.step === 3) {
        const isBerry = d.frostLayers >= 3;
        this.stepPillEl.textContent = `Bước 4/4 • Kéo trang trí (${d.frostLayers}/4)`;
        this.instructionEl.textContent = isBerry
          ? '🖐️ KÉO quả dâu tây 🍓 bên phải đặt lên chóp kem cupcake!'
          : `🖐️ KÉO túi kem 🍦 bên phải thả lên bánh để bắt tầng kem (${d.frostLayers}/3)!`;
        this.controlsEl.innerHTML = `<button class="cook-btn highlight" id="wb-pipe-alt">${isBerry ? '🍓 Đặt Quả Dâu' : `🍦 Bắt Tầng Kem ${d.frostLayers + 1}`}</button>`;
        document.getElementById('wb-pipe-alt').onclick = () => this.doCupcakePipe();
      }
    } else if (this.station === 'pancake') {
      if (d.step === 0) {
        this.stepPillEl.textContent = 'Bước 1/3 • Nhấn giữ';
        this.instructionEl.textContent = '🥣 Nhấn GIỮ để đổ bột tròn xoe lên chảo hồng pastel!';
        this.controlsEl.innerHTML = `<button class="cook-btn butter" id="wb-pan-pour">🥣 Nhấn GIỮ Để Đổ Bột</button>`;
        const btn = document.getElementById('wb-pan-pour');
        btn.addEventListener('pointerdown', (e) => { e.preventDefault(); this.startHoldPour(); });
        btn.addEventListener('pointerup', () => this.stopHoldAction());
      } else if (d.step === 1) {
        this.stepPillEl.textContent = 'Bước 2/3 • Vuốt lên lật bánh';
        this.instructionEl.textContent = d.flipping
          ? '✨ Bánh đang nhào lộn vàng ươm trên không!'
          : '👆 Đợi bánh sủi bọt rồi VUỐT LÊN trên chảo (hoặc bấm nút) để lật bánh!';
        this.controlsEl.innerHTML = `<button class="cook-btn highlight" id="wb-flip" ${d.flipping ? 'disabled' : ''}>🍳 Lật Bánh Nhào Lộn!</button>`;
        const btn = document.getElementById('wb-flip');
        if (btn) btn.onclick = () => this.doPancakeFlip();
      } else if (d.step === 2) {
        this.stepPillEl.textContent = 'Bước 3/3 • Kéo thả topping';
        this.instructionEl.textContent = '🖐️ KÉO từng món bên phải (🧈 Bơ, 🍯 Mật ong, 🍓 Dâu) thả lên đĩa pancake!';
        this.controlsEl.innerHTML = `
          <button class="cook-btn butter" id="wb-t-butter" ${d.toppings.butter ? 'disabled' : ''}>🧈 Bơ</button>
          <button class="cook-btn butter" id="wb-t-honey" ${d.toppings.honey ? 'disabled' : ''}>🍯 Mật Ong</button>
          <button class="cook-btn highlight" id="wb-t-berry" ${d.toppings.berry ? 'disabled' : ''}>🍓 Dâu</button>
        `;
        document.getElementById('wb-t-butter').onclick = () => this.doPancakeTopping('butter');
        document.getElementById('wb-t-honey').onclick = () => this.doPancakeTopping('honey');
        document.getElementById('wb-t-berry').onclick = () => this.doPancakeTopping('berry');
      }
    } else if (this.station === 'macaron') {
      if (d.step === 0) {
        const cur = d.colors[d.currentIdx];
        this.stepPillEl.textContent = `Bước 1/2 • Kéo ghép (${d.crafted + 1}/3)`;
        this.instructionEl.textContent =
          d.subStage === 0
            ? `🖐️ KÉO túi kem 🍦 góc trái thả vào vỏ ${cur.name} để bóp nhân!`
            : `🖐️ KÉO nắp vỏ ${cur.name} góc phải thả kẹp lên lớp kem!`;
        this.controlsEl.innerHTML = `<button class="cook-btn highlight" id="wb-mac-alt">${d.subStage === 0 ? `🍦 Bóp Kem (${cur.name})` : `🍬 Kẹp Vỏ (${cur.name})`}</button>`;
        document.getElementById('wb-mac-alt').onclick = () => this.doMacaronStep();
      } else if (d.step === 1) {
        this.stepPillEl.textContent = 'Bước 2/2 • Kéo thắt nơ';
        this.instructionEl.textContent = '🖐️ KÉO chiếc nơ hồng 🎀 phía dưới thả vào giữa hộp để đóng gói!';
        this.controlsEl.innerHTML = `<button class="cook-btn highlight" id="wb-mac-bow">🎀 Thắt Nơ Đóng Hộp!</button>`;
        document.getElementById('wb-mac-bow').onclick = () => this.doMacaronTieBow();
      }
    }
  }

  // ---------- UPDATE & RENDER ----------
  update(dt) {
    if (!this.active || !this.data) return;
    this.time += dt;
    const d = this.data;

    if (this.station === 'boba') {
      d.pearls.forEach((p) => {
        if (p.y < p.targetY) {
          p.vy += 520 * dt;
          p.y = Math.min(p.targetY, p.y + p.vy * dt);
        }
      });
      if (d.step === 2 && this.holding && !d.done) {
        const speed = this.fastMode ? 0.85 : 0.62;
        d.fill = Math.min(1.0, d.fill + dt * speed);
        this.pourSoundAcc += dt;
        if (this.pourSoundAcc > 0.11) {
          this.pourSoundAcc = 0;
          sound.playPourTick(d.fill);
        }
        if (d.fill >= 0.99) {
          this.holding = false;
          this.finishBobaPour();
        }
      }
      d.shakeOffset += d.shakeVel * dt * 16;
      d.shakeVel *= Math.pow(0.08, dt);
      d.shakeOffset *= Math.pow(0.04, dt);
    } else if (this.station === 'cupcake') {
      if (d.step === 2 && !d.done) {
        const spd = this.fastMode ? 0.72 : 0.88;
        d.needlePos += d.needleDir * dt * spd;
        if (d.needlePos >= 0.95) { d.needlePos = 0.95; d.needleDir = -1; }
        if (d.needlePos <= 0.05) { d.needlePos = 0.05; d.needleDir = 1; }
        this.callbacks.onAction?.({ type: 'oven_watch', needle: d.needlePos });
      }
    } else if (this.station === 'pancake') {
      if (d.step === 0 && this.holding && !d.done) {
        const spd = this.fastMode ? 1.15 : 0.85;
        d.batterSize = Math.min(1.0, d.batterSize + dt * spd);
        if (d.batterSize >= 1.0) {
          this.holding = false;
          this.finishPancakePour();
        }
      } else if (d.step === 1 && !d.done) {
        if (!d.flipping) {
          const spd = this.fastMode ? 0.55 : 0.42;
          d.cookTimer = Math.min(1.0, d.cookTimer + dt * spd);
        } else {
          d.flipProgress += dt * 2.4;
          if (d.flipProgress >= 1) {
            d.flipProgress = 1;
            d.flipping = false;
            d.step = 2;
            sound.playTing();
            this.renderControls();
          }
        }
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
      p.life -= dt * 1.4;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    this.draw();
  }

  // Draw animated dashed curved drag guide & glowing drop zone!
  drawDragGuides(ctx) {
    const draggables = this.getDraggables();
    if (!draggables.length) return;

    // Draw glowing drop target ring
    const focus = this.dragItem || draggables[0];
    const pulse = 1 + Math.sin(this.time * 5) * 0.07;
    const isHoverTarget =
      this.dragItem &&
      Math.hypot(this.dragItem.curX - focus.targetX, this.dragItem.curY - focus.targetY) <= focus.targetR;

    ctx.save();
    ctx.beginPath();
    ctx.arc(focus.targetX, focus.targetY, 30 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = isHoverTarget ? 'rgba(114, 224, 184, 0.34)' : 'rgba(255, 133, 169, 0.16)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = isHoverTarget ? '#33B387' : '#FF78A3';
    ctx.stroke();
    ctx.setLineDash([]);

    // Curved dashed arrow from idle draggable to drop zone
    if (!this.dragItem) {
      const src = draggables[0];
      const midX = (src.x + src.targetX) / 2;
      const midY = Math.min(src.y, src.targetY) - 28;
      ctx.beginPath();
      ctx.moveTo(src.x, src.y - 16);
      ctx.quadraticCurveTo(midX, midY, src.targetX, src.targetY - 12);
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -this.time * 28;
      ctx.strokeStyle = 'rgba(229, 92, 138, 0.65)';
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();

    // Draw each draggable item token (at home or under pointer!)
    draggables.forEach((item) => {
      const active = this.dragItem && this.dragItem.id === item.id;
      const x = active ? this.dragItem.curX : item.x;
      const y = active ? this.dragItem.curY : item.y + Math.sin(this.time * 3.5 + item.x) * 3;
      const scale = active ? 1.16 : 1.0;

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // Soft pill shadow & clay circle
      ctx.beginPath();
      ctx.arc(0, 4, item.r, 0, Math.PI * 2);
      ctx.fillStyle = active ? 'rgba(229, 92, 138, 0.22)' : 'rgba(235, 145, 175, 0.2)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, item.r, 0, Math.PI * 2);
      ctx.fillStyle = active ? '#FFFDFB' : '#FFF7FA';
      ctx.fill();
      ctx.lineWidth = active ? 3 : 2.5;
      ctx.strokeStyle = active ? '#FF6B9D' : '#F49BB8';
      ctx.stroke();

      if (item.shellColor) {
        // Draw cute pastel macaron top shell draggable
        ctx.fillStyle = item.shellColor;
        ctx.strokeStyle = 'rgba(109, 76, 65, 0.28)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 2, 20, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#5B3A31';
        ctx.beginPath();
        ctx.arc(-5, 1, 2, 0, Math.PI * 2);
        ctx.arc(5, 1, 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.font = `${Math.round(item.r * 0.9)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.emoji, 0, 1);
      }

      if (!active) {
        ctx.font = 'bold 10.5px Nunito, sans-serif';
        ctx.fillStyle = '#8C4C63';
        ctx.textAlign = 'center';
        ctx.fillText(item.label, 0, item.r + 13);
      }
      ctx.restore();
    });
  }

  // Draw themed pastel room backdrop inside each cooking station!
  drawStationBackdrop(ctx, w, h) {
    // Soft striped bakery wall matching the 3D café
    const stripeW = 28;
    for (let x = 0; x < w; x += stripeW) {
      ctx.fillStyle = Math.floor(x / stripeW) % 2 === 0 ? '#FFF7FA' : '#FFEBF3';
      ctx.fillRect(x, 0, stripeW, h);
    }

    // Counter table ledge at bottom
    ctx.fillStyle = '#FFDCE9';
    ctx.fillRect(0, h * 0.78, w, h * 0.22);
    ctx.fillStyle = '#F5A6C2';
    ctx.fillRect(0, h * 0.78, w, 3);

    // Scalloped cute awning at top edge
    const scR = 16;
    for (let x = 0; x <= w + scR; x += scR * 2) {
      ctx.beginPath();
      ctx.arc(x, 0, scR, 0, Math.PI);
      ctx.fillStyle = Math.floor(x / (scR * 2)) % 2 === 0 ? 'rgba(255, 166, 196, 0.55)' : 'rgba(255, 255, 255, 0.85)';
      ctx.fill();
    }

    // Station-specific lively props in background!
    if (this.station === 'boba') {
      // Milk tea dispenser spout overhead
      ctx.fillStyle = '#FF9EBB';
      ctx.beginPath();
      ctx.roundRect(w * 0.5 - 28, -4, 56, 26, 10);
      ctx.fill();
      ctx.fillStyle = '#FF6B9D';
      ctx.fillRect(w * 0.5 - 9, 20, 18, 12);
    } else if (this.station === 'pancake') {
      // Rising cozy steam wisps on left & right of griddle
      for (let i = 0; i < 4; i++) {
        const phase = (this.time * 0.9 + i * 0.28) % 1;
        const sx = w * (0.28 + i * 0.14) + Math.sin(this.time * 3 + i) * 5;
        const sy = h * 0.55 - phase * 65;
        ctx.save();
        ctx.globalAlpha = (1 - phase) * 0.45;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(sx, sy, 6 + phase * 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (this.station === 'cupcake') {
      // Warm fairy light bulbs across top of baking nook
      for (let i = 1; i <= 5; i++) {
        const bx = (w / 6) * i;
        const glow = 0.5 + Math.sin(this.time * 4 + i) * 0.35;
        ctx.fillStyle = `rgba(255, 224, 130, ${glow})`;
        ctx.beginPath();
        ctx.arc(bx, 18, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.station === 'macaron') {
      // Decorative pastel polka ribbon strip along back wall
      ctx.fillStyle = 'rgba(255, 182, 206, 0.28)';
      ctx.fillRect(0, h * 0.26, w, 12);
    }
  }

  draw() {
    const ctx = this.ctx;
    const { w, h } = this.getSize();
    ctx.clearRect(0, 0, w, h);

    this.drawStationBackdrop(ctx, w, h);

    if (this.station === 'boba') this.drawBoba(ctx, w, h);
    else if (this.station === 'cupcake') this.drawCupcake(ctx, w, h);
    else if (this.station === 'pancake') this.drawPancake(ctx, w, h);
    else if (this.station === 'macaron') this.drawMacaron(ctx, w, h);

    // Drag guides & draggable objects rendered cleanly on top
    this.drawDragGuides(ctx);

    this.particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  drawBoba(ctx, w, h) {
    const d = this.data;
    const cx = (d.step === 1 ? w * 0.54 : w * 0.5) + d.shakeOffset;
    const cupTop = h * 0.28;
    const cupBot = h * 0.87;
    const cupH = cupBot - cupTop;
    const topW = 54;
    const botW = 38;

    ctx.save();
    // Pearl bowl visual on left during Step 1
    if (d.step === 1) {
      ctx.fillStyle = '#FFE4EF';
      ctx.strokeStyle = '#F29BB8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(w * 0.18, h * 0.72, 34, 14, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      for (let i = -2; i <= 2; i++) {
        ctx.fillStyle = '#5B3A31';
        ctx.beginPath();
        ctx.arc(w * 0.18 + i * 9, h * 0.7 + (i % 2) * 3, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (d.step === 2 && this.holding) {
      const teaCol = d.flavor === 'boba_matcha' ? '#9EE0C5' : '#FFA6C4';
      ctx.fillStyle = teaCol;
      ctx.fillRect(cx - 7, 0, 14, cupBot - d.fill * cupH + 6);
    }

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - topW, cupTop);
    ctx.lineTo(cx + topW, cupTop);
    ctx.lineTo(cx + botW, cupBot);
    ctx.lineTo(cx - botW, cupBot);
    ctx.closePath();
    ctx.clip();

    if (d.fill > 0) {
      const teaCol = d.flavor === 'boba_matcha' ? '#A3E4C9' : '#FFA8C6';
      const ly = cupBot - d.fill * cupH;
      ctx.fillStyle = teaCol;
      ctx.beginPath();
      ctx.moveTo(cx - topW - 10, cupBot + 10);
      for (let x = -topW; x <= topW; x += 8) {
        const wave = Math.sin(this.time * 7 + x * 0.1) * (this.holding || d.step === 3 ? 4 : 1.5);
        ctx.lineTo(cx + x, ly + wave);
      }
      ctx.lineTo(cx + topW + 10, cupBot + 10);
      ctx.closePath();
      ctx.fill();

      if (d.step >= 3) {
        ctx.fillStyle = '#FFFDFB';
        ctx.fillRect(cx - topW, ly - 15, topW * 2, 19);
      }
    }

    d.pearls.forEach((p) => {
      const px = p.x + (d.step === 1 ? 0 : w * 0.5 - w * 0.54) + d.shakeOffset;
      ctx.beginPath();
      ctx.arc(px, p.y, 7.2, 0, Math.PI * 2);
      ctx.fillStyle = '#5B3A31';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px - 2.3, p.y - 2.3, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fill();
    });
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(cx - topW, cupTop);
    ctx.lineTo(cx + topW, cupTop);
    ctx.lineTo(cx + botW, cupBot);
    ctx.quadraticCurveTo(cx, cupBot + 10, cx - botW, cupBot);
    ctx.closePath();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#E89AB6';
    ctx.stroke();

    if (d.step === 2) {
      const yMin = cupBot - d.targetMax * cupH;
      const yMax = cupBot - d.targetMin * cupH;
      ctx.fillStyle = 'rgba(255, 224, 130, 0.38)';
      ctx.fillRect(cx + topW + 10, yMin, 14, yMax - yMin);
      ctx.strokeStyle = '#E59A00';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx + topW + 10, yMin, 14, yMax - yMin);
      ctx.fillStyle = '#9A6300';
      ctx.font = 'bold 11px Nunito, sans-serif';
      ctx.fillText('✨ Chuẩn vị', cx + topW + 28, (yMin + yMax) / 2 + 4);
    }

    if (d.hasStraw) {
      ctx.save();
      ctx.translate(cx + 8, cupTop - 26);
      ctx.rotate(0.16);
      ctx.fillStyle = '#FF75A0';
      ctx.beginPath();
      ctx.roundRect(-6, 0, 12, 46, 5);
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx - 12, cupTop + 2, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#FF5C8D';
      ctx.fill();
    }

    ctx.beginPath();
    ctx.ellipse(cx, cupTop, topW, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 248, 251, 0.85)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#F29BB8';
    ctx.stroke();

    // Kawaii face
    ctx.fillStyle = '#5B3A31';
    ctx.beginPath();
    ctx.arc(cx - 14, cupTop + cupH * 0.48, 3.2, 0, Math.PI * 2);
    ctx.arc(cx + 14, cupTop + cupH * 0.48, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5B3A31';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cupTop + cupH * 0.51, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  drawCupcake(ctx, w, h) {
    const d = this.data;
    const cx = d.step === 3 ? w * 0.48 : w * 0.5;
    const cy = h * 0.54;

    if (d.step === 0 || d.step === 1) {
      ctx.fillStyle = '#FFD6E7';
      ctx.strokeStyle = '#E895B2';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 62, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = d.addedBerrySauce ? '#FFDCEB' : d.addedFlour ? '#FFF9ED' : '#FFF4F8';
      ctx.beginPath();
      ctx.arc(cx, cy, 48, 0, Math.PI * 2);
      ctx.fill();

      if (d.addedFlour) {
        ctx.fillStyle = '#FFFDF9';
        ctx.beginPath(); ctx.arc(cx - 12, cy - 6, 15, 0, Math.PI * 2); ctx.fill();
      }
      if (d.addedBerrySauce) {
        ctx.fillStyle = '#FF9EBB';
        ctx.beginPath(); ctx.arc(cx + 12, cy + 5, 14, 0, Math.PI * 2); ctx.fill();
      }

      if (d.step === 1) {
        ctx.strokeStyle = '#FF85A9';
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 3.5; a += 0.25) {
          const rad = a * 3.6;
          const px = cx + Math.cos(a + d.whiskAngle) * rad;
          const py = cy + Math.sin(a + d.whiskAngle) * rad;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        const bw = 170;
        ctx.fillStyle = '#FFE0EC';
        ctx.beginPath(); ctx.roundRect(cx - bw / 2, h - 22, bw, 12, 6); ctx.fill();
        ctx.fillStyle = '#FF78A3';
        ctx.beginPath(); ctx.roundRect(cx - bw / 2, h - 22, bw * d.whiskProgress, 12, 6); ctx.fill();
      }
    } else if (d.step === 2) {
      ctx.fillStyle = '#FFE4EF';
      ctx.strokeStyle = '#F29BB8';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(cx - 76, 18, 152, 114, 18); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#FFF4D6';
      ctx.beginPath(); ctx.roundRect(cx - 56, 34, 112, 80, 12); ctx.fill();
      const rise = 6 + Math.sin(this.time * 4) * 3;
      ctx.fillStyle = '#FFB3C6';
      ctx.fillRect(cx - 24, 78, 48, 24);
      ctx.fillStyle = '#FAD399';
      ctx.beginPath();
      ctx.ellipse(cx, 78 - rise * 0.4, 27, 15 + rise * 0.2, 0, Math.PI, Math.PI * 2);
      ctx.fill();

      const barX = cx - 110, barY = h - 38, barW = 220, barH = 20;
      ctx.fillStyle = '#FFE4EE';
      ctx.beginPath(); ctx.roundRect(barX, barY, barW, barH, 10); ctx.fill();
      ctx.fillStyle = '#FFE082';
      ctx.beginPath();
      ctx.roundRect(barX + barW * d.zoneStart, barY, barW * (d.zoneEnd - d.zoneStart), barH, 6);
      ctx.fill();
      ctx.strokeStyle = '#E59A00';
      ctx.lineWidth = 2;
      ctx.stroke();

      const nx = barX + barW * d.needlePos;
      ctx.fillStyle = '#FF5C8D';
      ctx.beginPath(); ctx.arc(nx, barY + barH / 2, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    } else {
      const baseY = h * 0.8;
      ctx.fillStyle = '#FFB3C6';
      ctx.strokeStyle = '#DF7B9C';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx - 38, baseY - 38);
      ctx.lineTo(cx + 38, baseY - 38);
      ctx.lineTo(cx + 28, baseY + 12);
      ctx.lineTo(cx - 28, baseY + 12);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#FAD399';
      ctx.beginPath();
      ctx.ellipse(cx, baseY - 38, 38, 16, 0, Math.PI, Math.PI * 2);
      ctx.fill();

      const tiers = [
        { rx: 42, ry: 15, y: baseY - 43, col: '#FFF9F6' },
        { rx: 33, ry: 14, y: baseY - 59, col: '#FFD6E7' },
        { rx: 22, ry: 12, y: baseY - 74, col: '#FFA6C4' },
      ];
      for (let i = 0; i < Math.min(3, d.frostLayers); i++) {
        const t = tiers[i];
        ctx.fillStyle = t.col;
        ctx.strokeStyle = '#F29BB8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx, t.y, t.rx, t.ry, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      if (d.frostLayers >= 4) {
        ctx.fillStyle = '#FF5C8D';
        ctx.beginPath();
        ctx.arc(cx, baseY - 90, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(cx - 3.5, baseY - 93, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawPancake(ctx, w, h) {
    const d = this.data;
    const cx = d.step === 2 ? w * 0.44 : w * 0.5;
    const cy = h * 0.58;

    ctx.fillStyle = '#FFA6C4';
    ctx.fillRect(cx + 58, cy - 7, 50, 14);
    ctx.fillStyle = '#FFF0F5';
    ctx.strokeStyle = '#F093B2';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 78, 50, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    if (d.step === 0) {
      const rad = 18 + d.batterSize * 40;
      ctx.fillStyle = '#FFF1C9';
      ctx.strokeStyle = '#E6C27A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rad, rad * 0.64, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      if (this.holding) {
        ctx.fillStyle = '#FFF1C9';
        ctx.fillRect(cx - 6, 0, 12, cy);
      }
    } else if (d.step === 1) {
      const flipArc = d.flipping ? Math.sin(d.flipProgress * Math.PI) * 64 : 0;
      const flipScaleY = d.flipping ? Math.max(0.15, Math.abs(Math.cos(d.flipProgress * Math.PI))) : 1;
      const isGolden = d.flipping && d.flipProgress > 0.5;
      const rad = 54;

      ctx.save();
      ctx.translate(cx, cy - flipArc);
      ctx.scale(1, flipScaleY);
      ctx.fillStyle = isGolden ? '#F4BE70' : '#FBE4A8';
      ctx.strokeStyle = '#C98A42';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, rad, rad * 0.62, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      if (!isGolden) {
        const bubbleCount = Math.floor(d.cookTimer * 8);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        for (let i = 0; i < bubbleCount; i++) {
          ctx.beginPath();
          ctx.arc(Math.cos(i * 2.1) * 24, Math.sin(i * 1.7) * 14, 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      if (!d.flipping) {
        const ready = d.cookTimer >= 0.48;
        ctx.fillStyle = ready ? '#1F7A59' : '#946A78';
        ctx.font = 'bold 12px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(ready ? '👆 Vuốt lên trên chảo để lật bánh ngay!' : '🫧 Đợi bánh sủi bọt vàng...', cx, 24);
        const bw = 160;
        ctx.fillStyle = '#FFE4EE';
        ctx.beginPath(); ctx.roundRect(cx - bw / 2, h - 20, bw, 10, 5); ctx.fill();
        ctx.fillStyle = ready ? '#53C69D' : '#F5B562';
        ctx.beginPath(); ctx.roundRect(cx - bw / 2, h - 20, bw * d.cookTimer, 10, 5); ctx.fill();
      }
    } else {
      [12, -2, -16].forEach((dy, idx) => {
        ctx.fillStyle = idx === 2 ? '#FBD997' : '#F2BC6E';
        ctx.strokeStyle = '#C98A42';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx, cy + dy, 52 - idx * 2, 26, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      });

      if (d.toppings.honey) {
        ctx.strokeStyle = '#F5A623';
        ctx.lineWidth = 6.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 30, cy - 18);
        ctx.quadraticCurveTo(cx - 8, cy - 30, cx + 6, cy - 14);
        ctx.quadraticCurveTo(cx + 22, cy - 26, cx + 32, cy - 12);
        ctx.stroke();
      }
      if (d.toppings.butter) {
        ctx.fillStyle = '#FFE873';
        ctx.strokeStyle = '#E0A800';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(cx - 14, cy - 32, 28, 16, 4);
        ctx.fill(); ctx.stroke();
      }
      if (d.toppings.berry) {
        [-24, 24].forEach((ox) => {
          ctx.fillStyle = '#FF5C8D';
          ctx.beginPath(); ctx.arc(cx + ox, cy - 20, 11, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(cx + ox - 3, cy - 23, 2.8, 0, Math.PI * 2); ctx.fill();
        });
      }
    }
  }

  drawMacaron(ctx, w, h) {
    const d = this.data;
    const cx = w * 0.5;
    const cy = h * 0.42;

    ctx.fillStyle = '#FFE4EF';
    ctx.strokeStyle = '#F29BB8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(cx - 102, cy - 30, 204, 78, 16);
    ctx.fill(); ctx.stroke();

    d.colors.forEach((col, idx) => {
      const mx = cx + (idx - 1) * 62;
      const my = cy + 8;
      if (idx < d.crafted) {
        this.drawSingleMacaron(ctx, mx, my, col.shell, col.cream, true, true);
      } else if (idx === d.currentIdx && d.step === 0) {
        this.drawSingleMacaron(ctx, mx, my - 4, col.shell, col.cream, d.subStage >= 1, false);
      } else {
        ctx.strokeStyle = '#F4B5CA';
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.ellipse(mx, my + 4, 22, 12, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
    });

    if (d.bowProgress > 0) {
      ctx.fillStyle = '#FF75A0';
      ctx.fillRect(cx - 102, cy + 4, 204, 15);
      ctx.beginPath();
      ctx.ellipse(cx - 15, cy + 12, 15, 11, -0.2, 0, Math.PI * 2);
      ctx.ellipse(cx + 15, cy + 12, 15, 11, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFD6E7';
      ctx.beginPath(); ctx.arc(cx, cy + 12, 7.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  drawSingleMacaron(ctx, x, y, shellCol, creamCol, hasCream, hasTop) {
    ctx.fillStyle = shellCol;
    ctx.strokeStyle = 'rgba(109, 76, 65, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y + 9, 24, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    if (hasCream) {
      ctx.fillStyle = creamCol;
      ctx.beginPath(); ctx.ellipse(x, y + 2, 22, 9, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (hasTop) {
      ctx.fillStyle = shellCol;
      ctx.beginPath(); ctx.ellipse(x, y - 6, 24, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5B3A31';
      ctx.beginPath();
      ctx.arc(x - 6.5, y - 7, 2.2, 0, Math.PI * 2);
      ctx.arc(x + 6.5, y - 7, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
