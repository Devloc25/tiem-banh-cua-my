import * as THREE from 'three';

// ---------- SOFT VELVET CLAY MATERIALS ----------
function velvetMat(color, roughness = 0.48, extra = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness: 0.01,
    clearcoat: 0.16,
    clearcoatRoughness: 0.38,
    sheen: 0.45,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color(0xfff4f8),
    ...extra,
  });
}

function glossyMat(color, roughness = 0.22, metalness = 0.06, extra = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness,
    clearcoat: 0.55,
    clearcoatRoughness: 0.18,
    ...extra,
  });
}

// ---------- ULTRA-KAWAII 256px DOLL FACE TEXTURES (CACHED) ----------
const textureCache = new Map();

function getCachedTexture(key, drawFn, size = 256) {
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

function drawFourPointStar(ctx, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.quadraticCurveTo(0, 0, 0, r);
  ctx.quadraticCurveTo(0, 0, -r, 0);
  ctx.quadraticCurveTo(0, 0, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function getEyeTexture(irisColor = '#8B4A62', hasLashes = false, side = 'left', style = 'sparkle', browStyle = 'curve') {
  const key = `eye2_${irisColor}_${hasLashes}_${side}_${style}_${browStyle}`;
  return getCachedTexture(key, (ctx, s) => {
    const cx = s * 0.5;
    const cy = s * 0.57;
    const dir = side === 'left' ? -1 : 1;
    ctx.clearRect(0, 0, s, s);

    // Cute delicate eyebrow above eye!
    ctx.save();
    ctx.fillStyle = '#7A4C47';
    ctx.strokeStyle = '#7A4C47';
    ctx.lineCap = 'round';
    if (browStyle === 'dot') {
      // Adorable tiny Sanrio/animal dot eyebrow!
      ctx.beginPath();
      ctx.ellipse(cx - dir * s * 0.04, s * 0.16, s * 0.068, s * 0.045, dir * 0.18, 0, Math.PI * 2);
      ctx.fill();
    } else if (browStyle === 'curve') {
      ctx.lineWidth = s * 0.038;
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.16, s * 0.18);
      ctx.quadraticCurveTo(cx, s * 0.11, cx + s * 0.16, s * 0.17);
      ctx.stroke();
    }
    ctx.restore();

    if (style === 'happy') {
      // Joyful plump curved smile eye ^ ^
      ctx.strokeStyle = '#53302A';
      ctx.lineWidth = s * 0.092;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy + s * 0.12, s * 0.27, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      if (hasLashes) {
        ctx.lineWidth = s * 0.048;
        ctx.beginPath();
        ctx.moveTo(cx + dir * s * 0.23, cy - s * 0.02);
        ctx.lineTo(cx + dir * s * 0.34, cy - s * 0.09);
        ctx.stroke();
      }
      return;
    }

    if (style === 'chill') {
      // Cozy serene half-moon capybara eye
      ctx.strokeStyle = '#523228';
      ctx.lineWidth = s * 0.075;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.24, cy - s * 0.01);
      ctx.quadraticCurveTo(cx, cy + s * 0.07, cx + s * 0.24, cy - s * 0.01);
      ctx.stroke();
      ctx.fillStyle = '#472B22';
      ctx.beginPath();
      ctx.arc(cx, cy + s * 0.04, s * 0.11, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(cx - s * 0.04, cy + s * 0.07, s * 0.032, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    // Jewel-like glossy Nendoroid / Sanrio doll eye!
    const rx = s * 0.295;
    const ry = s * 0.33;

    // Soft outer dark chocolate outline
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#452622';
    ctx.fill();

    // Rich jewel gradient iris
    const grad = ctx.createLinearGradient(cx, cy - ry, cx, cy + ry);
    grad.addColorStop(0.0, '#361B1A');
    grad.addColorStop(0.38, irisColor);
    grad.addColorStop(0.82, '#FF9FC1');
    grad.addColorStop(1.0, '#FFE0EC');
    ctx.beginPath();
    ctx.ellipse(cx, cy + s * 0.015, rx * 0.87, ry * 0.87, 0, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Deep glossy pupil center
    ctx.beginPath();
    ctx.ellipse(cx, cy - s * 0.02, rx * 0.5, ry * 0.52, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#2E1615';
    ctx.fill();

    // Luminous pastel crescent glow at bottom of iris
    ctx.beginPath();
    ctx.ellipse(cx, cy + ry * 0.48, rx * 0.52, ry * 0.24, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 236, 244, 0.72)';
    ctx.fill();

    // Big glossy oval catchlight (top-left)
    ctx.beginPath();
    ctx.ellipse(cx - rx * 0.34, cy - ry * 0.34, rx * 0.33, ry * 0.27, -0.35, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    // Sparkling 4-point star catchlight (bottom-right)!
    drawFourPointStar(ctx, cx + rx * 0.32, cy + ry * 0.32, rx * 0.27, '#FFFFFF');

    // Tiny pearly dot (top-right)
    ctx.beginPath();
    ctx.arc(cx + rx * 0.34, cy - ry * 0.26, rx * 0.11, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 250, 253, 0.95)';
    ctx.fill();

    // Thick velvet upper lashline + delicate winged lashes!
    ctx.strokeStyle = '#472723';
    ctx.lineCap = 'round';
    ctx.lineWidth = s * 0.055;
    ctx.beginPath();
    ctx.ellipse(cx, cy - s * 0.01, rx * 0.98, ry * 0.98, 0, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    if (hasLashes) {
      ctx.lineWidth = s * 0.044;
      ctx.beginPath();
      ctx.moveTo(cx + dir * rx * 0.82, cy - ry * 0.52);
      ctx.quadraticCurveTo(cx + dir * rx * 1.14, cy - ry * 0.74, cx + dir * rx * 1.24, cy - ry * 0.88);
      ctx.stroke();

      ctx.lineWidth = s * 0.032;
      ctx.beginPath();
      ctx.moveTo(cx + dir * rx * 0.94, cy - ry * 0.18);
      ctx.lineTo(cx + dir * rx * 1.22, cy - ry * 0.32);
      ctx.stroke();
    }
  });
}

function getBlushTexture(color = '255, 134, 174') {
  return getCachedTexture(`blush2_${color}`, (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    const g = ctx.createRadialGradient(cx, cy, s * 0.03, cx, cy, s * 0.46);
    g.addColorStop(0, `rgba(${color}, 0.68)`);
    g.addColorStop(0.5, `rgba(${color}, 0.32)`);
    g.addColorStop(1, `rgba(${color}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);

    // Ultra-soft pearly highlight shimmer
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx - s * 0.08, cy - s * 0.04, s * 0.09, s * 0.045, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }, 128);
}

function getMouthTexture(style = 'smile') {
  return getCachedTexture(`mouth2_${style}`, (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    ctx.clearRect(0, 0, s, s);
    ctx.strokeStyle = '#6B3E36';
    ctx.lineWidth = s * 0.068;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (style === 'happy') {
      ctx.fillStyle = '#FF7BA6';
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.22, cy - s * 0.08);
      ctx.quadraticCurveTo(cx, cy - s * 0.02, cx + s * 0.22, cy - s * 0.08);
      ctx.quadraticCurveTo(cx + s * 0.19, cy + s * 0.26, cx, cy + s * 0.26);
      ctx.quadraticCurveTo(cx - s * 0.19, cy + s * 0.26, cx - s * 0.22, cy - s * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFB6CF';
      ctx.beginPath();
      ctx.ellipse(cx, cy + s * 0.15, s * 0.11, s * 0.065, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (style === 'cat') {
      ctx.beginPath();
      ctx.arc(cx - s * 0.115, cy - s * 0.02, s * 0.115, 0.15 * Math.PI, 0.96 * Math.PI);
      ctx.arc(cx + s * 0.115, cy - s * 0.02, s * 0.115, 0.04 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      return;
    }

    if (style === 'puppy') {
      ctx.fillStyle = '#FF8DB1';
      ctx.beginPath();
      ctx.ellipse(cx, cy + s * 0.11, s * 0.095, s * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6B3E36';
      ctx.lineWidth = s * 0.04;
      ctx.stroke();
      ctx.lineWidth = s * 0.068;
      ctx.beginPath();
      ctx.arc(cx - s * 0.115, cy - s * 0.03, s * 0.115, 0.15 * Math.PI, 0.96 * Math.PI);
      ctx.arc(cx + s * 0.115, cy - s * 0.03, s * 0.115, 0.04 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      return;
    }

    // Sweet tiny doll smile with rosy undertone
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.08, s * 0.145, 0.22 * Math.PI, 0.78 * Math.PI);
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
  const mat = velvetMat(color, 0.34);
  const cMat = velvetMat(centerColor, 0.34);

  const loopGeo = new THREE.SphereGeometry(0.11, 18, 14);
  loopGeo.scale(1.32, 0.88, 0.52);
  const l = new THREE.Mesh(loopGeo, mat);
  l.position.set(-0.11, 0, 0);
  l.rotation.z = 0.2;
  const r = new THREE.Mesh(loopGeo, mat);
  r.position.set(0.11, 0, 0);
  r.rotation.z = -0.2;
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 14), cMat);
  c.scale.set(0.95, 0.9, 0.8);

  const tailGeo = new THREE.CapsuleGeometry(0.03, 0.11, 6, 10);
  const tL = new THREE.Mesh(tailGeo, mat);
  tL.position.set(-0.065, -0.115, -0.02);
  tL.rotation.z = -0.32;
  const tR = new THREE.Mesh(tailGeo, mat);
  tR.position.set(0.065, -0.115, -0.02);
  tR.rotation.z = 0.32;

  g.add(l, r, c, tL, tR);
  g.scale.setScalar(scale);
  return g;
}

// Helper: cute 5-petal sakura blossom
function createSakuraFlower(scale = 1) {
  const g = new THREE.Group();
  const pMat = velvetMat(0xffb8d4, 0.36);
  const cMat = glossyMat(0xffe885, 0.24);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), pMat);
    petal.scale.set(0.86, 1.2, 0.44);
    petal.position.set(Math.cos(a) * 0.086, Math.sin(a) * 0.086, 0);
    petal.rotation.z = a - Math.PI / 2;
    g.add(petal);
  }
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 12), cMat);
  center.position.z = 0.025;
  g.add(center);
  g.scale.setScalar(scale);
  return g;
}

// Helper: build soft mochi-shaped doll head (wider squishy cheeks in lower half!)
function createMochiHeadGeometry(radius = 0.64) {
  const geo = new THREE.SphereGeometry(radius, 40, 32);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const yn = y / radius;
    const cheekFactor = 1.08 + Math.max(0, -yn) * 0.12 - Math.max(0, yn) * 0.04;
    const heightFactor = 0.91;
    const depthFactor = 0.95 + Math.max(0, -yn) * 0.05;
    pos.setXYZ(i, x * cheekFactor, y * heightFactor, z * depthFactor);
  }
  geo.computeVertexNormals();
  return geo;
}

// Helper: smooth flared ruffled doll dress skirt (continuous wavy hem, zero clunky spheres!)
function createRuffledSkirtGeometry(topR = 0.27, botR = 0.48, height = 0.37) {
  const geo = new THREE.CylinderGeometry(topR, botR, height, 56, 10, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = Math.max(0, (height * 0.5 - y) / height); // 0 at waist, 1 at hem
    const ang = Math.atan2(z, x);
    const r = Math.hypot(x, z);
    const bellCurve = 1 + Math.sin(t * Math.PI * 0.85) * 0.08;
    const ruffle = 1 + Math.sin(ang * 10) * 0.085 * t * t;
    const hemWaveY = Math.cos(ang * 10) * 0.024 * t * t;
    const nr = r * bellCurve * ruffle;
    pos.setXYZ(i, Math.cos(ang) * nr, y + hemWaveY, Math.sin(ang) * nr);
  }
  geo.computeVertexNormals();
  return geo;
}

// Helper: smooth sculpted plush cat ear via beveled ExtrudeGeometry
function createPlushCatEar(outerMat, innerMat) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-0.17, 0);
  shape.quadraticCurveTo(-0.16, 0.24, 0, 0.34);
  shape.quadraticCurveTo(0.16, 0.24, 0.17, 0);
  shape.quadraticCurveTo(0, -0.06, -0.17, 0);

  const outerGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.045,
    bevelSegments: 6,
    curveSegments: 14,
  });
  outerGeo.center();
  const outer = new THREE.Mesh(outerGeo, outerMat);
  outer.castShadow = true;

  const inShape = new THREE.Shape();
  inShape.moveTo(-0.1, 0);
  inShape.quadraticCurveTo(-0.09, 0.15, 0, 0.22);
  inShape.quadraticCurveTo(0.09, 0.15, 0.1, 0);
  inShape.quadraticCurveTo(0, -0.03, -0.1, 0);
  const inGeo = new THREE.ExtrudeGeometry(inShape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 4,
    curveSegments: 12,
  });
  inGeo.center();
  const inner = new THREE.Mesh(inGeo, innerMat);
  inner.position.set(0, -0.02, 0.072);

  g.add(outer, inner);
  return g;
}

// Helper: smooth tapered doll hair strand curving organically around head!
function createHairStrand(points, rStart, rEnd, mat) {
  const curve = new THREE.CatmullRomCurve3(points);
  const segs = 16;
  const radSegs = 12;
  const geo = new THREE.TubeGeometry(curve, segs, 1, radSegs, false);
  const pos = geo.attributes.position;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const center = curve.getPointAt(t);
    // Smooth tapered teardrop width
    const rad = rStart * (1 - t) + rEnd * t + Math.sin(t * Math.PI) * rStart * 0.25;
    for (let j = 0; j <= radSegs; j++) {
      const idx = i * (radSegs + 1) + j;
      const vx = pos.getX(idx) - center.x;
      const vy = pos.getY(idx) - center.y;
      const vz = pos.getZ(idx) - center.z;
      pos.setXYZ(idx, center.x + vx * rad, center.y + vy * rad, center.z + vz * rad * 0.65);
    }
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

// Helper: smooth sculpted chibi upper-body torso (graceful neck -> shoulders -> soft waist!)
function createChibiTorsoGeometry() {
  // Lathe profile: (radius, y) from hip (y=0) up to collar base (y=0.58)
  const pts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.24, 0.03),
    new THREE.Vector2(0.25, 0.14), // soft hip
    new THREE.Vector2(0.20, 0.27), // cute slim waist
    new THREE.Vector2(0.225, 0.42), // chest
    new THREE.Vector2(0.235, 0.51), // shoulders
    new THREE.Vector2(0.14, 0.57), // shoulder slope into neck
    new THREE.Vector2(0.095, 0.59),
  ];
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.scale(1.04, 1.0, 0.86); // gentle front-back torso depth
  geo.computeVertexNormals();
  return geo;
}

// Helper: smooth sculpted tapered chibi leg with natural thigh -> knee -> calf -> ankle contour!
function createSculptedLimbSegment(rTop, rMid, rBot, length, segs = 20) {
  const pts = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 = top, 1 = bottom
    const y = -t * length;
    // Quadratic Bezier interpolation through (rTop -> rMid -> rBot)
    const omt = 1 - t;
    const r = omt * omt * rTop + 2 * omt * t * rMid + t * t * rBot;
    pts.push(new THREE.Vector2(Math.max(0.005, r), y));
  }
  const geo = new THREE.LatheGeometry(pts, segs);
  geo.computeVertexNormals();
  return geo;
}

// Helper: tall proportional articulated arm (shoulder -> puff sleeve -> upper arm -> elbow joint -> forearm -> dainty hand!)
function createCuteArm(side, armMat, sleeveMat, laceMat, hasPuffSleeve, isAnimal, pawPadMat) {
  const shoulderPivot = new THREE.Group();

  // Cute puff sleeve with delicate white lace cuff around upper arm
  if (hasPuffSleeve) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.118, 18, 14), sleeveMat);
    puff.scale.set(0.98, 1.15, 0.98);
    puff.position.set(side * 0.015, -0.06, 0);
    puff.castShadow = true;

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.02, 8, 16), laceMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(side * 0.015, -0.165, 0);
    shoulderPivot.add(puff, cuff);
  } else {
    // Smooth rounded shoulder cap for animal/customer
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 12), armMat);
    cap.position.set(0, -0.01, 0);
    shoulderPivot.add(cap);
  }

  // Upper arm (drapes naturally DOWNWARD along the torso — NOT sticking sideways!)
  const upperLen = 0.27;
  const upperMesh = new THREE.Mesh(
    createSculptedLimbSegment(isAnimal ? 0.072 : 0.062, isAnimal ? 0.066 : 0.056, isAnimal ? 0.06 : 0.052, upperLen),
    armMat
  );
  upperMesh.castShadow = true;
  shoulderPivot.add(upperMesh);

  // Smooth Elbow Joint Pivot (seamless rounded blend)
  const elbowPivot = new THREE.Group();
  elbowPivot.position.set(0, -upperLen, 0);
  const elbowBall = new THREE.Mesh(new THREE.SphereGeometry(isAnimal ? 0.059 : 0.051, 16, 14), armMat);
  elbowPivot.add(elbowBall);

  // Forearm tapering gently to slim wrist
  const foreLen = 0.25;
  const foreMesh = new THREE.Mesh(
    createSculptedLimbSegment(isAnimal ? 0.06 : 0.052, isAnimal ? 0.058 : 0.05, isAnimal ? 0.05 : 0.044, foreLen),
    armMat
  );
  foreMesh.castShadow = true;
  elbowPivot.add(foreMesh);

  // Dainty articulated doll hand (palm + cute cupped fingers + distinct tiny thumb!) or plush paw
  const handGroup = new THREE.Group();
  handGroup.position.set(0, -foreLen - 0.035, 0);

  const palm = new THREE.Mesh(
    new THREE.SphereGeometry(isAnimal ? 0.068 : 0.058, 16, 14),
    armMat
  );
  palm.scale.set(0.86, 1.05, 1.02);
  palm.castShadow = true;
  handGroup.add(palm);

  if (!isAnimal) {
    // Soft tapered mitten-finger tip + distinct thumb for graceful doll silhouette!
    const fingers = new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 12), armMat);
    fingers.scale.set(0.85, 1.15, 0.78);
    fingers.position.set(0, -0.042, 0.015);
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.019, 0.032, 6, 8), armMat);
    thumb.position.set(-side * 0.042, -0.005, 0.036);
    thumb.rotation.z = side * 0.55;
    thumb.rotation.x = 0.35;
    handGroup.add(fingers, thumb);
  } else if (pawPadMat) {
    const bean = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), pawPadMat);
    bean.scale.set(1.0, 0.9, 0.42);
    bean.position.set(-side * 0.012, -0.01, 0.052);
    handGroup.add(bean);
  }

  elbowPivot.add(handGroup);
  shoulderPivot.add(elbowPivot);

  // Natural relaxed resting pose: arm hangs softly down (~10 deg out), elbow bent gently forward!
  const restShoulderZ = side * 0.16;
  const restShoulderX = -0.08;
  const restElbowX = -0.42;
  shoulderPivot.rotation.set(restShoulderX, 0, restShoulderZ);
  elbowPivot.rotation.set(restElbowX, 0, 0);

  return {
    pivot: shoulderPivot,
    elbowPivot,
    handGroup,
    restShoulderZ,
    restShoulderX,
    restElbowX,
  };
}

// Helper: tall proportional seamless Animal Crossing / Nendoroid Doll leg (single continuous sculpted curve!)
// Total height from hip (y=0) to ground = 0.86 units!
function createCuteLeg(side, type, legMat, shoeMat, sockMat, bowMat, isChef) {
  const pivot = new THREE.Group();
  const isDoll = type === 'chibi';

  if (isDoll || isChef) {
    // Single seamless sculpted upper leg + knee + upper shin (zero ball-joint seam!)
    const upperFull = new THREE.Mesh(
      createSculptedLimbSegment(isDoll ? 0.092 : 0.098, isDoll ? 0.072 : 0.078, isDoll ? 0.064 : 0.068, 0.51),
      legMat
    );
    upperFull.castShadow = true;

    // Sculpted calf in crisp white ankle/mid-calf sock with ruffled lace cuff! (-0.50 -> -0.76)
    const sock = new THREE.Mesh(
      createSculptedLimbSegment(isDoll ? 0.066 : 0.07, isDoll ? 0.064 : 0.068, isDoll ? 0.052 : 0.058, 0.27),
      sockMat
    );
    sock.position.set(0, -0.50, 0);
    sock.castShadow = true;

    const sockFrill = new THREE.Mesh(new THREE.TorusGeometry(isDoll ? 0.068 : 0.072, 0.018, 8, 18), sockMat);
    sockFrill.rotation.x = Math.PI / 2;
    sockFrill.position.set(0, -0.505, 0);

    // Glossy Mary-Jane doll shoe (-0.76 -> -0.86) with cream sole, ankle strap & dainty bow!
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.088, 20, 14), shoeMat);
    shoe.scale.set(0.92, 0.68, 1.46);
    shoe.position.set(0, -0.795, 0.048);
    shoe.castShadow = true;

    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.082, 0.022, 18), sockMat);
    sole.scale.set(0.92, 1, 1.4);
    sole.position.set(0, -0.85, 0.046);

    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.013, 8, 16), shoeMat);
    strap.rotation.x = Math.PI / 2 - 0.22;
    strap.position.set(0, -0.755, 0.022);

    const miniBow = createRibbonBow(0xfff7fa, 0xffd6e7, 0.3);
    miniBow.position.set(0, -0.742, 0.115);

    pivot.add(upperFull, sock, sockFrill, shoe, sole, strap, miniBow);
  } else {
    // Single seamless plush sculpted animal leg from hip down to ankle (zero knee seam!)
    const fullLeg = new THREE.Mesh(
      createSculptedLimbSegment(0.096, 0.075, 0.062, 0.77),
      legMat
    );
    fullLeg.castShadow = true;

    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 18, 14), legMat);
    foot.scale.set(0.95, 0.68, 1.32);
    foot.position.set(0, -0.795, 0.038);
    foot.castShadow = true;

    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), bowMat);
    pad.scale.set(1.08, 0.68, 0.38);
    pad.position.set(0, -0.8, 0.145);

    pivot.add(fullLeg, foot, pad);
  }

  // Natural gentle stance toe angle
  pivot.rotation.y = side * -0.06;
  return pivot;
}

// ---------- CREATE TALL CHIBI (2.6-HEAD ANIMAL CROSSING / NENDOROID DOLL) 3D CHARACTER ----------
export function createCharacter3D(type, options = {}) {
  const { isChef = false, isVip = false } = options;
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const palettes = {
    chibi:    { body: 0xfff6fa, head: 0xfff0e6, foot: 0xff78a4, apron: 0xff9bbf, iris: '#8C3F5E', lashes: true,  mouth: 'smile', brow: 'curve' },
    cat:      { body: 0xfffefa, head: 0xfffefa, foot: 0xff8eb5, apron: 0xffa6c6, iris: '#6D4135', lashes: true,  mouth: 'cat',   brow: 'dot'   },
    dog:      { body: 0xfff0d4, head: 0xfff0d4, foot: 0xe2a86e, apron: 0xb4efe2, iris: '#6A4030', lashes: false, mouth: 'puppy', brow: 'dot'   },
    panda:    { body: 0xfffefa, head: 0xfffefa, foot: 0x89685e, apron: 0xffa6c6, iris: '#5A3830', lashes: false, mouth: 'cat',   brow: 'dot'   },
    bunny:    { body: 0xffe0ec, head: 0xffe0ec, foot: 0xffb3cc, apron: 0xffe8a3, iris: '#8D4662', lashes: true,  mouth: 'cat',   brow: 'dot'   },
    capybara: { body: 0xe2b584, head: 0xe2b584, foot: 0xc08f5e, apron: 0xb8f2e6, iris: '#5A3A2E', lashes: false, mouth: 'cat',   brow: 'dot'   },
    vip_cat:  { body: 0xfffefa, head: 0xfffefa, foot: 0xffe296, apron: 0xff75a0, iris: '#7A3E60', lashes: true,  mouth: 'cat',   brow: 'curve' },
  };
  const pal = palettes[type] || palettes.cat;

  const bodyMat = velvetMat(pal.body, 0.5);
  const headMat = velvetMat(pal.head, 0.46);
  const footMat = glossyMat(pal.foot, 0.28);
  const apronMat = velvetMat(pal.apron, 0.44);
  const pinkMat = velvetMat(0xffa6c6, 0.44);
  const berryMat = glossyMat(0xff5488, 0.22);
  const cocoaMat = glossyMat(0x5b3a31, 0.2);
  const whiteMat = velvetMat(0xffffff, 0.44);
  const creamMat = velvetMat(0xfff9f4, 0.45);
  const goldMat = glossyMat(0xffd76b, 0.2, 0.28);

  // Soft contact shadow disc on ground right under shoes
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 24),
    new THREE.MeshBasicMaterial({ color: 0xd98aa6, transparent: true, opacity: 0.2, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.01;
  root.add(shadowDisc);

  // ---------- 1. LONG SCULPTED CHIBI LEGS (hip at y = 0.86 -> shoes cleanly at y = 0.00!) ----------
  const legSkinMat = type === 'chibi' ? headMat : type === 'panda' ? velvetMat(0x89685e, 0.48) : bodyMat;
  const leftLegPivot = createCuteLeg(-1, type, legSkinMat, footMat, whiteMat, pinkMat, isChef);
  leftLegPivot.position.set(-0.125, 0.86, 0.01);
  const rightLegPivot = createCuteLeg(1, type, legSkinMat, footMat, whiteMat, pinkMat, isChef);
  rightLegPivot.position.set(0.125, 0.86, 0.01);
  bodyPivot.add(leftLegPivot, rightLegPivot);

  // ---------- 2. SCULPTED CHIBI TORSO + GRACEFUL NECK (y = 0.88 -> 1.56) ----------
  const torso = new THREE.Mesh(
    createChibiTorsoGeometry(),
    isChef ? creamMat : (isVip ? velvetMat(0xff75a0, 0.44) : bodyMat)
  );
  torso.position.set(0, 0.88, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  // Slender neck connecting torso smoothly to head!
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.115, 0.18, 18),
    type === 'chibi' ? headMat : bodyMat
  );
  neck.position.set(0, 1.51, 0);
  bodyPivot.add(neck);

  if (isChef) {
    // High-waisted ruffled A-line chef skirt (y = 0.72 -> 1.15, leaving legs y = 0..0.72 generously visible!)
    const petticoat = new THREE.Mesh(createRuffledSkirtGeometry(0.21, 0.45, 0.4), whiteMat);
    petticoat.position.set(0, 0.9, 0.01);
    bodyPivot.add(petticoat);

    const skirt = new THREE.Mesh(createRuffledSkirtGeometry(0.205, 0.425, 0.38), apronMat);
    skirt.position.set(0, 0.95, 0.01);
    skirt.castShadow = true;
    bodyPivot.add(skirt);

    // Waist sash ribbon band
    const sash = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.028, 10, 24), velvetMat(0xff7aa6, 0.4));
    sash.rotation.x = Math.PI / 2;
    sash.scale.set(1.04, 0.88, 1);
    sash.position.set(0, 1.14, 0.01);
    bodyPivot.add(sash);

    // Apron front bib neatly hugging chest
    const bib = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.08), apronMat);
    bib.position.set(0, 1.27, 0.19);
    bodyPivot.add(bib);

    // Apron shoulder straps
    [-0.105, 0.105].forEach((sx) => {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 16, Math.PI), apronMat);
      strap.rotation.y = Math.PI / 2;
      strap.position.set(sx, 1.37, 0.01);
      bodyPivot.add(strap);
    });

    // Crisp Peter Pan white collar
    [-0.115, 0.115].forEach((cx) => {
      const col = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), whiteMat);
      col.scale.set(1.2, 0.34, 0.95);
      col.position.set(cx, 1.44, 0.14);
      col.rotation.z = cx < 0 ? 0.2 : -0.2;
      bodyPivot.add(col);
    });

    // Dainty satin ribbon bow at neckline
    const frontBow = createRibbonBow(type === 'dog' ? 0xff85ad : 0xff6496, 0xffdce9, 0.62);
    frontBow.position.set(0, 1.38, 0.25);
    bodyPivot.add(frontBow);

    // Cute strawberry pocket emblem on apron skirt
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), berryMat);
    berry.scale.set(0.95, 1.12, 0.62);
    berry.position.set(0, 0.98, 0.33);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), velvetMat(0x78dcb4, 0.42));
    leaf.scale.set(1.3, 0.44, 0.6);
    leaf.position.set(0, 1.035, 0.33);
    bodyPivot.add(berry, leaf);

    // Big adorable satin ribbon bow on back waist
    const backBow = createRibbonBow(0xff7aa6, 0xffd6e7, 1.05);
    backBow.position.set(0, 1.13, -0.22);
    backBow.rotation.y = Math.PI;
    bodyPivot.add(backBow);
  } else {
    // Customer pastel shirt/dress + golden bell collar!
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.17, 0.036, 12, 24),
      isVip ? berryMat : pinkMat
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 1.44, 0);
    bodyPivot.add(collar);

    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 14), goldMat);
    bell.position.set(0, 1.4, 0.195);
    bodyPivot.add(bell);

    // Cute pastel tunic/dress for every animal customer (Animal Crossing villager vibe!)
    const outfitColor = isVip ? 0xff6b9d : pal.apron;
    const tunic = new THREE.Mesh(
      createRuffledSkirtGeometry(0.21, 0.38, 0.46),
      velvetMat(outfitColor, 0.46)
    );
    tunic.position.set(0, 1.04, 0);
    tunic.castShadow = true;
    bodyPivot.add(tunic);
  }

  // ---------- 3. ARTICULATED PROPORTIONAL ARMS (SHOULDER -> ELBOW -> HAND!) ----------
  const isAnimal = type !== 'chibi';
  const armMat = type === 'panda' ? velvetMat(0x89685e, 0.48) : type === 'chibi' ? headMat : bodyMat;
  const sleeveMat = isChef
    ? (type === 'dog' ? velvetMat(0xb4efe2, 0.44) : pinkMat)
    : velvetMat(isVip ? 0xff6b9d : pal.apron, 0.46);
  const hasSleeve = true; // Cute puff sleeves on both chefs & dressed animal customers (no bare shoulder seam!)

  const leftArmBuilt = createCuteArm(-1, armMat, sleeveMat, whiteMat, hasSleeve, isAnimal, pinkMat);
  const leftArmPivot = leftArmBuilt.pivot;
  leftArmPivot.position.set(-0.245, 1.4, 0.01);
  bodyPivot.add(leftArmPivot);

  const rightArmBuilt = createCuteArm(1, armMat, sleeveMat, whiteMat, hasSleeve, isAnimal, pinkMat);
  const rightArmPivot = rightArmBuilt.pivot;
  rightArmPivot.position.set(0.245, 1.4, 0.01);

  // Cute pastel whisk nestled neatly inside chef's right hand!
  if (isChef) {
    const whiskHolder = new THREE.Group();
    whiskHolder.rotation.x = 0.95;
    whiskHolder.rotation.z = -0.15;
    const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.13, 8, 10), goldMat);
    handle.position.set(0, 0.05, 0.02);
    const wireMat = glossyMat(0xffffff, 0.2, 0.2);
    const whiskTip = new THREE.Group();
    whiskTip.position.set(0, 0.17, 0.02);
    for (let i = 0; i < 3; i++) {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.011, 8, 16), wireMat);
      loop.scale.set(0.75, 1.25, 1);
      loop.rotation.y = (i / 3) * Math.PI;
      whiskTip.add(loop);
    }
    whiskHolder.add(handle, whiskTip);
    rightArmBuilt.handGroup.add(whiskHolder);
  }
  bodyPivot.add(rightArmPivot);

  // Cute Tails for animals (positioned at hip height y = 0.95)
  let tailPivot = null;
  if (type === 'cat' || type === 'vip_cat') {
    tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.96, -0.22);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.06, -0.18),
      new THREE.Vector3(0, 0.24, -0.28),
      new THREE.Vector3(0, 0.38, -0.22),
    ]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.054, 10, false), bodyMat);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 12), pinkMat);
    tip.position.set(0, 0.38, -0.22);
    tailPivot.add(tail, tip);
    bodyPivot.add(tailPivot);
  } else if (type === 'dog') {
    tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.96, -0.22);
    const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.14, 10, 12), velvetMat(0xe5ad72, 0.48));
    t.rotation.x = -0.8;
    t.position.set(0, 0.08, -0.1);
    tailPivot.add(t);
    bodyPivot.add(tailPivot);
  } else if (type === 'panda' || type === 'bunny') {
    const pom = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 14, 14),
      type === 'panda' ? velvetMat(0x89685e, 0.48) : whiteMat
    );
    pom.position.set(0, 0.94, -0.27);
    bodyPivot.add(pom);
  }

  // ---------- 4. BIG ADORABLE MOCHI HEAD (sitting cleanly on slender neck at y = 2.02!) ----------
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.02, 0);
  headGroup.scale.setScalar(0.92);
  bodyPivot.add(headGroup);

  const head = new THREE.Mesh(createMochiHeadGeometry(0.64), headMat);
  head.castShadow = true;
  head.receiveShadow = true;
  headGroup.add(head);

  let floppyEars = [];

  // ---------- SCULPTED DOLL HAIR & PLUSH ANIMAL EARS ----------
  if (type === 'chibi') {
    const hairMain = velvetMat(0xff9abc, 0.38);
    const hairDeep = velvetMat(0xff7ba6, 0.38);

    // Smooth enveloping doll hair helmet covering crown & back cleanly
    const backHair = new THREE.Mesh(createMochiHeadGeometry(0.675), hairMain);
    backHair.position.set(0, 0.04, -0.075);
    backHair.castShadow = true;
    headGroup.add(backHair);

    // Delicate anime/Nendoroid curved bangs hugging forehead smoothly (no clunky balls!)
    const bangCurves = [
      // Center sweet swept bangs
      [new THREE.Vector3(-0.04, 0.56, 0.24), new THREE.Vector3(-0.02, 0.44, 0.52), new THREE.Vector3(0.02, 0.24, 0.585)],
      [new THREE.Vector3(-0.18, 0.54, 0.2),  new THREE.Vector3(-0.18, 0.42, 0.49), new THREE.Vector3(-0.14, 0.23, 0.57)],
      [new THREE.Vector3(0.18, 0.54, 0.2),   new THREE.Vector3(0.18, 0.42, 0.49),  new THREE.Vector3(0.15, 0.23, 0.57)],
      [new THREE.Vector3(-0.34, 0.48, 0.14), new THREE.Vector3(-0.37, 0.36, 0.42), new THREE.Vector3(-0.34, 0.17, 0.51)],
      [new THREE.Vector3(0.34, 0.48, 0.14),  new THREE.Vector3(0.37, 0.36, 0.42),  new THREE.Vector3(0.34, 0.17, 0.51)],
    ];
    bangCurves.forEach((pts, i) => {
      headGroup.add(createHairStrand(pts, i === 0 ? 0.105 : 0.095, 0.028, hairMain));
    });

    // Graceful cheek-framing side locks curving gently inward beneath cheeks!
    [-1, 1].forEach((side) => {
      const sidePts = [
        new THREE.Vector3(side * 0.48, 0.36, 0.1),
        new THREE.Vector3(side * 0.62, 0.05, 0.24),
        new THREE.Vector3(side * 0.58, -0.25, 0.28),
        new THREE.Vector3(side * 0.44, -0.44, 0.26),
      ];
      headGroup.add(createHairStrand(sidePts, 0.115, 0.036, hairMain));
    });

    // Cute tiny ears peeking slightly at sides
    [-0.64, 0.64].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), headMat);
      ear.scale.set(0.75, 1.0, 0.7);
      ear.position.set(ex, -0.08, 0.04);
      headGroup.add(ear);
    });

    // Plump twin odango buns with ribbon wraps + golden-strawberry bows!
    [-0.58, 0.58].forEach((bx) => {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.24, 22, 18), hairDeep);
      bun.position.set(bx, 0.39, -0.05);
      bun.castShadow = true;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.035, 10, 20), glossyMat(0xffe8a3, 0.28));
      ring.position.set(bx * 0.86, 0.32, 0.02);
      ring.rotation.y = bx < 0 ? 0.65 : -0.65;
      ring.rotation.x = 0.55;
      const bow = createRibbonBow(0xff6b9d, 0xffe8a3, 0.88);
      bow.position.set(bx * 0.84, 0.28, 0.18);
      bow.rotation.z = bx < 0 ? 0.32 : -0.32;
      bow.rotation.y = bx < 0 ? -0.35 : 0.35;
      headGroup.add(bun, ring, bow);
    });

    // Tiny cute hair-clip strawberry on right bang!
    const clipBerry = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 12), berryMat);
    clipBerry.scale.set(0.95, 1.12, 0.65);
    clipBerry.position.set(-0.34, 0.27, 0.53);
    const clipLeaf = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), velvetMat(0x78dcb4, 0.4));
    clipLeaf.position.set(-0.34, 0.325, 0.53);
    headGroup.add(clipBerry, clipLeaf);
  } else if (type === 'cat' || type === 'vip_cat') {
    // Ultra-plush beveled kitty ears!
    [-0.41, 0.41].forEach((ex) => {
      const ear = createPlushCatEar(headMat, pinkMat);
      ear.position.set(ex, 0.5, 0.02);
      ear.rotation.z = ex < 0 ? 0.3 : -0.3;
      headGroup.add(ear);
    });
    // Soft pastel forehead tabby marks (3 tiny pink dashes!)
    [-0.08, 0, 0.08].forEach((tx, idx) => {
      const mark = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, idx === 1 ? 0.075 : 0.05, 6, 8), pinkMat);
      mark.position.set(tx, 0.34 + (idx === 1 ? 0.01 : 0), 0.56);
      mark.rotation.x = -0.5;
      headGroup.add(mark);
    });
    // Cute glossy pink heart-button nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 12), berryMat);
    nose.scale.set(1.25, 0.78, 0.6);
    nose.position.set(0, -0.09, 0.615);
    headGroup.add(nose);

    // Delicate pastel cocoa whiskers
    const wMat = velvetMat(0xb58a90, 0.5);
    [-1, 1].forEach((side) => {
      [-0.035, 0.045].forEach((wy) => {
        const w = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.16, 4, 8), wMat);
        w.rotation.z = Math.PI / 2 + side * (wy > 0 ? 0.14 : -0.14);
        w.position.set(side * 0.53, -0.1 + wy, 0.45);
        headGroup.add(w);
      });
    });
  } else if (type === 'dog') {
    // Super fluffy bouncy Cinnamoroll-style caramel floppy ears!
    const earMat = velvetMat(0xe5ad74, 0.48);
    [-0.64, 0.64].forEach((ex, idx) => {
      const earPivot = new THREE.Group();
      earPivot.position.set(ex, 0.2, 0.06);
      earPivot.rotation.z = ex < 0 ? -0.32 : 0.32;
      const top = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.34, 12, 16), earMat);
      top.position.y = -0.18;
      top.castShadow = true;
      const fluff = new THREE.Mesh(new THREE.SphereGeometry(0.195, 16, 14), earMat);
      fluff.scale.set(1.08, 0.94, 0.85);
      fluff.position.y = -0.37;
      earPivot.add(top, fluff);
      if (idx === 0) {
        const earBow = createRibbonBow(0xff85ad, 0xffe8a3, 0.72);
        earBow.position.set(0.04, 0.04, 0.15);
        earBow.rotation.z = 0.25;
        earPivot.add(earBow);
      }
      headGroup.add(earPivot);
      floppyEars.push({ pivot: earPivot, baseZ: earPivot.rotation.z, side: ex < 0 ? -1 : 1 });
    });
    // Fluffy curl tuft on forehead
    const tuft1 = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), headMat);
    tuft1.position.set(-0.05, 0.56, 0.24);
    const tuft2 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), headMat);
    tuft2.position.set(0.07, 0.54, 0.28);
    headGroup.add(tuft1, tuft2);

    // Chubby soft cream puppy muzzle (figure-8 cheeks)
    [-0.08, 0.08].forEach((mx) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 14), creamMat);
      puff.scale.set(1.12, 0.86, 0.68);
      puff.position.set(mx, -0.145, 0.54);
      headGroup.add(puff);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 14), cocoaMat);
    nose.scale.set(1.24, 0.8, 0.72);
    nose.position.set(0, -0.085, 0.645);
    headGroup.add(nose);
  } else if (type === 'panda') {
    const patchMat = velvetMat(0x89685e, 0.48);
    [-0.45, 0.45].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 16), patchMat);
      ear.scale.set(1.02, 0.96, 0.76);
      ear.position.set(ex, 0.49, -0.02);
      ear.castShadow = true;
      headGroup.add(ear);
    });
    // Cute sakura flower with mint leaf behind panda's ear!
    const flower = createSakuraFlower(1.02);
    flower.position.set(-0.37, 0.47, 0.22);
    flower.rotation.z = 0.25;
    flower.rotation.y = -0.35;
    headGroup.add(flower);

    // Soft slanted teardrop eye patches (aligned to lower baby-schema eyes!)
    [-0.25, 0.25].forEach((px) => {
      const patch = new THREE.Mesh(new THREE.SphereGeometry(0.185, 18, 16), patchMat);
      patch.scale.set(1.06, 0.94, 0.24);
      patch.position.set(px, -0.04, 0.575);
      patch.rotation.z = px < 0 ? 0.24 : -0.24;
      headGroup.add(patch);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 12), cocoaMat);
    nose.scale.set(1.28, 0.76, 0.65);
    nose.position.set(0, -0.1, 0.625);
    headGroup.add(nose);
  } else if (type === 'bunny') {
    const leftEar = new THREE.Group();
    leftEar.position.set(-0.23, 0.52, 0);
    leftEar.rotation.z = 0.16;
    const lMain = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.42, 12, 16), headMat);
    lMain.position.y = 0.26;
    lMain.castShadow = true;
    const lIn = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.28, 10, 12), pinkMat);
    lIn.position.set(0, 0.24, 0.07);
    leftEar.add(lMain, lIn);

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

    const earBow = createRibbonBow(0xff75a0, 0xffe8a3, 0.82);
    earBow.position.set(-0.28, 0.57, 0.18);
    earBow.rotation.z = 0.22;

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 12), berryMat);
    nose.scale.set(1.2, 0.78, 0.62);
    nose.position.set(0, -0.09, 0.615);
    headGroup.add(leftEar, rightEar, earBow, nose);
  } else if (type === 'capybara') {
    [-0.44, 0.44].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 14), velvetMat(0xc08f5e, 0.5));
      ear.scale.set(1.0, 0.9, 0.65);
      ear.position.set(ex, 0.45, -0.04);
      headGroup.add(ear);
    });
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 16), velvetMat(0xefcba0, 0.48));
    snout.scale.set(1.22, 0.82, 0.76);
    snout.position.set(0, -0.12, 0.51);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), cocoaMat);
    nose.scale.set(1.3, 0.75, 0.68);
    nose.position.set(0, -0.06, 0.66);
    const orange = new THREE.Mesh(new THREE.SphereGeometry(0.155, 18, 16), glossyMat(0xffa447, 0.26));
    orange.scale.set(1.08, 0.88, 1.08);
    orange.position.set(0, 0.64, 0.04);
    const leaf1 = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), velvetMat(0x74d9ad, 0.4));
    leaf1.scale.set(1.45, 0.4, 0.75);
    leaf1.position.set(0.08, 0.76, 0.06);
    leaf1.rotation.z = 0.25;
    headGroup.add(snout, nose, orange, leaf1);
  }

  // ---------- BABY-SCHEMA LARGE JEWEL EYES + EYEBROWS + SOFT BLUSH ----------
  const faceZ = type === 'panda' ? 0.625 : 0.61;
  const eyeStyle = type === 'capybara' ? 'chill' : 'sparkle';
  // Bigger, lower-set eyes = maximum kawaii baby-schema ratio!
  const eyeSize = type === 'chibi' ? 0.37 : 0.32;
  const eyeY = type === 'chibi' ? -0.01 : -0.015;
  const eyeX = type === 'chibi' ? 0.235 : 0.25;

  const eyesOpen = new THREE.Group();
  const eyesHappy = new THREE.Group();
  eyesHappy.visible = false;

  [-eyeX, eyeX].forEach((ex, idx) => {
    const side = idx === 0 ? 'left' : 'right';
    const openTex = getEyeTexture(pal.iris, pal.lashes, side, eyeStyle, pal.brow);
    const openEye = createSticker(openTex, eyeSize, eyeSize);
    openEye.position.set(ex, eyeY, faceZ);
    openEye.rotation.y = ex < 0 ? -0.24 : 0.24;
    eyesOpen.add(openEye);

    const happyTex = getEyeTexture(pal.iris, pal.lashes, side, 'happy', pal.brow);
    const happyEye = createSticker(happyTex, eyeSize, eyeSize);
    happyEye.position.set(ex, eyeY + 0.005, faceZ + 0.005);
    happyEye.rotation.y = ex < 0 ? -0.24 : 0.24;
    eyesHappy.add(happyEye);
  });
  headGroup.add(eyesOpen, eyesHappy);

  // Soft Airbrushed Peach-Pink Blush Cheeks
  const blushTex = getBlushTexture(type === 'dog' || type === 'capybara' ? '255, 145, 165' : '255, 126, 170');
  [-0.4, 0.4].forEach((bx) => {
    const blush = createSticker(blushTex, 0.27, 0.17);
    blush.position.set(bx, -0.15, 0.56);
    blush.rotation.y = bx < 0 ? -0.44 : 0.44;
    headGroup.add(blush);
  });

  // Delicate Smile & Happy Open Smile
  const mouthZ = type === 'dog' || type === 'capybara' ? 0.648 : 0.622;
  const mouthY = type === 'dog' ? -0.18 : -0.175;
  const mouthNormal = createSticker(getMouthTexture(pal.mouth), 0.2, 0.15);
  mouthNormal.position.set(0, mouthY, mouthZ);
  const mouthHappy = createSticker(getMouthTexture('happy'), 0.21, 0.165);
  mouthHappy.position.set(0, mouthY - 0.005, mouthZ + 0.004);
  mouthHappy.visible = false;
  headGroup.add(mouthNormal, mouthHappy);

  // ---------- STYLISH MINI CHEF HAT (SOFT PASTEL CREAM WITH STRAWBERRY RIBBON) ----------
  if (isChef) {
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0.06, 0.58, 0.02);
    hatGroup.rotation.z = -0.1;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.285, 0.14, 24), creamMat);
    band.castShadow = true;
    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.292, 0.292, 0.052, 24), velvetMat(0xff85ad, 0.4));
    ribbon.position.y = -0.032;

    const pCenter = new THREE.Mesh(new THREE.SphereGeometry(0.22, 22, 16), whiteMat);
    pCenter.scale.set(1.08, 0.92, 1.05);
    pCenter.position.set(0, 0.18, 0);
    pCenter.castShadow = true;
    hatGroup.add(band, ribbon, pCenter);

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 14), whiteMat);
      puff.position.set(Math.cos(a) * 0.145, 0.12, Math.sin(a) * 0.13);
      puff.castShadow = true;
      hatGroup.add(puff);
    }

    const hatBerry = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 12), berryMat);
    hatBerry.position.set(0.2, -0.02, 0.21);
    const hatLeaf = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), velvetMat(0x78dcb4, 0.4));
    hatLeaf.position.set(0.2, 0.035, 0.21);
    hatGroup.add(hatBerry, hatLeaf);

    headGroup.add(hatGroup);
  }

  // ---------- VIP ROYAL GOLDEN CROWN ----------
  if (isVip) {
    const crown = new THREE.Group();
    crown.position.set(0, 0.6, 0.02);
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
    leftElbowPivot: leftArmBuilt.elbowPivot,
    rightElbowPivot: rightArmBuilt.elbowPivot,
    restLeftShoulderZ: leftArmBuilt.restShoulderZ,
    restRightShoulderZ: rightArmBuilt.restShoulderZ,
    restElbowX: leftArmBuilt.restElbowX,
    leftLegPivot,
    rightLegPivot,
    tailPivot,
    floppyEars,
    eyesOpen,
    eyesHappy,
    mouthNormal,
    mouthHappy,
    happyTimer: 0,
    isWalking: false,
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

    // Back wall with pastel pink & cream stripes (wide enough to fill edge-to-edge on wide displays!)
    const wallGroup = new THREE.Group();
    wallGroup.position.set(0, 3.2, -3.2);
    const stripeCount = 24;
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
        // Pull back cleanly so tall 2.6-head doll fits from chef hat top down to full macaron pedestal above mobile panel
        this.camPosTarget.set(0, 2.75, 10.2);
        this.camLookTarget.set(0, 0.78, 0.35);
      } else {
        this.camPosTarget.set(0, 2.55, 8.2);
        this.camLookTarget.set(0, 1.05, 0.35);
      }
    } else {
      if (this.focusedStation && this.stationPositions[this.focusedStation] !== undefined) {
        // Cinematic zoom-in right into the chosen 3D cooking / drink station!
        const sx = this.stationPositions[this.focusedStation];
        if (isPortrait) {
          this.camPosTarget.set(sx * 0.88, 2.85, 4.9);
          this.camLookTarget.set(sx * 0.92, 1.48, 0.25);
        } else {
          this.camPosTarget.set(sx * 0.85, 2.68, 4.1);
          this.camLookTarget.set(sx * 0.9, 1.62, 0.25);
        }
      } else if (isPortrait) {
        // Portrait mobile gameplay: wide comfortable margin so all 3 tall chibi customers + chef behind counter fit cleanly
        this.camPosTarget.set(0, 4.8, 12.6);
        this.camLookTarget.set(0, 0.42, 0.5);
        if (this.chefMesh) {
          this.chefMesh.position.y = 0.22;
          this.chefMesh.position.z = -0.92;
          this.chefMesh.scale.setScalar(1.0);
        }
      } else {
        this.camPosTarget.set(0, 3.95, 9.35);
        this.camLookTarget.set(0, 1.08, 0.55);
        if (this.chefMesh) {
          this.chefMesh.position.y = 0.06;
          this.chefMesh.position.z = -0.82;
          this.chefMesh.scale.setScalar(1.0);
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
        this.chefMesh.position.set(0, 0.06, -0.82);
        this.chefMesh.rotation.y = 0;
        this.chefMesh.scale.setScalar(1.0);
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
      this.chefMesh.position.set(0, 0.06, -0.82);
      this.chefMesh.scale.setScalar(1.0);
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
    mesh.scale.setScalar(isPortrait ? 0.68 : 0.78);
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
    pos.y += 2.85 * rec.mesh.scale.y;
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
    const amp = isHappy ? 0.14 : 0.032;
    const restLZ = u.restLeftShoulderZ ?? -0.16;
    const restRZ = u.restRightShoulderZ ?? 0.16;
    const restEX = u.restElbowX ?? -0.42;

    let targetBodyY = Math.abs(Math.sin(this.time * speed + u.phase)) * amp;
    let targetBodyRoll = 0;
    let targetHeadZ = Math.sin(this.time * 2.1 + u.phase) * 0.05;
    let targetHeadY = 0;
    let targetHeadX = 0;
    let targetLeftArmZ = restLZ + Math.sin(this.time * 2.8 + u.phase) * 0.04;
    let targetRightArmZ = restRZ - Math.sin(this.time * 2.8 + u.phase) * 0.04;
    let targetLeftArmX = -0.08;
    let targetRightArmX = -0.12;
    let targetLeftElbowX = restEX;
    let targetRightElbowX = restEX - 0.14;

    if (u.isWalking && !isHappy && !(mesh === this.chefMesh && this.focusedStation)) {
      const swing = Math.sin(this.time * 13 + u.phase) * 0.35;
      targetLeftArmX = -swing;
      targetRightArmX = swing;
    }

    if (mesh === this.chefMesh && this.focusedStation) {
      const a = this.chefAction;
      if (a.timer > 0) {
        a.timer = Math.max(0, a.timer - dt);
        if (a.timer === 0 && !a.holding && a.type !== 'oven_watch') {
          a.type = 'idle';
        }
      }

      if (a.type === 'drag') {
        targetHeadY = a.nx * 0.42;
        targetHeadX = 0.14 + a.ny * 0.18;
        targetHeadZ = -a.nx * 0.15;
        targetBodyRoll = -a.nx * 0.08;
        targetLeftArmZ = restLZ - a.nx * 0.28;
        targetRightArmZ = restRZ - a.nx * 0.28;
        targetLeftArmX = -0.58 + a.ny * 0.25;
        targetRightArmX = -0.68 + a.ny * 0.25;
        targetLeftElbowX = -0.55;
        targetRightElbowX = -0.62;
      } else if (a.type === 'pour' && a.holding) {
        targetHeadX = 0.22;
        targetHeadZ = Math.sin(this.time * 10) * 0.04;
        targetBodyY = 0.02 + Math.sin(this.time * 18) * 0.015;
        targetLeftArmX = -0.78;
        targetRightArmX = -0.78;
        targetLeftElbowX = -0.65;
        targetRightElbowX = -0.65;
      } else if (a.type === 'shake') {
        const s = a.dir * Math.sin((a.timer / 0.36) * Math.PI);
        targetBodyRoll = s * 0.18;
        targetBodyY = Math.abs(s) * 0.11;
        targetHeadZ = s * 0.22;
        targetLeftArmZ = -0.55 + s * 0.35;
        targetRightArmZ = 0.55 + s * 0.35;
        targetLeftArmX = -1.15;
        targetRightArmX = -1.15;
        targetLeftElbowX = -1.05;
        targetRightElbowX = -1.05;
      } else if (a.type === 'whisk') {
        targetHeadX = 0.18;
        targetHeadZ = Math.cos(a.whiskAngle) * 0.1;
        targetBodyY = 0.04 + Math.abs(Math.sin(a.whiskAngle)) * 0.05;
        targetLeftArmX = -0.5;
        targetRightArmZ = 0.22 + Math.sin(a.whiskAngle) * 0.38;
        targetRightArmX = -0.72 + Math.cos(a.whiskAngle) * 0.32;
        targetRightElbowX = -0.85;
      } else if (a.type === 'oven_watch') {
        const n = (a.needle - 0.5) * 2;
        targetHeadY = n * 0.42;
        targetHeadZ = -n * 0.12;
        targetHeadX = 0.12;
        targetLeftArmX = -0.35;
        targetRightArmX = -0.35;
        targetLeftElbowX = -0.6;
        targetRightElbowX = -0.6;
      } else if (a.type === 'flip') {
        const p = Math.sin((a.timer / 0.55) * Math.PI);
        targetBodyY = p * 0.25;
        targetHeadX = -p * 0.25;
        targetLeftArmZ = -0.3 - p * 0.9;
        targetRightArmZ = 0.3 + p * 0.9;
        targetLeftArmX = -0.4 - p * 0.95;
        targetRightArmX = -0.4 - p * 0.95;
        targetLeftElbowX = -0.35;
        targetRightElbowX = -0.35;
      } else if (a.type === 'scoop' || a.type === 'pipe') {
        const p = Math.sin((a.timer / 0.38) * Math.PI);
        targetBodyY = p * 0.08;
        targetHeadX = 0.16 * p;
        targetRightArmX = -0.5 - p * 0.45;
        targetRightElbowX = -0.65 - p * 0.3;
        targetLeftArmX = -0.3 - p * 0.2;
      } else if (isHappy) {
        targetLeftArmZ = -0.85 - Math.sin(this.time * 14) * 0.22;
        targetRightArmZ = 0.85 + Math.sin(this.time * 14) * 0.22;
        targetLeftArmX = -1.25;
        targetRightArmX = -1.25;
        targetLeftElbowX = -0.9;
        targetRightElbowX = -0.9;
      } else {
        targetHeadX = 0.08;
        targetLeftArmX = -0.32;
        targetRightArmX = -0.42;
        targetLeftElbowX = -0.55;
        targetRightElbowX = -0.7;
      }
    } else if (isHappy) {
      // Adorable Nendoroid raised-arms wave with bent elbows!
      targetLeftArmZ = -0.85 - Math.sin(this.time * 14) * 0.22;
      targetRightArmZ = 0.85 + Math.sin(this.time * 14) * 0.22;
      targetLeftArmX = -1.2;
      targetRightArmX = -1.2;
      targetLeftElbowX = -0.85;
      targetRightElbowX = -0.85;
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
    if (u.leftElbowPivot && u.rightElbowPivot) {
      u.leftElbowPivot.rotation.x = THREE.MathUtils.lerp(u.leftElbowPivot.rotation.x, targetLeftElbowX, k);
      u.rightElbowPivot.rotation.x = THREE.MathUtils.lerp(u.rightElbowPivot.rotation.x, targetRightElbowX, k);
    }

    if (u.leftLegPivot && u.rightLegPivot) {
      let targetLeftLegX = 0;
      let targetRightLegX = 0;
      if (u.isWalking) {
        const stride = Math.sin(this.time * 13 + u.phase) * 0.42;
        targetLeftLegX = stride;
        targetRightLegX = -stride;
      } else if (isHappy) {
        const kick = Math.sin(this.time * 12 + u.phase) * 0.25;
        targetLeftLegX = kick;
        targetRightLegX = -kick;
      }
      u.leftLegPivot.rotation.x = THREE.MathUtils.lerp(u.leftLegPivot.rotation.x, targetLeftLegX, k);
      u.rightLegPivot.rotation.x = THREE.MathUtils.lerp(u.rightLegPivot.rotation.x, targetRightLegX, k);
    }

    if (u.tailPivot) {
      u.tailPivot.rotation.y = Math.sin(this.time * (isHappy ? 12 : 5) + u.phase) * 0.35;
    }

    // Adorable floppy puppy ear bounce!
    if (u.floppyEars && u.floppyEars.length) {
      const eAmp = isHappy ? 0.24 : 0.08;
      const eSpd = isHappy ? 14 : 3.2;
      const swing = Math.sin(this.time * eSpd + u.phase) * eAmp;
      u.floppyEars.forEach((e) => {
        e.pivot.rotation.z = e.baseZ + e.side * swing;
      });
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
        this.chefMesh.userData.isWalking = Math.abs(dx) > 0.08;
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
      const goalX = rec.leaving ? rec.exitX : rec.targetX;
      const dx = goalX - rec.mesh.position.x;
      rec.mesh.userData.isWalking = Math.abs(dx) > 0.04;
      this.animateCharacter(rec.mesh, dt);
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
