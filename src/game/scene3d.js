import * as THREE from 'three';

// ---------- SOFT VELVET CLAY MATERIALS ----------
function velvetMat(color, roughness = 0.5, extra = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness: 0.02,
    clearcoat: 0.14,
    clearcoatRoughness: 0.42,
    sheen: 0.35,
    sheenRoughness: 0.7,
    sheenColor: new THREE.Color(0xfff0f6),
    ...extra,
  });
}

function glossyMat(color, roughness = 0.24, metalness = 0.06, extra = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness,
    clearcoat: 0.45,
    clearcoatRoughness: 0.2,
    ...extra,
  });
}

// ---------- HIGH-CRAFT KAWAII FACE TEXTURES (CACHED) ----------
const textureCache = new Map();

function getCachedTexture(key, drawFn, size = 192) {
  if (textureCache.has(key)) return textureCache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

function getEyeTexture(irisColor = '#7B4B3A', hasLashes = false, side = 'left', style = 'sparkle') {
  const key = `eye_${irisColor}_${hasLashes}_${side}_${style}`;
  return getCachedTexture(key, (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    ctx.clearRect(0, 0, s, s);

    if (style === 'happy') {
      // Adorable curved smiling eye ^ ^
      ctx.strokeStyle = '#5B3A31';
      ctx.lineWidth = s * 0.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy + s * 0.14, s * 0.28, Math.PI * 1.14, Math.PI * 1.86);
      ctx.stroke();
      if (hasLashes) {
        const dir = side === 'left' ? -1 : 1;
        ctx.lineWidth = s * 0.055;
        ctx.beginPath();
        ctx.moveTo(cx + dir * s * 0.24, cy - s * 0.01);
        ctx.lineTo(cx + dir * s * 0.34, cy - s * 0.08);
        ctx.stroke();
      }
      return;
    }

    if (style === 'chill') {
      // Super chill cute capybara half-closed eyes
      ctx.strokeStyle = '#54352B';
      ctx.lineWidth = s * 0.085;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.25, cy - s * 0.02);
      ctx.quadraticCurveTo(cx, cy + s * 0.05, cx + s * 0.25, cy - s * 0.02);
      ctx.stroke();
      ctx.fillStyle = '#4A2E25';
      ctx.beginPath();
      ctx.arc(cx, cy + s * 0.04, s * 0.11, 0, Math.PI);
      ctx.fill();
      return;
    }

    // Big glossy kawaii anime/doll eye
    const rx = s * 0.27;
    const ry = s * 0.31;

    // Soft outer dark cocoa rim
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#4B2E28';
    ctx.fill();

    // Rich warm gradient iris inside
    const grad = ctx.createLinearGradient(cx, cy - ry, cx, cy + ry);
    grad.addColorStop(0.0, '#3C221D');
    grad.addColorStop(0.45, irisColor);
    grad.addColorStop(1.0, '#FFB7CE');
    ctx.beginPath();
    ctx.ellipse(cx, cy + s * 0.02, rx * 0.84, ry * 0.84, 0, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Deep glossy pupil center
    ctx.beginPath();
    ctx.ellipse(cx, cy - s * 0.01, rx * 0.52, ry * 0.52, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#331C18';
    ctx.fill();

    // Lower warm crescent glow
    ctx.beginPath();
    ctx.arc(cx, cy + ry * 0.44, rx * 0.46, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = 'rgba(255, 232, 240, 0.78)';
    ctx.lineWidth = s * 0.048;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Big main catchlight (top-left)
    ctx.beginPath();
    ctx.ellipse(cx - rx * 0.34, cy - ry * 0.36, rx * 0.33, ry * 0.26, -0.35, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    // Tiny sparkle catchlight (bottom-right)
    ctx.beginPath();
    ctx.arc(cx + rx * 0.32, cy + ry * 0.28, rx * 0.14, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.fill();

    // Tiny star dot (top-right)
    ctx.beginPath();
    ctx.arc(cx + rx * 0.3, cy - ry * 0.25, rx * 0.09, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 245, 250, 0.9)';
    ctx.fill();

    // Delicate cute eyelashes for chibi/bunny/cat
    if (hasLashes) {
      const dir = side === 'left' ? -1 : 1;
      ctx.strokeStyle = '#53322C';
      ctx.lineCap = 'round';
      ctx.lineWidth = s * 0.05;
      ctx.beginPath();
      ctx.moveTo(cx + dir * rx * 0.78, cy - ry * 0.56);
      ctx.quadraticCurveTo(cx + dir * rx * 1.12, cy - ry * 0.78, cx + dir * rx * 1.24, cy - ry * 0.92);
      ctx.stroke();

      ctx.lineWidth = s * 0.036;
      ctx.beginPath();
      ctx.moveTo(cx + dir * rx * 0.9, cy - ry * 0.22);
      ctx.lineTo(cx + dir * rx * 1.2, cy - ry * 0.35);
      ctx.stroke();
    }
  });
}

function getBlushTexture(color = '255, 138, 174') {
  return getCachedTexture(`blush_${color}`, (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    const g = ctx.createRadialGradient(cx, cy, s * 0.04, cx, cy, s * 0.44);
    g.addColorStop(0, `rgba(${color}, 0.72)`);
    g.addColorStop(0.55, `rgba(${color}, 0.36)`);
    g.addColorStop(1, `rgba(${color}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);

    // Subtle kawaii blush highlight lines (//)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = s * 0.042;
    ctx.lineCap = 'round';
    [-0.1, 0.08].forEach((ox) => {
      ctx.beginPath();
      ctx.moveTo(cx + ox * s - s * 0.05, cy + s * 0.07);
      ctx.lineTo(cx + ox * s + s * 0.04, cy - s * 0.07);
      ctx.stroke();
    });
  }, 128);
}

function getMouthTexture(style = 'smile') {
  return getCachedTexture(`mouth_${style}`, (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    ctx.clearRect(0, 0, s, s);
    ctx.strokeStyle = '#6A4138';
    ctx.lineWidth = s * 0.075;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (style === 'happy') {
      // Sweet open strawberry smile
      ctx.fillStyle = '#FF7FA8';
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.24, cy - s * 0.08);
      ctx.quadraticCurveTo(cx, cy - s * 0.02, cx + s * 0.24, cy - s * 0.08);
      ctx.quadraticCurveTo(cx + s * 0.2, cy + s * 0.28, cx, cy + s * 0.28);
      ctx.quadraticCurveTo(cx - s * 0.2, cy + s * 0.28, cx - s * 0.24, cy - s * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cute pink tongue highlight
      ctx.fillStyle = '#FFAEC9';
      ctx.beginPath();
      ctx.ellipse(cx, cy + s * 0.16, s * 0.12, s * 0.07, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (style === 'cat') {
      // Classic adorable :3 kitty mouth
      ctx.beginPath();
      ctx.arc(cx - s * 0.13, cy - s * 0.02, s * 0.13, 0.15 * Math.PI, 0.96 * Math.PI);
      ctx.arc(cx + s * 0.13, cy - s * 0.02, s * 0.13, 0.04 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      return;
    }

    if (style === 'puppy') {
      // :3 mouth with tiny adorable pink blep tongue!
      ctx.fillStyle = '#FF8DB1';
      ctx.beginPath();
      ctx.ellipse(cx, cy + s * 0.12, s * 0.1, s * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6A4138';
      ctx.lineWidth = s * 0.045;
      ctx.stroke();

      ctx.lineWidth = s * 0.075;
      ctx.beginPath();
      ctx.arc(cx - s * 0.13, cy - s * 0.03, s * 0.13, 0.15 * Math.PI, 0.96 * Math.PI);
      ctx.arc(cx + s * 0.13, cy - s * 0.03, s * 0.13, 0.04 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      return;
    }

    // Sweet small chibi smile
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.08, s * 0.17, 0.22 * Math.PI, 0.78 * Math.PI);
    ctx.stroke();
  }, 128);
}

// Helper: curved face sticker plane that hugs the mochi head nicely
function createSticker(texture, w, h) {
  const geo = new THREE.PlaneGeometry(w, h);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    alphaTest: 0.02,
  });
  return new THREE.Mesh(geo, mat);
}

// Helper: cute 3D satin bow
function createRibbonBow(color = 0xff75a0, centerColor = 0xffa6c4, scale = 1) {
  const g = new THREE.Group();
  const mat = velvetMat(color, 0.36);
  const cMat = velvetMat(centerColor, 0.35);

  const loopGeo = new THREE.SphereGeometry(0.11, 16, 14);
  loopGeo.scale(1.3, 0.9, 0.55);
  const l = new THREE.Mesh(loopGeo, mat);
  l.position.set(-0.11, 0, 0);
  l.rotation.z = 0.18;
  const r = new THREE.Mesh(loopGeo, mat);
  r.position.set(0.11, 0, 0);
  r.rotation.z = -0.18;
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 14), cMat);
  c.scale.set(0.95, 0.9, 0.8);

  const tailGeo = new THREE.CapsuleGeometry(0.032, 0.1, 6, 10);
  const tL = new THREE.Mesh(tailGeo, mat);
  tL.position.set(-0.06, -0.11, -0.02);
  tL.rotation.z = -0.3;
  const tR = new THREE.Mesh(tailGeo, mat);
  tR.position.set(0.06, -0.11, -0.02);
  tR.rotation.z = 0.3;

  g.add(l, r, c, tL, tR);
  g.scale.setScalar(scale);
  return g;
}

// Helper: cute 5-petal sakura blossom
function createSakuraFlower(scale = 1) {
  const g = new THREE.Group();
  const pMat = velvetMat(0xffb8d2, 0.38);
  const cMat = glossyMat(0xffe885, 0.25);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), pMat);
    petal.scale.set(0.85, 1.18, 0.45);
    petal.position.set(Math.cos(a) * 0.085, Math.sin(a) * 0.085, 0);
    petal.rotation.z = a - Math.PI / 2;
    g.add(petal);
  }
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 12), cMat);
  center.position.z = 0.025;
  g.add(center);
  g.scale.setScalar(scale);
  return g;
}

// Helper: build soft mochi-shaped head (wider squishy cheeks at bottom!)
function createMochiHeadGeometry(radius = 0.62) {
  const geo = new THREE.SphereGeometry(radius, 36, 28);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const yn = y / radius; // -1..1
    // Chubby squishy cheeks in lower half, gently tapered crown on top
    const cheekFactor = 1.07 + Math.max(0, -yn) * 0.1 - Math.max(0, yn) * 0.04;
    const heightFactor = 0.91;
    const depthFactor = 0.94 + Math.max(0, -yn) * 0.04;
    pos.setXYZ(i, x * cheekFactor, y * heightFactor, z * depthFactor);
  }
  geo.computeVertexNormals();
  return geo;
}

// Helper: cute rounded animal ear (never harsh pointy cone!)
function createSoftCatEar(outerMat, innerMat) {
  const g = new THREE.Group();
  const outer = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 18), outerMat);
  outer.scale.set(0.88, 1.32, 0.56);
  outer.castShadow = true;
  const inner = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 14), innerMat);
  inner.scale.set(0.82, 1.24, 0.35);
  inner.position.set(0, -0.02, 0.085);
  g.add(outer, inner);
  return g;
}

// ---------- CREATE SUPER-KAWAII 3D CHARACTER ----------
export function createCharacter3D(type, options = {}) {
  const { isChef = false, isVip = false } = options;
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const palettes = {
    chibi:    { body: 0xfff5f9, head: 0xffece2, foot: 0xff92b5, apron: 0xff9ebb, iris: '#8B4A5E', lashes: true,  mouth: 'smile' },
    cat:      { body: 0xfffdf9, head: 0xfffdf9, foot: 0xffd6e7, apron: 0xffa6c4, iris: '#6D4337', lashes: true,  mouth: 'cat'   },
    dog:      { body: 0xfde8c4, head: 0xfde8c4, foot: 0xe8b982, apron: 0xb4efe2, iris: '#6A4131', lashes: false, mouth: 'puppy' },
    panda:    { body: 0xfffdf9, head: 0xfffdf9, foot: 0x8b6b61, apron: 0xffa6c4, iris: '#5B3A31', lashes: false, mouth: 'cat'   },
    bunny:    { body: 0xffdce9, head: 0xffdce9, foot: 0xffb3cc, apron: 0xffe8a3, iris: '#8E4962', lashes: true,  mouth: 'cat'   },
    capybara: { body: 0xdeb07e, head: 0xdeb07e, foot: 0xbc8c5b, apron: 0xb8f2e6, iris: '#5A3A2E', lashes: false, mouth: 'cat'   },
    vip_cat:  { body: 0xfffdf9, head: 0xfffdf9, foot: 0xffe296, apron: 0xff75a0, iris: '#7A4260', lashes: true,  mouth: 'cat'   },
  };
  const pal = palettes[type] || palettes.cat;

  const bodyMat = velvetMat(pal.body, 0.52);
  const headMat = velvetMat(pal.head, 0.48);
  const footMat = velvetMat(pal.foot, 0.48);
  const apronMat = velvetMat(pal.apron, 0.46);
  const pinkMat = velvetMat(0xffa6c4, 0.45);
  const berryMat = glossyMat(0xff5c8d, 0.25);
  const cocoaMat = glossyMat(0x5b3a31, 0.22);
  const whiteMat = velvetMat(0xffffff, 0.46);
  const creamMat = velvetMat(0xfff8f2, 0.46);
  const goldMat = glossyMat(0xffd66b, 0.22, 0.28);

  // Soft contact shadow disc right under feet
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.46, 24),
    new THREE.MeshBasicMaterial({ color: 0xd98aa6, transparent: true, opacity: 0.22, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.01;
  root.add(shadowDisc);

  // Adorable chubby stubby feet (with pink paw pads for animals!)
  const footGeo = new THREE.SphereGeometry(0.155, 18, 16);
  footGeo.scale(0.95, 0.72, 1.25);
  [-0.17, 0.17].forEach((fx) => {
    const foot = new THREE.Mesh(footGeo, footMat);
    foot.position.set(fx, 0.11, 0.06);
    foot.castShadow = true;
    bodyPivot.add(foot);
    if (type === 'chibi') {
      // Cute little Mary-Jane shoe strap & button
      const bow = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), creamMat);
      bow.position.set(fx, 0.17, 0.18);
      bodyPivot.add(bow);
    } else {
      // Tiny toe detail
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), pinkMat);
      pad.scale.set(1.1, 0.7, 0.4);
      pad.position.set(fx, 0.11, 0.22);
      bodyPivot.add(pad);
    }
  });

  // Compact pear-shaped cute chibi torso (big head / cute small body = Sanrio/Nendoroid ratio!)
  const torsoGeo = new THREE.SphereGeometry(0.39, 26, 22);
  const tPos = torsoGeo.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    const x = tPos.getX(i), y = tPos.getY(i), z = tPos.getZ(i);
    const yn = y / 0.39;
    const w = 0.94 + Math.max(0, -yn) * 0.18 - Math.max(0, yn) * 0.16;
    tPos.setXYZ(i, x * w, y * 1.06, z * w * 0.92);
  }
  torsoGeo.computeVertexNormals();
  const torso = new THREE.Mesh(torsoGeo, isChef && type === 'chibi' ? creamMat : bodyMat);
  torso.position.set(0, 0.5, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  if (isChef) {
    // Frilly pastel chef dress / apron skirt
    const skirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.31, 0.46, 0.34, 24),
      apronMat
    );
    skirt.position.set(0, 0.38, 0.02);
    skirt.castShadow = true;
    bodyPivot.add(skirt);

    // Scalloped white lace frills around hem (14 cute puffs!)
    const frillGeo = new THREE.SphereGeometry(0.075, 12, 10);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const puff = new THREE.Mesh(frillGeo, creamMat);
      puff.position.set(Math.cos(a) * 0.43, 0.22, 0.02 + Math.sin(a) * 0.41);
      bodyPivot.add(puff);
    }

    // Apron bib front
    const bib = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.1), apronMat);
    bib.position.set(0, 0.64, 0.28);
    bodyPivot.add(bib);

    // Peter Pan white collar (2 cute rounded petals!)
    [-0.14, 0.14].forEach((cx) => {
      const col = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), whiteMat);
      col.scale.set(1.2, 0.42, 0.95);
      col.position.set(cx, 0.83, 0.21);
      col.rotation.z = cx < 0 ? 0.22 : -0.22;
      bodyPivot.add(col);
    });

    // Cute front satin bow or strawberry charm
    const frontBow = createRibbonBow(type === 'dog' ? 0xff8fb1 : 0xff6b9d, 0xffd6e7, 0.78);
    frontBow.position.set(0, 0.76, 0.36);
    bodyPivot.add(frontBow);

    // Tiny strawberry pocket emblem on skirt
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), berryMat);
    berry.scale.set(0.95, 1.12, 0.65);
    berry.position.set(0, 0.44, 0.42);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), velvetMat(0x78dcb4, 0.45));
    leaf.scale.set(1.3, 0.45, 0.6);
    leaf.position.set(0, 0.51, 0.42);
    bodyPivot.add(berry, leaf);

    // Big cute bow on the back
    const backBow = createRibbonBow(0xff7aa6, 0xffd6e7, 1.15);
    backBow.position.set(0, 0.5, -0.37);
    backBow.rotation.y = Math.PI;
    bodyPivot.add(backBow);
  } else {
    // Customer cute neck ribbon + golden bell (or VIP royal velvet cape!)
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.052, 12, 24),
      isVip ? berryMat : pinkMat
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.82, 0);
    bodyPivot.add(collar);

    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 14), goldMat);
    bell.position.set(0, 0.78, 0.31);
    bodyPivot.add(bell);

    if (isVip) {
      // Royal pink cape with fluffy white trim
      const cape = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.5, 0.52, 20, 1, true, Math.PI * 0.65, Math.PI * 1.7),
        velvetMat(0xff6b9d, 0.42, { side: THREE.DoubleSide })
      );
      cape.position.set(0, 0.52, -0.04);
      bodyPivot.add(cape);
    }
  }

  // Cute Chubby Arms with Puff Sleeves (for chef)
  const armMat = type === 'panda' ? velvetMat(0x8b6b61, 0.5) : type === 'chibi' ? headMat : bodyMat;
  const armGeo = new THREE.CapsuleGeometry(0.095, 0.16, 10, 14);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.36, 0.7, 0.04);
  if (isChef && type === 'chibi') {
    const sleeveL = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 14), pinkMat);
    sleeveL.position.set(-0.02, 0.02, 0);
    leftArmPivot.add(sleeveL);
  }
  const leftArm = new THREE.Mesh(armGeo, armMat);
  leftArm.position.set(-0.05, -0.1, 0.05);
  leftArm.rotation.z = 0.42;
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);
  bodyPivot.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.36, 0.7, 0.04);
  if (isChef && type === 'chibi') {
    const sleeveR = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 14), pinkMat);
    sleeveR.position.set(0.02, 0.02, 0);
    rightArmPivot.add(sleeveR);
  }
  const rightArm = new THREE.Mesh(armGeo, armMat);
  rightArm.position.set(0.05, -0.1, 0.05);
  rightArm.rotation.z = -0.42;
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);

  // Cute pastel whisk / strawberry spoon in chef's right paw
  if (isChef) {
    const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.2, 8, 10), goldMat);
    handle.position.set(0.12, -0.02, 0.16);
    handle.rotation.x = 0.55;
    const wireMat = glossyMat(0xffffff, 0.2, 0.2);
    const whiskGroup = new THREE.Group();
    whiskGroup.position.set(0.12, 0.12, 0.24);
    for (let i = 0; i < 3; i++) {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.014, 8, 16), wireMat);
      loop.scale.set(0.75, 1.25, 1);
      loop.rotation.y = (i / 3) * Math.PI;
      whiskGroup.add(loop);
    }
    rightArmPivot.add(handle, whiskGroup);
  }
  bodyPivot.add(rightArmPivot);

  // Cute Tails for animals
  let tailPivot = null;
  if (type === 'cat' || type === 'vip_cat') {
    tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.36, -0.36);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.06, -0.18),
      new THREE.Vector3(0, 0.22, -0.28),
      new THREE.Vector3(0, 0.36, -0.22),
    ]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.065, 10, false), bodyMat);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 12), pinkMat);
    tip.position.set(0, 0.36, -0.22);
    tailPivot.add(tail, tip);
    bodyPivot.add(tailPivot);
  } else if (type === 'dog') {
    tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.38, -0.35);
    const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.15, 10, 12), velvetMat(0xe5ad72, 0.5));
    t.rotation.x = -0.8;
    t.position.set(0, 0.08, -0.1);
    tailPivot.add(t);
    bodyPivot.add(tailPivot);
  } else if (type === 'panda' || type === 'bunny') {
    const pom = new THREE.Mesh(
      new THREE.SphereGeometry(0.115, 14, 14),
      type === 'panda' ? velvetMat(0x8b6b61, 0.5) : whiteMat
    );
    pom.position.set(0, 0.34, -0.4);
    bodyPivot.add(pom);
  }

  // ---------- BIG ADORABLE MOCHI HEAD ----------
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.32, 0);
  bodyPivot.add(headGroup);

  const head = new THREE.Mesh(createMochiHeadGeometry(0.62), headMat);
  head.castShadow = true;
  head.receiveShadow = true;
  headGroup.add(head);

  // ---------- SPECIES & CHIBI HAIR / EARS ----------
  if (type === 'chibi') {
    const hairMain = velvetMat(0xff9abc, 0.42);
    const hairDeep = velvetMat(0xff7ea8, 0.42);

    // Smooth enveloping back hair cap
    const backHair = new THREE.Mesh(createMochiHeadGeometry(0.655), hairMain);
    backHair.position.set(0, 0.05, -0.09);
    backHair.castShadow = true;
    headGroup.add(backHair);

    // Soft sculpted curved bangs (5 tapered locks framing forehead nicely!)
    const bangSpecs = [
      { x: -0.38, y: 0.3,  z: 0.41, sx: 0.16, sy: 0.22, rz: 0.28 },
      { x: -0.19, y: 0.36, z: 0.48, sx: 0.15, sy: 0.2,  rz: 0.12 },
      { x:  0.0,  y: 0.37, z: 0.51, sx: 0.16, sy: 0.21, rz: 0.0  },
      { x:  0.19, y: 0.36, z: 0.48, sx: 0.15, sy: 0.2,  rz: -0.12 },
      { x:  0.38, y: 0.3,  z: 0.41, sx: 0.16, sy: 0.22, rz: -0.28 },
    ];
    bangSpecs.forEach((b) => {
      const lock = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 14), hairMain);
      lock.scale.set(b.sx, b.sy, 0.12);
      lock.position.set(b.x, b.y, b.z);
      lock.rotation.z = b.rz;
      headGroup.add(lock);
    });

    // Cute soft cheek-framing side locks (tapered droplets)
    [-0.56, 0.56].forEach((sx) => {
      const side = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.28, 10, 14), hairMain);
      side.position.set(sx, -0.04, 0.2);
      side.rotation.z = sx < 0 ? 0.1 : -0.1;
      headGroup.add(side);
    });

    // Plump twin odango hair buns + adorable satin ribbons!
    [-0.56, 0.56].forEach((bx) => {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 18), hairDeep);
      bun.position.set(bx, 0.38, -0.06);
      bun.castShadow = true;
      const bow = createRibbonBow(0xffe8a3, 0xff75a0, 0.85);
      bow.position.set(bx * 0.82, 0.29, 0.16);
      bow.rotation.z = bx < 0 ? 0.35 : -0.35;
      bow.rotation.y = bx < 0 ? -0.35 : 0.35;
      headGroup.add(bun, bow);
    });
  } else if (type === 'cat' || type === 'vip_cat') {
    // Soft plush rounded kitty ears
    [-0.39, 0.39].forEach((ex) => {
      const ear = createSoftCatEar(headMat, pinkMat);
      ear.position.set(ex, 0.48, 0.02);
      ear.rotation.z = ex < 0 ? 0.34 : -0.34;
      headGroup.add(ear);
    });
    // Adorable forehead fur tuft
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), headMat);
    tuft.scale.set(0.75, 1.25, 0.6);
    tuft.position.set(0.03, 0.55, 0.28);
    tuft.rotation.z = -0.25;
    headGroup.add(tuft);

    // Tiny glossy pink heart-button nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 12), berryMat);
    nose.scale.set(1.25, 0.8, 0.65);
    nose.position.set(0, -0.06, 0.59);
    headGroup.add(nose);

    // Delicate pastel cocoa whiskers
    const wMat = velvetMat(0xb2878c, 0.5);
    [-1, 1].forEach((side) => {
      [-0.035, 0.045].forEach((wy) => {
        const w = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.16, 4, 8), wMat);
        w.rotation.z = Math.PI / 2 + side * (wy > 0 ? 0.14 : -0.14);
        w.position.set(side * 0.51, -0.08 + wy, 0.44);
        headGroup.add(w);
      });
    });
  } else if (type === 'dog') {
    // Super fluffy floppy caramel puppy ears clearly visible framing both cheeks!
    const earMat = velvetMat(0xe5ad74, 0.52);
    [-0.64, 0.64].forEach((ex) => {
      const earGroup = new THREE.Group();
      earGroup.position.set(ex, 0.18, 0.08);
      earGroup.rotation.z = ex < 0 ? -0.26 : 0.26;
      const top = new THREE.Mesh(new THREE.CapsuleGeometry(0.155, 0.34, 12, 16), earMat);
      top.position.y = -0.18;
      top.castShadow = true;
      const fluff = new THREE.Mesh(new THREE.SphereGeometry(0.185, 16, 14), earMat);
      fluff.scale.set(1.05, 0.92, 0.85);
      fluff.position.y = -0.36;
      earGroup.add(top, fluff);
      headGroup.add(earGroup);
    });
    // Cute curly hair tuft on forehead
    const tuft1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), headMat);
    tuft1.position.set(-0.05, 0.55, 0.25);
    const tuft2 = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), headMat);
    tuft2.position.set(0.07, 0.53, 0.29);
    headGroup.add(tuft1, tuft2);

    // Chubby soft cream puppy muzzle (figure-8 cheeks)
    [-0.08, 0.08].forEach((mx) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 14), creamMat);
      puff.scale.set(1.12, 0.88, 0.72);
      puff.position.set(mx, -0.12, 0.52);
      headGroup.add(puff);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 14), cocoaMat);
    nose.scale.set(1.22, 0.82, 0.78);
    nose.position.set(0, -0.055, 0.625);
    headGroup.add(nose);
  } else if (type === 'panda') {
    const patchMat = velvetMat(0x8b6b61, 0.52);
    // Plump round cocoa-milk panda ears
    [-0.44, 0.44].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 16), patchMat);
      ear.scale.set(1.02, 0.96, 0.75);
      ear.position.set(ex, 0.48, -0.02);
      ear.castShadow = true;
      headGroup.add(ear);
    });
    // Cute sakura blossom tucked behind panda's left ear!
    const flower = createSakuraFlower(0.95);
    flower.position.set(-0.37, 0.45, 0.22);
    flower.rotation.z = 0.25;
    flower.rotation.y = -0.35;
    headGroup.add(flower);

    // Soft slanted teardrop eye patches
    [-0.24, 0.24].forEach((px) => {
      const patch = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 16), patchMat);
      patch.scale.set(1.05, 0.92, 0.24);
      patch.position.set(px, 0.01, 0.555);
      patch.rotation.z = px < 0 ? 0.26 : -0.26;
      headGroup.add(patch);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), cocoaMat);
    nose.scale.set(1.28, 0.78, 0.68);
    nose.position.set(0, -0.07, 0.605);
    headGroup.add(nose);
  } else if (type === 'bunny') {
    // Super cute pink bunny with one playfully bent ear!
    const leftEar = new THREE.Group();
    leftEar.position.set(-0.23, 0.52, 0);
    leftEar.rotation.z = 0.16;
    const lMain = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.42, 12, 16), headMat);
    lMain.position.y = 0.26;
    lMain.castShadow = true;
    const lIn = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.28, 10, 12), pinkMat);
    lIn.position.set(0, 0.24, 0.07);
    leftEar.add(lMain, lIn);

    // Playful floppy right bunny ear with smooth rounded fold!
    const rightEar = new THREE.Group();
    rightEar.position.set(0.24, 0.52, 0);
    rightEar.rotation.z = -0.16;
    const rBase = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.2, 10, 14), headMat);
    rBase.position.y = 0.14;
    const rJoint = new THREE.Mesh(new THREE.SphereGeometry(0.122, 14, 12), headMat);
    rJoint.position.set(0.02, 0.26, 0.02);
    const rTip = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.24, 10, 14), headMat);
    rTip.position.set(0.13, 0.22, 0.06);
    rTip.rotation.z = -1.15;
    rTip.rotation.x = 0.25;
    rightEar.add(rBase, rJoint, rTip);

    const earBow = createRibbonBow(0xff75a0, 0xffe8a3, 0.8);
    earBow.position.set(-0.28, 0.56, 0.18);
    earBow.rotation.z = 0.22;

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 12), berryMat);
    nose.scale.set(1.2, 0.8, 0.65);
    nose.position.set(0, -0.06, 0.59);
    headGroup.add(leftEar, rightEar, earBow, nose);
  } else if (type === 'capybara') {
    [-0.43, 0.43].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 14), velvetMat(0xbc8c5b, 0.52));
      ear.scale.set(1.0, 0.9, 0.65);
      ear.position.set(ex, 0.44, -0.04);
      headGroup.add(ear);
    });
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 16), velvetMat(0xebc69a, 0.5));
    snout.scale.set(1.22, 0.82, 0.78);
    snout.position.set(0, -0.1, 0.49);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 12), cocoaMat);
    nose.scale.set(1.3, 0.75, 0.7);
    nose.position.set(0, -0.04, 0.64);
    // Glossy little yuzu orange + 2 leaves sitting on capybara's head!
    const orange = new THREE.Mesh(new THREE.SphereGeometry(0.155, 18, 16), glossyMat(0xffa447, 0.28));
    orange.scale.set(1.08, 0.88, 1.08);
    orange.position.set(0, 0.63, 0.04);
    const leaf1 = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), velvetMat(0x74d9ad, 0.42));
    leaf1.scale.set(1.45, 0.4, 0.75);
    leaf1.position.set(0.08, 0.75, 0.06);
    leaf1.rotation.z = 0.25;
    headGroup.add(snout, nose, orange, leaf1);
  }

  // ---------- SPARKLING KAWAII FACE STICKERS ----------
  const faceZ = type === 'panda' ? 0.598 : 0.585;
  const eyeStyle = type === 'capybara' ? 'chill' : 'sparkle';
  const eyeSize = type === 'chibi' ? 0.29 : 0.255;

  const eyesOpen = new THREE.Group();
  const eyesHappy = new THREE.Group();
  eyesHappy.visible = false;

  [-0.245, 0.245].forEach((ex, idx) => {
    const side = idx === 0 ? 'left' : 'right';
    const openTex = getEyeTexture(pal.iris, pal.lashes, side, eyeStyle);
    const openEye = createSticker(openTex, eyeSize, eyeSize);
    openEye.position.set(ex, 0.015, faceZ);
    openEye.rotation.y = ex < 0 ? -0.26 : 0.26;
    eyesOpen.add(openEye);

    const happyTex = getEyeTexture(pal.iris, pal.lashes, side, 'happy');
    const happyEye = createSticker(happyTex, eyeSize, eyeSize);
    happyEye.position.set(ex, 0.02, faceZ + 0.005);
    happyEye.rotation.y = ex < 0 ? -0.26 : 0.26;
    eyesHappy.add(happyEye);
  });
  headGroup.add(eyesOpen, eyesHappy);

  // Soft Airbrushed Kawaii Blush Cheeks (zero clunky protruding spheres!)
  const blushTex = getBlushTexture(type === 'dog' || type === 'capybara' ? '255, 148, 166' : '255, 130, 172');
  [-0.39, 0.39].forEach((bx) => {
    const blush = createSticker(blushTex, 0.24, 0.16);
    blush.position.set(bx, -0.115, 0.535);
    blush.rotation.y = bx < 0 ? -0.44 : 0.44;
    headGroup.add(blush);
  });

  // Delicate Smile & Happy Open Smile
  const mouthZ = type === 'dog' || type === 'capybara' ? 0.625 : 0.595;
  const mouthY = type === 'dog' ? -0.155 : -0.14;
  const mouthNormal = createSticker(getMouthTexture(pal.mouth), 0.21, 0.16);
  mouthNormal.position.set(0, mouthY, mouthZ);
  const mouthHappy = createSticker(getMouthTexture('happy'), 0.21, 0.17);
  mouthHappy.position.set(0, mouthY - 0.005, mouthZ + 0.004);
  mouthHappy.visible = false;
  headGroup.add(mouthNormal, mouthHappy);

  // ---------- STYLISH MINI CHEF HAT (TILTED WITH STRAWBERRY RIBBON) ----------
  if (isChef) {
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0.05, 0.56, 0.02);
    hatGroup.rotation.z = -0.09; // Charming slight jaunty tilt!
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.15, 24), creamMat);
    band.castShadow = true;
    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.306, 0.306, 0.05, 24), pinkMat);
    ribbon.position.y = -0.035;

    // Fluffy cloud-like toque crown (5 soft puffs)
    const pCenter = new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 16), whiteMat);
    pCenter.position.set(0, 0.2, 0);
    pCenter.castShadow = true;
    hatGroup.add(band, ribbon, pCenter);

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), whiteMat);
      puff.position.set(Math.cos(a) * 0.16, 0.13, Math.sin(a) * 0.14);
      puff.castShadow = true;
      hatGroup.add(puff);
    }

    // Tiny strawberry pin on chef hat ribbon!
    const hatBerry = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 12), berryMat);
    hatBerry.position.set(0.22, -0.02, 0.22);
    const hatLeaf = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), velvetMat(0x7adcb8, 0.4));
    hatLeaf.position.set(0.22, 0.035, 0.22);
    hatGroup.add(hatBerry, hatLeaf);

    headGroup.add(hatGroup);
  }

  // ---------- VIP ROYAL GOLDEN CROWN ----------
  if (isVip) {
    const crown = new THREE.Group();
    crown.position.set(0, 0.58, 0.02);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.18, 0.13, 20), goldMat);
    crown.add(base);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.15, 10), goldMat);
      spike.position.set(Math.cos(a) * 0.17, 0.12, Math.sin(a) * 0.17);
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), whiteMat);
      pearl.position.set(Math.cos(a) * 0.17, 0.2, Math.sin(a) * 0.17);
      crown.add(spike, pearl);
    }
    const gem = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), berryMat);
    gem.position.set(0, 0.02, 0.2);
    crown.add(gem);
    headGroup.add(crown);
  }

  root.userData = {
    type,
    bodyPivot,
    headGroup,
    leftArmPivot,
    rightArmPivot,
    tailPivot,
    eyesOpen,
    eyesHappy,
    mouthNormal,
    mouthHappy,
    happyTimer: 0,
    phase: Math.random() * Math.PI * 2,
  };

  return root;
}

// ---------- CUTE 3D MINIATURE FOOD ITEMS ----------
export function createFoodMesh3D(itemId) {
  const g = new THREE.Group();

  if (itemId === 'boba_pink' || itemId === 'boba_matcha') {
    const teaColor = itemId === 'boba_pink' ? 0xffa6c4 : 0xa5e6cb;
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.17, 0.48, 22),
      glossyMat(teaColor, 0.2, 0.04)
    );
    cup.position.y = 0.25;
    cup.castShadow = true;
    const foam = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.24, 0.09, 22), velvetMat(0xfff9f5, 0.35));
    foam.position.y = 0.5;
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.36, 12), glossyMat(0xff6b9d, 0.25));
    straw.position.set(0.05, 0.64, 0);
    straw.rotation.z = -0.18;
    const pearlMat = glossyMat(0x5c3d34, 0.18);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), pearlMat);
      p.position.set(Math.cos(a) * 0.12, 0.08, Math.sin(a) * 0.12);
      g.add(p);
    }
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), glossyMat(0xff5c8d, 0.22));
    berry.position.set(-0.07, 0.57, 0.04);
    g.add(cup, foam, straw, berry);
  } else if (itemId === 'cupcake') {
    const liner = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.18, 0.24, 20), velvetMat(0xffb3c6, 0.45));
    liner.position.y = 0.13;
    liner.castShadow = true;
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14), velvetMat(0xfff7f2, 0.38));
    s1.scale.set(1, 0.55, 1);
    s1.position.y = 0.28;
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), velvetMat(0xffd6e7, 0.36));
    s2.scale.set(1, 0.6, 1);
    s2.position.y = 0.38;
    const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 14), velvetMat(0xff9ebb, 0.35));
    s3.scale.set(1, 0.7, 1);
    s3.position.y = 0.47;
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 14), glossyMat(0xff4d84, 0.2));
    berry.position.y = 0.57;
    g.add(liner, s1, s2, s3, berry);
  } else if (itemId === 'pancake') {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.05, 24), glossyMat(0xfff9f6, 0.22));
    plate.position.y = 0.03;
    g.add(plate);
    [0.09, 0.18, 0.27].forEach((py, idx) => {
      const cake = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26 - idx * 0.015, 0.27 - idx * 0.015, 0.08, 22),
        velvetMat(idx === 2 ? 0xfbe0a2 : 0xf2bf74, 0.45)
      );
      cake.position.y = py;
      cake.castShadow = true;
      g.add(cake);
    });
    const butter = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.07, 0.13), glossyMat(0xffe97a, 0.24));
    butter.position.y = 0.34;
    butter.rotation.y = 0.4;
    const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), glossyMat(0xff5c8d, 0.22));
    b1.position.set(-0.14, 0.34, 0.06);
    const b2 = b1.clone();
    b2.position.set(0.14, 0.34, -0.04);
    g.add(butter, b1, b2);
  } else if (itemId === 'macaron') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.2, 0.34), velvetMat(0xffe4ef, 0.4));
    box.position.y = 0.11;
    box.castShadow = true;
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.07, 0.36), velvetMat(0xff75a0, 0.35));
    ribbon.position.y = 0.11;
    g.add(box, ribbon);
    const colors = [0xff9ebb, 0xffe8a3, 0xb8f2e6];
    colors.forEach((col, i) => {
      const mac = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.11, 18), velvetMat(col, 0.38));
      mac.position.set((i - 1) * 0.17, 0.24, 0);
      mac.rotation.z = 0.2;
      g.add(mac);
    });
  }

  return g;
}

// ---------- MAIN 3D CAFÉ SCENE CONTROLLER ----------
export class CafeScene3D {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.mode = 'menu';
    this.clock = new THREE.Clock();
    this.time = 0;

    // Camera targets
    this.camPosTarget = new THREE.Vector3(0, 2.08, 6.45);
    this.camLookTarget = new THREE.Vector3(0, 0.68, 0.35);
    this.camLookCurrent = new THREE.Vector3(0, 0.68, 0.35);

    // Interactive menu rotation
    this.chefPreviewYaw = -0.15;
    this.userHasDraggedChef = false;
    this.isDragging = false;
    this.pointerDownPos = { x: 0, y: 0 };
    this.lastDragX = 0;

    // Dynamic actors
    this.chefMesh = null;
    this.chefType = 'chibi';
    this.chefCooking = false;
    this.chefTargetX = 0;
    this.focusedStation = null;
    this.stationMeshes = {};
    this.stationSteam = [];
    this.stationPancake3D = null;
    this.stationPancakeFlip = 0; // 0..1 when flipping in 3D!
    this.stationBobaCup3D = null;
    this.chefAction = {
      type: 'idle',
      timer: 0,
      dir: 1,
      nx: 0,
      ny: 0,
      holding: false,
      whiskAngle: 0,
      needle: 0.5,
    };
    this.customers = new Map();
    this.trayMeshes = [null, null];
    this.particles = [];
    this.decorGroups = {};
    this.luckyCatArm = null;
    this.fairyBulbs = [];

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this.initRenderer();
    this.initLights();
    this.buildCafeEnvironment();
    this.setChef('chibi');
    this.bindPointerEvents();
    this.onResize();
    window.addEventListener('resize', () => this.onResize());
  }

  initRenderer() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xffe9f2);
    this.scene.fog = new THREE.Fog(0xffe9f2, 13, 25);

    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
    this.camera.position.copy(this.camPosTarget);
    this.camera.lookAt(this.camLookCurrent);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
  }

  initLights() {
    const hemi = new THREE.HemisphereLight(0xfffbfd, 0xffcce2, 1.45);
    this.scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xfff8f2, 1.1);
    dir.position.set(4.2, 8.2, 6.5);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 1;
    dir.shadow.camera.far = 22;
    dir.shadow.camera.left = -7;
    dir.shadow.camera.right = 7;
    dir.shadow.camera.top = 7;
    dir.shadow.camera.bottom = -5;
    dir.shadow.bias = -0.0008;
    this.scene.add(dir);

    const rim = new THREE.DirectionalLight(0xffa6c9, 0.72);
    rim.position.set(-4.5, 4.2, -3.5);
    this.scene.add(rim);
  }

  buildCafeEnvironment() {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 20),
      velvetMat(0xffeef5, 0.8)
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Back wall with pastel pink & cream stripes
    const wallGroup = new THREE.Group();
    wallGroup.position.set(0, 3.2, -3.2);
    const stripeCount = 16;
    for (let i = 0; i < stripeCount; i++) {
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 7.2, 0.25),
        velvetMat(i % 2 === 0 ? 0xfff5f9 : 0xffe0ec, 0.78)
      );
      stripe.position.x = (i - stripeCount / 2 + 0.5) * 1.15;
      stripe.receiveShadow = true;
      wallGroup.add(stripe);
    }
    this.scene.add(wallGroup);

    // Cute Back Shelves with pastel pastry jars
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.16, 0.6), velvetMat(0xffd6e7, 0.45));
    shelf.position.set(0, 2.55, -2.85);
    shelf.castShadow = true;
    this.scene.add(shelf);

    const jarColors = [0xff9ebb, 0xffe8a3, 0xb8f2e6, 0xffb3c6, 0xffe0ec, 0xc8f4e8];
    jarColors.forEach((col, idx) => {
      const jx = -2.4 + idx * 0.96;
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.36, 16), glossyMat(col, 0.28));
      jar.position.set(jx, 2.82, -2.82);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 16), velvetMat(0xfff7f2, 0.4));
      lid.position.set(jx, 3.03, -2.82);
      this.scene.add(jar, lid);
    });

    // Scalloped Pink & Cream Awning
    const awningGroup = new THREE.Group();
    awningGroup.position.set(0, 3.65, -0.45);
    for (let i = -5; i <= 5; i++) {
      const col = i % 2 === 0 ? 0xffa6c4 : 0xfff8f4;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.14, 1.8), velvetMat(col, 0.45));
      panel.position.set(i * 0.82, 0.25, -0.5);
      panel.rotation.x = 0.28;
      panel.castShadow = true;
      const scallop = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.16, 16), velvetMat(col, 0.45));
      scallop.rotation.x = Math.PI / 2;
      scallop.position.set(i * 0.82, 0.0, 0.36);
      awningGroup.add(panel, scallop);
    }
    this.scene.add(awningGroup);

    // Main Café Counter Desk
    this.counterGroup = new THREE.Group();
    const deskBase = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.15, 1.35), velvetMat(0xfff7f2, 0.52));
    deskBase.position.set(0, 0.58, 0.35);
    deskBase.castShadow = true;
    deskBase.receiveShadow = true;
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.18, 1.55), velvetMat(0xffc9de, 0.38));
    deskTop.position.set(0, 1.2, 0.35);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    for (let i = -2; i <= 2; i++) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.72, 0.06), velvetMat(0xffe4ef, 0.45));
      panel.position.set(i * 1.28, 0.56, 1.04);
      this.counterGroup.add(panel);
    }
    this.traySpots = [-0.65, 0.65];
    this.traySpots.forEach((tx) => {
      const mat = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 24), glossyMat(0xfff9fc, 0.3));
      mat.position.set(tx, 1.305, 0.48);
      this.counterGroup.add(mat);
    });
    this.counterGroup.add(deskBase, deskTop);
    this.buildCounterStations3D();
    this.scene.add(this.counterGroup);

    // Giant Macaron Pedestal with piped cream pearls (for Menu Character Select!)
    this.pedestalGroup = new THREE.Group();
    this.pedestalGroup.position.set(0, 0, 0.35);
    const macBot = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.02, 0.22, 32), velvetMat(0xff9ebb, 0.42));
    macBot.position.y = 0.11;
    macBot.receiveShadow = true;
    const macCream = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.14, 32), velvetMat(0xfff8f2, 0.38));
    macCream.position.y = 0.28;
    const macTop = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.06, 0.22, 32), velvetMat(0xffbed3, 0.38));
    macTop.position.y = 0.45;
    macTop.receiveShadow = true;
    macTop.castShadow = true;
    // Cute cream puffs piped around macaron filling!
    const puffGeo = new THREE.SphereGeometry(0.085, 12, 10);
    const puffMat = velvetMat(0xfffaf6, 0.38);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const puff = new THREE.Mesh(puffGeo, puffMat);
      puff.position.set(Math.cos(a) * 1.0, 0.28, Math.sin(a) * 1.0);
      this.pedestalGroup.add(puff);
    }
    this.pedestalGroup.add(macBot, macCream, macTop);
    this.scene.add(this.pedestalGroup);

    this.buildDecorations();
  }

  buildCounterStations3D() {
    this.stationPositions = {
      boba: -2.45,
      cupcake: -1.45,
      pancake: 1.45,
      macaron: 2.45,
    };

    const tagStation = (group, id) => {
      group.userData.stationId = id;
      group.traverse((ch) => {
        ch.userData.stationId = id;
      });
      this.stationMeshes[id] = group;
      this.counterGroup.add(group);
    };

    // 1. BOBA MILK TEA MACHINE 3D (x = -2.45)
    const bobaG = new THREE.Group();
    bobaG.position.set(this.stationPositions.boba, 1.3, 0.28);
    const bBase = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.56), velvetMat(0xffb8cf, 0.4));
    bBase.position.y = 0.39;
    bBase.castShadow = true;
    const bTop = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.14, 0.62), velvetMat(0xfff7f2, 0.38));
    bTop.position.y = 0.82;
    const bSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.16, 12), glossyMat(0xff6b9d, 0.25));
    bSpout.position.set(0, 0.56, 0.3);
    const bTank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.34, 16),
      glossyMat(0xffd6e7, 0.18, 0.05, { transparent: true, opacity: 0.85 })
    );
    bTank.position.set(-0.14, 1.04, 0);
    const bTank2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.3, 16),
      glossyMat(0xb8f2e6, 0.18, 0.05, { transparent: true, opacity: 0.85 })
    );
    bTank2.position.set(0.16, 1.02, 0);
    const bCup = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.22, 14), glossyMat(0xff9ebb, 0.24));
    bCup.position.set(0, 0.12, 0.32);
    this.stationBobaCup3D = bCup;
    bobaG.add(bBase, bTop, bSpout, bTank, bTank2, bCup);
    tagStation(bobaG, 'boba');

    // 2. MINI CUPCAKE OVEN 3D (x = -1.45)
    const cupG = new THREE.Group();
    cupG.position.set(this.stationPositions.cupcake, 1.3, 0.28);
    const ovenBody = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.62, 0.54), velvetMat(0xffcde0, 0.42));
    ovenBody.position.y = 0.31;
    ovenBody.castShadow = true;
    const ovenWin = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.32, 0.06),
      new THREE.MeshStandardMaterial({ color: 0xfff0c2, emissive: 0xffcf70, emissiveIntensity: 0.55, roughness: 0.25 })
    );
    ovenWin.position.set(-0.06, 0.32, 0.26);
    const knob1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 12), glossyMat(0xff75a0, 0.25));
    knob1.rotation.x = Math.PI / 2;
    knob1.position.set(0.26, 0.4, 0.28);
    const knob2 = knob1.clone();
    knob2.position.y = 0.24;
    const miniCake = createFoodMesh3D('cupcake');
    miniCake.scale.setScalar(0.58);
    miniCake.position.set(0, 0.62, 0);
    cupG.add(ovenBody, ovenWin, knob1, knob2, miniCake);
    tagStation(cupG, 'cupcake');

    // 3. PANCAKE GRIDDLE 3D (x = +1.45)
    const panG = new THREE.Group();
    panG.position.set(this.stationPositions.pancake, 1.3, 0.28);
    const stove = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 0.6), velvetMat(0xffb8cf, 0.42));
    stove.position.y = 0.08;
    stove.castShadow = true;
    const griddle = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.31, 0.07, 22), velvetMat(0xfff5f8, 0.35));
    griddle.position.set(0, 0.19, 0);
    const pancakePivot = new THREE.Group();
    pancakePivot.position.set(0, 0.24, 0);
    const pCake = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.21, 0.06, 18), velvetMat(0xf5c377, 0.45));
    const pButter = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.09), glossyMat(0xffe873, 0.25));
    pButter.position.set(0, 0.05, 0);
    pancakePivot.add(pCake, pButter);
    this.stationPancake3D = pancakePivot;
    panG.add(stove, griddle, pancakePivot);
    // Cute rising steam puffs above griddle
    for (let i = 0; i < 3; i++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 })
      );
      puff.position.set((i - 1) * 0.11, 0.42 + i * 0.14, 0);
      puff.userData.phase = i * 2.1;
      panG.add(puff);
      this.stationSteam.push(puff);
    }
    tagStation(panG, 'pancake');

    // 4. MACARON DISPLAY CASE 3D (x = +2.45)
    const macG = new THREE.Group();
    macG.position.set(this.stationPositions.macaron, 1.3, 0.28);
    const trayBase = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 0.56), velvetMat(0xffe4ef, 0.4));
    trayBase.position.y = 0.07;
    trayBase.castShadow = true;
    const dome = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.34, 0.4, 20),
      glossyMat(0xfff9fc, 0.12, 0.02, { transparent: true, opacity: 0.38 })
    );
    dome.position.y = 0.34;
    const macDisplay = createFoodMesh3D('macaron');
    macDisplay.scale.setScalar(0.85);
    macDisplay.position.set(0, 0.14, 0);
    const topBow = createRibbonBow(0xff75a0, 0xffd6e7, 0.85);
    topBow.position.set(0, 0.57, 0);
    macG.add(trayBase, dome, macDisplay, topBow);
    tagStation(macG, 'macaron');
  }

  syncUnlockedStations3D(unlockedIds = []) {
    Object.entries(this.stationMeshes).forEach(([id, group]) => {
      const unlocked = unlockedIds.includes(id);
      group.visible = true;
      group.scale.setScalar(unlocked ? 1 : 0.72);
      group.userData.unlocked = unlocked;
    });
  }

  focusStation(stationId) {
    this.focusedStation = stationId || null;
    this.chefAction = {
      type: 'idle',
      timer: 0,
      dir: 1,
      nx: 0,
      ny: 0,
      holding: false,
      whiskAngle: 0,
      needle: 0.5,
    };
    if (stationId && this.stationPositions[stationId] !== undefined) {
      const sx = this.stationPositions[stationId];
      this.chefTargetX = sx * 0.72;
      this.chefCooking = true;
    } else {
      this.chefTargetX = 0;
      this.chefCooking = false;
    }
    this.applyCameraForViewport(false);
  }

  // Real-time synchronization between player's workbench gesture & the 3D chef + 3D props!
  syncChefAction(payload) {
    if (!payload) return;
    const a = this.chefAction;
    const stationX = this.focusedStation ? this.stationPositions[this.focusedStation] : 0;
    const sparkOrigin = new THREE.Vector3(stationX, 2.05, 0.35);

    switch (payload.type) {
      case 'drag':
        a.type = 'drag';
        a.nx = Math.max(-1, Math.min(1, payload.nx || 0));
        a.ny = Math.max(-1, Math.min(1, payload.ny || 0));
        a.timer = 0.25;
        break;
      case 'drag_end':
        if (a.type === 'drag') {
          a.type = 'idle';
          a.nx = 0;
          a.ny = 0;
        }
        break;
      case 'scoop':
      case 'pipe':
        a.type = payload.type;
        a.timer = 0.38;
        this.spawnHeartBurst(sparkOrigin, 5);
        break;
      case 'pour_start':
        a.type = 'pour';
        a.holding = true;
        break;
      case 'pour_end':
        a.holding = false;
        if (a.type === 'pour') a.type = 'idle';
        break;
      case 'shake':
        a.type = 'shake';
        a.dir = payload.dir || (a.dir * -1);
        a.timer = 0.36;
        if (this.chefMesh) this.chefMesh.userData.happyTimer = Math.max(this.chefMesh.userData.happyTimer, 0.32);
        this.spawnHeartBurst(sparkOrigin, 4);
        break;
      case 'whisk':
        a.type = 'whisk';
        a.whiskAngle = payload.angle || (a.whiskAngle + 0.9);
        a.timer = 0.35;
        break;
      case 'oven_watch':
        if (!a.holding && a.timer <= 0) {
          a.type = 'oven_watch';
          a.needle = payload.needle ?? 0.5;
        }
        break;
      case 'flip':
        a.type = 'flip';
        a.timer = 0.55;
        this.stationPancakeFlip = 0.001; // Launch 3D pancake mid-air flip!
        if (this.chefMesh) this.chefMesh.userData.happyTimer = Math.max(this.chefMesh.userData.happyTimer, 0.55);
        this.spawnHeartBurst(sparkOrigin, 8);
        break;
      case 'complete':
        a.type = 'idle';
        a.holding = false;
        this.triggerChefHappy(1.1);
        this.spawnHeartBurst(sparkOrigin, 10);
        break;
    }
  }

  buildDecorations() {
    // 1. Fairy Lights
    const fairy = new THREE.Group();
    this.fairyBulbs = [];
    const wirePts = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const x = -3.8 + t * 7.6;
      const y = 3.45 - Math.sin(t * Math.PI * 2) * 0.22 - 0.18 * Math.abs(Math.sin(t * Math.PI));
      const z = 0.05;
      wirePts.push(new THREE.Vector3(x, y, z));
      if (i > 0 && i < 14) {
        const bulbMat = new THREE.MeshStandardMaterial({
          color: 0xffe8a3,
          emissive: 0xffd166,
          emissiveIntensity: 0.9,
          roughness: 0.2,
        });
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 12), bulbMat);
        bulb.position.set(x, y - 0.08, z);
        fairy.add(bulb);
        this.fairyBulbs.push(bulb);
      }
    }
    const curve = new THREE.CatmullRomCurve3(wirePts);
    const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.018, 6, false), velvetMat(0xe598b3, 0.5));
    fairy.add(wire);
    fairy.visible = false;
    this.scene.add(fairy);
    this.decorGroups.fairy_lights = fairy;

    // 2. Tulip Pots
    const tulips = new THREE.Group();
    [-3.05, 3.05].forEach((tx) => {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.34, 16), velvetMat(0xfff7f2, 0.45));
      pot.position.set(tx, 1.46, 0.32);
      pot.castShadow = true;
      tulips.add(pot);
      [[-0.07, 0.03], [0.08, -0.02], [0, 0.06]].forEach(([ox, oz], idx) => {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.32, 8), velvetMat(0x7fd4b0, 0.45));
        stem.position.set(tx + ox, 1.72, 0.32 + oz);
        const flower = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 14, 14),
          velvetMat(idx === 1 ? 0xff75a0 : 0xffa6c4, 0.35)
        );
        flower.scale.set(0.85, 1.2, 0.85);
        flower.position.set(tx + ox, 1.92, 0.32 + oz);
        tulips.add(stem, flower);
      });
    });
    tulips.visible = false;
    this.scene.add(tulips);
    this.decorGroups.tulip_pots = tulips;

    // 3. Lucky Cat 3D Figurine
    const lucky = new THREE.Group();
    lucky.position.set(2.35, 1.3, 0.45);
    const lBody = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), glossyMat(0xfffdf9, 0.25));
    lBody.scale.set(0.95, 1.12, 0.9);
    lBody.position.y = 0.24;
    const lHead = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 16), glossyMat(0xfffdf9, 0.25));
    lHead.position.y = 0.52;
    const lCoin = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 14), glossyMat(0xffd56b, 0.22, 0.3));
    lCoin.rotation.x = Math.PI / 2;
    lCoin.position.set(0, 0.24, 0.2);
    [-0.12, 0.12].forEach((ex) => {
      const e = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.13, 10), velvetMat(0xff9ebb, 0.35));
      e.position.set(ex, 0.69, 0);
      lucky.add(e);
    });
    this.luckyCatArm = new THREE.Group();
    this.luckyCatArm.position.set(0.19, 0.34, 0.08);
    const paw = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.14, 8, 10), glossyMat(0xfffdf9, 0.25));
    paw.position.y = 0.09;
    this.luckyCatArm.add(paw);
    lucky.add(lBody, lHead, lCoin, this.luckyCatArm);
    lucky.visible = false;
    this.scene.add(lucky);
    this.decorGroups.lucky_cat = lucky;

    // 4. Giant Satin Pink Bow on Awning
    const bow = createRibbonBow(0xff75a0, 0xffa6c4, 3.6);
    bow.position.set(0, 3.88, 0.12);
    bow.visible = false;
    this.scene.add(bow);
    this.decorGroups.giant_bow = bow;
  }

  applyDecor(ownedDecorIds = []) {
    Object.entries(this.decorGroups).forEach(([id, group]) => {
      group.visible = ownedDecorIds.includes(id);
    });
  }

  applyCameraForViewport(instant = false) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const aspect = w / Math.max(1, h);
    const isPortrait = aspect < 0.85;

    this.camera.aspect = aspect;
    this.camera.fov = isPortrait ? 48 : 42;
    this.camera.updateProjectionMatrix();

    if (this.mode === 'menu') {
      if (isPortrait) {
        // Pull back cleanly so chef hat clears top bar and full macaron pedestal sits above bottom mobile panel
        this.camPosTarget.set(0, 2.15, 8.2);
        this.camLookTarget.set(0, 0.42, 0.35);
      } else {
        this.camPosTarget.set(0, 2.08, 6.45);
        this.camLookTarget.set(0, 0.68, 0.35);
      }
    } else {
      if (this.focusedStation && this.stationPositions[this.focusedStation] !== undefined) {
        // Cinematic zoom-in right into the chosen 3D cooking / drink station!
        const sx = this.stationPositions[this.focusedStation];
        if (isPortrait) {
          this.camPosTarget.set(sx * 0.88, 2.75, 4.65);
          this.camLookTarget.set(sx * 0.92, 1.35, 0.25);
        } else {
          this.camPosTarget.set(sx * 0.85, 2.55, 3.85);
          this.camLookTarget.set(sx * 0.9, 1.48, 0.25);
        }
      } else if (isPortrait) {
        // Portrait mobile gameplay: wide comfortable margin so all 3 customers + elevated chef fit cleanly inside 390px
        this.camPosTarget.set(0, 4.7, 12.25);
        this.camLookTarget.set(0, 0.25, 0.5);
        if (this.chefMesh) {
          this.chefMesh.position.y = 0.92;
          this.chefMesh.position.z = -0.92;
          this.chefMesh.scale.setScalar(1.06);
        }
      } else {
        this.camPosTarget.set(0, 3.85, 8.95);
        this.camLookTarget.set(0, 0.92, 0.55);
        if (this.chefMesh) {
          this.chefMesh.position.y = 0.68;
          this.chefMesh.position.z = -0.82;
          this.chefMesh.scale.setScalar(1.08);
        }
      }
    }

    if (instant) {
      this.camera.position.copy(this.camPosTarget);
      this.camLookCurrent.copy(this.camLookTarget);
      this.camera.lookAt(this.camLookCurrent);
    }

    // Re-space active customers cleanly if viewport orientation changes
    this.customers.forEach((rec) => {
      if (!rec.leaving) {
        rec.targetX = this.getSlotX(rec.slotIndex);
      }
    });
  }

  setMode(mode) {
    this.mode = mode;
    this.focusedStation = null;
    this.chefTargetX = 0;
    this.chefCooking = false;
    if (mode === 'menu') {
      this.counterGroup.visible = false;
      this.pedestalGroup.visible = true;
      this.chefPreviewYaw = -0.15;
      this.userHasDraggedChef = false;
      if (this.chefMesh) {
        this.chefMesh.position.set(0, 0.56, 0.35);
        this.chefMesh.scale.setScalar(1.0);
        this.chefMesh.rotation.y = this.chefPreviewYaw;
      }
      this.clearTrayVisuals();
      this.clearCustomers();
    } else {
      this.counterGroup.visible = true;
      this.pedestalGroup.visible = false;
      if (this.chefMesh) {
        this.chefMesh.position.set(0, 0.68, -0.82);
        this.chefMesh.rotation.y = 0;
        this.chefMesh.scale.setScalar(1.08);
      }
    }
    this.applyCameraForViewport(false);
  }

  setChef(type) {
    this.chefType = type;
    if (this.chefMesh) {
      this.scene.remove(this.chefMesh);
    }
    this.chefMesh = createCharacter3D(type, { isChef: true });
    this.chefPreviewYaw = -0.15;
    this.userHasDraggedChef = false;
    if (this.mode === 'menu') {
      this.chefMesh.position.set(0, 0.56, 0.35);
      this.chefMesh.scale.setScalar(1.0);
      this.chefMesh.rotation.y = this.chefPreviewYaw;
    } else {
      this.chefMesh.position.set(0, 0.68, -0.82);
      this.chefMesh.scale.setScalar(1.08);
    }
    this.scene.add(this.chefMesh);
    this.triggerChefHappy(0.85);
  }

  triggerChefHappy(duration = 1.2) {
    if (!this.chefMesh) return;
    this.chefMesh.userData.happyTimer = Math.max(this.chefMesh.userData.happyTimer, duration);
    const pos = this.chefMesh.position.clone();
    pos.y += 1.8;
    this.spawnHeartBurst(pos, 7);
  }

  setChefCooking(isCooking) {
    this.chefCooking = !!isCooking;
  }

  updateTrayVisuals(trayItems) {
    for (let i = 0; i < 2; i++) {
      const slot = trayItems[i];
      const wantedId = typeof slot === 'string' ? slot : slot?.id || null;
      const current = this.trayMeshes[i];
      if (current && current.userData.itemId === wantedId) continue;
      if (current) {
        this.counterGroup.remove(current);
        this.trayMeshes[i] = null;
      }
      if (wantedId) {
        const mesh = createFoodMesh3D(wantedId);
        mesh.userData.itemId = wantedId;
        mesh.position.set(this.traySpots[i], 1.32, 0.48);
        mesh.scale.setScalar(0.01);
        mesh.userData.targetScale = 1.05;
        this.counterGroup.add(mesh);
        this.trayMeshes[i] = mesh;
      }
    }
  }

  clearTrayVisuals() {
    for (let i = 0; i < 2; i++) {
      if (this.trayMeshes[i]) {
        this.counterGroup.remove(this.trayMeshes[i]);
        this.trayMeshes[i] = null;
      }
    }
  }

  getSlotX(slotIndex) {
    const isPortrait = window.innerWidth / Math.max(1, window.innerHeight) < 0.85;
    const xs = isPortrait ? [-1.42, 0, 1.42] : [-2.55, 0, 2.55];
    return xs[slotIndex] ?? 0;
  }

  addCustomer(custData) {
    const isPortrait = window.innerWidth / Math.max(1, window.innerHeight) < 0.85;
    const targetX = this.getSlotX(custData.slot);
    const entryX = targetX <= 0 ? -6.8 : 6.8;
    const mesh = createCharacter3D(custData.type, { isChef: false, isVip: custData.vip });
    mesh.position.set(entryX, 0.0, 2.18);
    mesh.scale.setScalar(isPortrait ? 0.78 : 0.92);
    mesh.rotation.y = targetX < 0 ? 0.22 : targetX > 0 ? -0.22 : 0;
    mesh.userData.customerId = custData.id;
    mesh.userData.slotIndex = custData.slot;
    this.scene.add(mesh);
    this.customers.set(custData.id, {
      mesh,
      slotIndex: custData.slot,
      targetX,
      leaving: false,
      exitX: targetX <= 0 ? -7.2 : 7.2,
    });
  }

  celebrateCustomer(customerId) {
    const rec = this.customers.get(customerId);
    if (!rec) return;
    rec.mesh.userData.happyTimer = 1.4;
    const pos = rec.mesh.position.clone();
    pos.y += 1.6;
    this.spawnHeartBurst(pos, 9);
  }

  removeCustomer(customerId, happy = true) {
    const rec = this.customers.get(customerId);
    if (!rec) return;
    if (happy) {
      rec.mesh.userData.happyTimer = 1.5;
      const pos = rec.mesh.position.clone();
      pos.y += 1.65;
      this.spawnHeartBurst(pos, 10);
    }
    rec.leaving = true;
  }

  clearCustomers() {
    this.customers.forEach((rec) => this.scene.remove(rec.mesh));
    this.customers.clear();
  }

  getCustomerScreenPosition(customerId) {
    const rec = this.customers.get(customerId);
    if (!rec) return null;
    const pos = rec.mesh.position.clone();
    pos.y += 2.28;
    pos.project(this.camera);
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (pos.x * 0.5 + 0.5) * rect.width,
      y: (-pos.y * 0.5 + 0.5) * rect.height,
    };
  }

  spawnHeartBurst(origin, count = 8) {
    const colors = [0xff6b9d, 0xffb3c6, 0xffe082, 0xb8f2e6];
    for (let i = 0; i < count; i++) {
      const mat = glossyMat(colors[i % colors.length], 0.25, 0.1, { transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 1), mat);
      mesh.position.copy(origin);
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 1.1 + Math.random() * 1.1;
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(angle) * speed, 1.8 + Math.random() * 1.4, Math.sin(angle) * speed * 0.5),
        life: 1.0,
      });
    }
  }

  bindPointerEvents() {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.lastDragX = e.clientX;
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging || this.mode !== 'menu') return;
      const dx = e.clientX - this.lastDragX;
      this.lastDragX = e.clientX;
      if (Math.abs(dx) > 0.5) {
        this.userHasDraggedChef = true;
      }
      this.chefPreviewYaw += dx * 0.012;
    });

    window.addEventListener('pointerup', (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (dist < 7) {
        this.handleCanvasTap(e.clientX, e.clientY);
      }
    });
  }

  handleCanvasTap(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);

    if (this.mode === 'menu' && this.chefMesh) {
      const hits = this.raycaster.intersectObject(this.chefMesh, true);
      if (hits.length > 0) {
        this.triggerChefHappy(1.5);
        this.callbacks.onChefClick?.();
      }
      return;
    }

    if (this.mode === 'play') {
      // 1. Check 3D customers first
      const custMeshes = [];
      this.customers.forEach((rec) => {
        if (!rec.leaving) custMeshes.push(rec.mesh);
      });
      const hits = this.raycaster.intersectObjects(custMeshes, true);
      if (hits.length > 0) {
        let obj = hits[0].object;
        while (obj && obj.userData.customerId === undefined) {
          obj = obj.parent;
        }
        if (obj && obj.userData.customerId !== undefined) {
          this.callbacks.onCustomerClick?.(obj.userData.customerId);
          return;
        }
      }

      // 2. Check clicking directly on any 3D kitchen station on the counter!
      if (!this.focusedStation) {
        const stationList = Object.values(this.stationMeshes).filter((g) => g.userData.unlocked);
        const stHits = this.raycaster.intersectObjects(stationList, true);
        if (stHits.length > 0) {
          const stId = stHits[0].object.userData.stationId;
          if (stId) {
            this.callbacks.onStationClick?.(stId);
          }
        }
      }
    }
  }

  animateCharacter(mesh, dt) {
    if (!mesh) return;
    const u = mesh.userData;
    const isHappy = u.happyTimer > 0;
    if (isHappy) {
      u.happyTimer = Math.max(0, u.happyTimer - dt);
    }
    const speed = isHappy ? 12 : 3.2;
    const amp = isHappy ? 0.14 : 0.036;
    let targetBodyY = Math.abs(Math.sin(this.time * speed + u.phase)) * amp;
    let targetBodyRoll = 0;
    let targetHeadZ = Math.sin(this.time * 2.1 + u.phase) * 0.06;
    let targetHeadY = 0;
    let targetHeadX = 0;
    let targetLeftArmZ = Math.sin(this.time * 3 + u.phase) * 0.08;
    let targetRightArmZ = -Math.sin(this.time * 3 + u.phase) * 0.08;
    let targetLeftArmX = 0;
    let targetRightArmX = 0;

    if (mesh === this.chefMesh && this.focusedStation) {
      const a = this.chefAction;
      if (a.timer > 0) {
        a.timer = Math.max(0, a.timer - dt);
        if (a.timer === 0 && !a.holding && a.type !== 'oven_watch') {
          a.type = 'idle';
        }
      }

      if (a.type === 'drag') {
        // Look and reach smoothly toward the player's dragged ingredient!
        targetHeadY = a.nx * 0.42;
        targetHeadX = 0.12 + a.ny * 0.18;
        targetHeadZ = -a.nx * 0.16;
        targetBodyRoll = -a.nx * 0.09;
        targetLeftArmZ = 0.65 - a.nx * 0.45;
        targetRightArmZ = -0.65 - a.nx * 0.45;
        targetLeftArmX = -0.55 + a.ny * 0.25;
        targetRightArmX = -0.55 + a.ny * 0.25;
      } else if (a.type === 'pour' && a.holding) {
        // Lean forward holding dispenser spout while tea/batter pours!
        targetHeadX = 0.22;
        targetHeadZ = Math.sin(this.time * 10) * 0.04;
        targetBodyY = 0.02 + Math.sin(this.time * 18) * 0.015;
        targetLeftArmZ = 0.55;
        targetRightArmZ = -0.55;
        targetLeftArmX = -0.78;
        targetRightArmX = -0.78;
      } else if (a.type === 'shake') {
        // Both arms raised shaking left & right in sync with player's shake!
        const s = a.dir * Math.sin((a.timer / 0.36) * Math.PI);
        targetBodyRoll = s * 0.22;
        targetBodyY = Math.abs(s) * 0.12;
        targetHeadZ = s * 0.24;
        targetLeftArmZ = 1.55 + s * 0.45;
        targetRightArmZ = -1.55 + s * 0.45;
        targetLeftArmX = -0.4;
        targetRightArmX = -0.4;
      } else if (a.type === 'whisk') {
        // Swirl right whisk arm in lively circles synced to player's whisk angle!
        targetHeadX = 0.18;
        targetHeadZ = Math.cos(a.whiskAngle) * 0.12;
        targetBodyY = 0.04 + Math.abs(Math.sin(a.whiskAngle)) * 0.05;
        targetLeftArmZ = 0.45;
        targetLeftArmX = -0.45;
        targetRightArmZ = -0.75 + Math.sin(a.whiskAngle) * 0.45;
        targetRightArmX = -0.65 + Math.cos(a.whiskAngle) * 0.38;
      } else if (a.type === 'oven_watch') {
        // Head follows the moving oven timing needle left-to-right!
        const n = (a.needle - 0.5) * 2;
        targetHeadY = n * 0.42;
        targetHeadZ = -n * 0.12;
        targetHeadX = 0.12;
        targetLeftArmZ = 0.32;
        targetRightArmZ = -0.32;
      } else if (a.type === 'flip') {
        // Energetic upward toss jump while flipping pancake!
        const p = Math.sin((a.timer / 0.55) * Math.PI);
        targetBodyY = p * 0.28;
        targetHeadX = -p * 0.28;
        targetLeftArmZ = 1.85 * p + 0.3;
        targetRightArmZ = -1.85 * p - 0.3;
        targetLeftArmX = -0.5 * p;
        targetRightArmX = -0.5 * p;
      } else if (a.type === 'scoop' || a.type === 'pipe') {
        // Cute tactile downward dab/press bounce
        const p = Math.sin((a.timer / 0.38) * Math.PI);
        targetBodyY = p * 0.1;
        targetHeadX = 0.18 * p;
        targetRightArmZ = -0.95 - p * 0.4;
        targetRightArmX = -0.7 * p;
        targetLeftArmZ = 0.5 + p * 0.25;
      } else if (isHappy) {
        targetLeftArmZ = 1.65 + Math.sin(this.time * 16) * 0.35;
        targetRightArmZ = -1.65 - Math.sin(this.time * 16) * 0.35;
      } else {
        // Attentive idle ready-to-cook posture
        targetHeadX = 0.08;
        targetLeftArmZ = 0.35 + Math.sin(this.time * 4) * 0.08;
        targetRightArmZ = -0.45 - Math.sin(this.time * 4) * 0.08;
        targetRightArmX = -0.25;
      }
    } else if (isHappy) {
      targetLeftArmZ = 1.65 + Math.sin(this.time * 16) * 0.35;
      targetRightArmZ = -1.65 - Math.sin(this.time * 16) * 0.35;
    }

    const k = Math.min(1, dt * 16);
    u.bodyPivot.position.y = THREE.MathUtils.lerp(u.bodyPivot.position.y, targetBodyY, k);
    u.bodyPivot.rotation.z = THREE.MathUtils.lerp(u.bodyPivot.rotation.z, targetBodyRoll, k);
    u.headGroup.rotation.z = THREE.MathUtils.lerp(u.headGroup.rotation.z, targetHeadZ, k);
    u.headGroup.rotation.y = THREE.MathUtils.lerp(u.headGroup.rotation.y, targetHeadY, k);
    u.headGroup.rotation.x = THREE.MathUtils.lerp(u.headGroup.rotation.x, targetHeadX, k);
    u.leftArmPivot.rotation.z = THREE.MathUtils.lerp(u.leftArmPivot.rotation.z, targetLeftArmZ, k);
    u.rightArmPivot.rotation.z = THREE.MathUtils.lerp(u.rightArmPivot.rotation.z, targetRightArmZ, k);
    u.leftArmPivot.rotation.x = THREE.MathUtils.lerp(u.leftArmPivot.rotation.x, targetLeftArmX, k);
    u.rightArmPivot.rotation.x = THREE.MathUtils.lerp(u.rightArmPivot.rotation.x, targetRightArmX, k);

    if (u.tailPivot) {
      u.tailPivot.rotation.y = Math.sin(this.time * (isHappy ? 12 : 5) + u.phase) * 0.35;
    }

    const blink = !isHappy && Math.sin(this.time * 1.9 + u.phase) > 0.965;
    u.eyesHappy.visible = isHappy;
    u.eyesOpen.visible = !isHappy;
    u.eyesOpen.scale.y = blink ? 0.1 : 1;
    if (u.mouthNormal && u.mouthHappy) {
      u.mouthNormal.visible = !isHappy;
      u.mouthHappy.visible = isHappy;
    }
  }

  onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.applyCameraForViewport(false);
  }

  update() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.time += dt;

    this.camera.position.lerp(this.camPosTarget, Math.min(1, dt * 4.5));
    this.camLookCurrent.lerp(this.camLookTarget, Math.min(1, dt * 4.5));
    this.camera.lookAt(this.camLookCurrent);

    if (this.chefMesh) {
      this.animateCharacter(this.chefMesh, dt);
      if (this.mode === 'menu' && !this.isDragging) {
        if (!this.userHasDraggedChef) {
          const targetYaw = Math.sin(this.time * 0.85) * 0.34;
          this.chefPreviewYaw += (targetYaw - this.chefPreviewYaw) * Math.min(1, dt * 3.5);
        }
        this.chefMesh.rotation.y = this.chefPreviewYaw;
      } else if (this.mode === 'menu') {
        this.chefMesh.rotation.y = this.chefPreviewYaw;
      } else if (this.mode === 'play') {
        // Chef playfully hops over to the active cooking/drink station!
        const dx = this.chefTargetX - this.chefMesh.position.x;
        this.chefMesh.position.x += dx * Math.min(1, dt * 6.5);
        const targetRot = this.focusedStation ? Math.sign(this.stationPositions[this.focusedStation]) * 0.25 : 0;
        this.chefMesh.rotation.y += (targetRot - this.chefMesh.rotation.y) * Math.min(1, dt * 6);
      }
    }

    // Animate 3D pancake mid-air 360-degree flip synced with player's flip!
    if (this.stationPancake3D && this.stationPancakeFlip > 0) {
      this.stationPancakeFlip += dt * 2.2;
      if (this.stationPancakeFlip >= 1) {
        this.stationPancakeFlip = 0;
        this.stationPancake3D.position.y = 0.24;
        this.stationPancake3D.rotation.x = 0;
      } else {
        this.stationPancake3D.position.y = 0.24 + Math.sin(this.stationPancakeFlip * Math.PI) * 0.95;
        this.stationPancake3D.rotation.x = this.stationPancakeFlip * Math.PI * 2;
      }
    }

    // Subtle wiggle on 3D Boba cup when shaking or pouring
    if (this.stationBobaCup3D) {
      if (this.focusedStation === 'boba' && this.chefAction.type === 'shake') {
        this.stationBobaCup3D.position.x = Math.sin(this.time * 36) * 0.08;
      } else {
        this.stationBobaCup3D.position.x = THREE.MathUtils.lerp(this.stationBobaCup3D.position.x, 0, Math.min(1, dt * 12));
      }
    }

    // Animate 3D counter stations (gentle steam puffs & inviting subtle bob)
    this.stationSteam.forEach((puff) => {
      const phase = (this.time * 1.4 + puff.userData.phase) % 1;
      puff.position.y = 0.36 + phase * 0.42;
      puff.scale.setScalar(0.7 + phase * 0.65);
      puff.material.opacity = (1 - phase) * 0.55;
    });
    Object.entries(this.stationMeshes).forEach(([id, grp]) => {
      if (!grp.userData.unlocked) return;
      const isFocused = this.focusedStation === id;
      const targetS = isFocused ? 1.09 : 1.0;
      grp.scale.lerp(new THREE.Vector3(targetS, targetS, targetS), Math.min(1, dt * 8));
    });

    for (const [id, rec] of this.customers.entries()) {
      this.animateCharacter(rec.mesh, dt);
      const goalX = rec.leaving ? rec.exitX : rec.targetX;
      const dx = goalX - rec.mesh.position.x;
      if (Math.abs(dx) > 0.03) {
        rec.mesh.position.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 4.4);
        rec.mesh.position.y = Math.abs(Math.sin(this.time * 12)) * 0.12;
      } else {
        rec.mesh.position.y = 0;
        if (rec.leaving) {
          this.scene.remove(rec.mesh);
          this.customers.delete(id);
        }
      }
    }

    this.trayMeshes.forEach((m) => {
      if (!m) return;
      const s = THREE.MathUtils.lerp(m.scale.x, m.userData.targetScale || 1, Math.min(1, dt * 10));
      m.scale.setScalar(s);
      m.rotation.y += dt * 0.9;
    });

    if (this.luckyCatArm && this.decorGroups.lucky_cat?.visible) {
      this.luckyCatArm.rotation.x = Math.sin(this.time * 5.2) * 0.45;
    }
    if (this.decorGroups.fairy_lights?.visible) {
      this.fairyBulbs.forEach((b, i) => {
        b.material.emissiveIntensity = 0.65 + Math.sin(this.time * 3.5 + i * 0.7) * 0.35;
      });
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt * 1.1;
      p.vel.y -= dt * 2.6;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.y += dt * 4;
      p.mesh.rotation.x += dt * 2.5;
      p.mesh.scale.setScalar(Math.max(0.01, p.life));
      p.mesh.material.opacity = Math.max(0, p.life);
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }
}
