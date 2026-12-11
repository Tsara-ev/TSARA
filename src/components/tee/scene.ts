import * as THREE from "three";

// Le t-shirt TSARA X CLA en vraie 3D, porté par un buste de couturière.
// Le maillage (buste + t-shirt d'une seule pièce, avec ses bords ouverts) est généré
// par scripts/maillage-tshirt.mjs dans public/models/tshirt.bin. Les vrais tirages
// sont imprimés sur le tissu par projection, devant et dos.

export type Cote = "devant" | "dos";
export type TeeScene = {
  tourner: (c: Cote) => void;
  /** Photographie le t-shirt seul, puis l'ôte du mannequin. Renvoie l'image (PNG). */
  envoler: () => string;
  /** Un t-shirt neuf descend se poser sur le mannequin. */
  poser: () => void;
  /** Petit saut, quand on choisit sa taille. */
  sauter: () => void;
  /** Zoom sur la poitrine (oui) ou retour à la vue entière (non). */
  zoomer: (oui: boolean) => void;
  actif: (oui: boolean) => void;
  detruire: () => void;
};

const TISSU = 0xf6f5f1;
const ECHELLE = 0.6 / 32767;
// Emplacements des tirages sur le corps, en mètres : centre x, centre y, largeur.
const DEVANT = { x: 0, y: 0.26, l: 0.245 }; // calé sur le BAT
const DOS = { x: 0, y: 0.25, l: 0.2 }; // au milieu des omoplates

type Maillage = { buste: THREE.BufferGeometry; tee: THREE.BufferGeometry; bords: THREE.Vector3[][] };

async function chargerMaillage(): Promise<Maillage> {
  const ab = await (await fetch("/models/tshirt.bin")).arrayBuffer();
  const h = new Uint32Array(ab, 0, 5);
  const longueurs = new Uint32Array(ab, 20, h[4]);
  let o = 20 + h[4] * 4;
  const bloc = <T extends ArrayBufferView>(make: (o: number) => T) => {
    const a = make(o);
    o += Math.ceil(a.byteLength / 4) * 4;
    return a;
  };
  const geo = (nv: number, ni: number) => {
    const q = bloc((x) => new Int16Array(ab, x, nv * 3));
    const pos = new Float32Array(nv * 3);
    for (let i = 0; i < pos.length; i++) pos[i] = q[i] * ECHELLE;
    const idx = bloc((x) => new Uint16Array(ab, x, ni));
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(idx), 1));
    g.computeVertexNormals();
    return g;
  };
  const buste = geo(h[0], h[1]);
  const tee = geo(h[2], h[3]);
  // Coordonnées de texture cylindriques (en mètres) pour la maille du tissu.
  const p = tee.getAttribute("position");
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = Math.atan2(p.getX(i), p.getZ(i)) * 0.15;
    uv[i * 2 + 1] = p.getY(i);
  }
  tee.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  const bords = Array.from(longueurs, (n) => {
    const p = bloc((x) => new Float32Array(ab, x, n * 3));
    return Array.from({ length: n }, (_, i) => new THREE.Vector3(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]));
  });
  return { buste, tee, bords };
}

function charger(src: string) {
  return new THREE.TextureLoader().loadAsync(src).then((t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });
}

// Tissu : blanc mat, envers un peu plus sombre, tirages projetés devant et dos.
// Bande de col : section plate (1,6 cm × 3 mm, bords arrondis) posée sur l'encolure,
// légèrement rentrée vers le cou.
function colRond(bord: THREE.Vector3[]) {
  const courbe = new THREE.CatmullRomCurve3(bord, true, "centripetal");
  const n = 160, m = 16;
  const centre = bord.reduce((c, p) => c.add(p), new THREE.Vector3()).divideScalar(bord.length);
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i < n; i++) {
    const p = courbe.getPointAt(i / n);
    const dehors = new THREE.Vector3(p.x - centre.x, 0, p.z - centre.z).normalize();
    const haut = new THREE.Vector3(0, 1, 0).addScaledVector(dehors, -0.35).normalize();
    for (let k = 0; k < m; k++) {
      const a = (k / m) * Math.PI * 2;
      const c = Math.cos(a), sn = Math.sin(a);
      const su = Math.sign(sn) * Math.pow(Math.abs(sn), 0.4) * 0.0105; // hauteur
      const se = Math.sign(c) * Math.pow(Math.abs(c), 0.4) * 0.0022; // épaisseur
      const q = p.clone().addScaledVector(haut, 0.008 + su).addScaledVector(dehors, se);
      pos.push(q.x, q.y, q.z);
    }
  }
  for (let i = 0; i < n; i++)
    for (let k = 0; k < m; k++) {
      const a = i * m + k, b = ((i + 1) % n) * m + k, c = ((i + 1) % n) * m + ((k + 1) % m), d = i * m + ((k + 1) % m);
      idx.push(a, b, d, b, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Relief du jersey de coton : mailles en V, fil irrégulier et froissés doux,
// calculé une fois puis converti en carte de normales.
function mailleJersey() {
  const N = 512;
  const h = new Float32Array(N * N);
  const bruit = (f: number, s: number) => {
    const g = new Float32Array((f + 1) * (f + 1)).map((_, i) => (Math.sin(i * 12.9898 + s * 78.233) * 43758.5453) % 1);
    return (x: number, y: number) => {
      const fx = (x / N) * f, fy = (y / N) * f, ix = Math.floor(fx), iy = Math.floor(fy);
      const tx = fx - ix, ty = fy - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const at = (a: number, b: number) => g[(a % f) + (b % f) * (f + 1)];
      return (at(ix, iy) * (1 - sx) + at(ix + 1, iy) * sx) * (1 - sy) + (at(ix, iy + 1) * (1 - sx) + at(ix + 1, iy + 1) * sx) * sy;
    };
  };
  const froisse = bruit(3, 1), fil = bruit(128, 3);
  const L = 8, H = 10; // une maille : 8 × 10 px
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const cx = (x % L) / L - 0.5, cy = (y % H) / H;
      const jambe = cx < 0 ? cx + 0.25 - (cy - 0.5) * 0.35 : cx - 0.25 + (cy - 0.5) * 0.35;
      const v = Math.exp(-(jambe * jambe) / 0.012) * (0.75 + 0.25 * Math.sin(cy * Math.PI));
      h[x + y * N] = v * 0.6 + fil(x, y) * 0.15 + froisse(x, y) * 2.5;
    }
  const data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const at = (a: number, b: number) => h[((a + N) % N) + ((b + N) % N) * N];
      const dx = at(x + 1, y) - at(x - 1, y), dy = at(x, y + 1) - at(x, y - 1);
      const l = Math.hypot(dx, dy, 1);
      const i = (x + y * N) * 4;
      data[i] = ((-dx / l) * 0.5 + 0.5) * 255;
      data[i + 1] = ((dy / l) * 0.5 + 0.5) * 255;
      data[i + 2] = ((1 / l) * 0.5 + 0.5) * 255;
      data[i + 3] = 255;
    }
  const t = new THREE.DataTexture(data, N, N);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / 0.045, 1 / 0.045); // un motif = 4,5 cm de tissu
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

function materiauTshirt(devant: THREE.Texture, dos: THREE.Texture) {
  const m = new THREE.MeshPhysicalMaterial({
    color: TISSU,
    roughness: 0.92,
    side: THREE.DoubleSide,
    normalMap: mailleJersey(),
    normalScale: new THREE.Vector2(0.7, 0.7),
    sheen: 1,
    sheenColor: new THREE.Color(0xffffff),
    sheenRoughness: 0.55,
  });
  const rect = (r: { x: number; y: number; l: number }, t: THREE.Texture) => {
    const img = t.image as HTMLImageElement;
    const hauteur = (r.l * img.height) / img.width;
    return new THREE.Vector4(r.x, r.y, r.l, hauteur);
  };
  m.onBeforeCompile = (s) => {
    s.uniforms.tirageDevant = { value: devant };
    s.uniforms.tirageDos = { value: dos };
    s.uniforms.zoneDevant = { value: rect(DEVANT, devant) };
    s.uniforms.zoneDos = { value: rect(DOS, dos) };
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vPosO;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPosO = position;");
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vPosO;\nuniform sampler2D tirageDevant;\nuniform sampler2D tirageDos;\nuniform vec4 zoneDevant;\nuniform vec4 zoneDos;\n" +
          "float dedans(vec2 uv){ return step(0.0,uv.x)*step(uv.x,1.0)*step(0.0,uv.y)*step(uv.y,1.0); }",
      )
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        if (gl_FrontFacing) {
          vec2 uvD = (vPosO.xy - (zoneDevant.xy - zoneDevant.zw * 0.5)) / zoneDevant.zw;
          vec2 uvO = (vec2(-vPosO.x, vPosO.y) - (zoneDos.xy - zoneDos.zw * 0.5)) / zoneDos.zw;
          vec4 d = texture2D(tirageDevant, uvD) * dedans(uvD) * step(0.0, vPosO.z);
          vec4 o = texture2D(tirageDos, uvO) * dedans(uvO) * step(vPosO.z, 0.0);
          diffuseColor.rgb *= mix(vec3(1.0), d.rgb, d.a) * mix(vec3(1.0), o.rgb, o.a);
        } else {
          diffuseColor.rgb *= 0.8;
        }`,
      );
  };
  return m;
}

function ombreAuSol() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(0,0,0,0.55)");
  r.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(0.6, 0.6),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  return m;
}

export async function creerScene(
  canvas: HTMLCanvasElement,
  { onCote, onZoom, reduit }: { onCote: (c: Cote) => void; onZoom?: (zoome: boolean) => void; reduit: boolean },
): Promise<TeeScene> {
  const [maillage, devant, dos] = await Promise.all([
    chargerMaillage(),
    charger("/brand/print-devant.png"),
    charger("/brand/print-dos.png"),
  ]);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  devant.anisotropy = dos.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 20);
  camera.position.set(0, 0.16, 2.75);
  camera.lookAt(0, 0.04, 0);

  // Lumières : une principale chaude, un contre-jour rouge TSARA, un fond doux.
  scene.add(new THREE.HemisphereLight(0xfff6ea, 0x1a1412, 1.15));
  const cle = new THREE.DirectionalLight(0xffffff, 2.3);
  cle.position.set(1.4, 2.2, 2.6);
  scene.add(cle);
  const douce = new THREE.DirectionalLight(0xfff1e0, 0.7);
  douce.position.set(-2, 0.5, 2);
  scene.add(douce);
  const contre = new THREE.DirectionalLight(0xe8191f, 3);
  contre.position.set(-2.2, 1.2, -2.4);
  scene.add(contre);
  const contre2 = new THREE.DirectionalLight(0xe8191f, 1.5);
  contre2.position.set(2.4, 0.6, -2);
  scene.add(contre2);

  const pivot = new THREE.Group();
  scene.add(pivot);

  // Le buste de couturière : lin sombre, pied et socle en métal, bouton en laiton.
  const lin = new THREE.MeshStandardMaterial({ color: 0x3b332d, roughness: 0.95 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.35, metalness: 0.8 });
  const laiton = new THREE.MeshStandardMaterial({ color: 0xb08a3c, roughness: 0.3, metalness: 0.9 });
  pivot.add(new THREE.Mesh(maillage.buste, lin));
  const bouton = new THREE.Mesh(new THREE.SphereGeometry(0.022, 24, 16), laiton);
  bouton.position.set(0, 0.545, -0.004);
  pivot.add(bouton);
  const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.22, 16), metal);
  tige.position.y = -0.42;
  pivot.add(tige);
  const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.02, 48), metal);
  socle.position.y = -0.53;
  pivot.add(socle);
  const ombre = ombreAuSol();
  ombre.position.y = -0.541;
  scene.add(ombre);

  // Le t-shirt et son col rond (bande côtelée plate qui remonte le long du cou).
  const habit = new THREE.Group();
  habit.add(new THREE.Mesh(maillage.tee, materiauTshirt(devant, dos)));
  habit.add(new THREE.Mesh(colRond(maillage.bords[1]), new THREE.MeshStandardMaterial({ color: 0xefede7, roughness: 0.9 })));
  pivot.add(habit);
  const mannequin = pivot.children.filter((o) => o !== habit).concat(ombre);

  // Le t-shirt a sa propre petite physique : hauteur et tour sur lui-même, en ressorts.
  // Au départ, il attend au-dessus du cadre et descend sur le buste à la première apparition.
  let hy = reduit ? 0 : 0.75, hv = 0, tour = reduit ? 0 : -Math.PI * 2, tv = 0;
  habit.position.y = hy;
  habit.rotation.y = tour;

  // Rotation : au doigt avec élan, puis on se pose ; au repos, il tourne doucement.
  let angle = -0.5, vitesse = 0, cible: number | null = 0, inclinaison = 0, inclinaisonCible = 0;
  let glisse: { x: number; y: number; t: number } | null = null;
  let repos = performance.now();
  let actif = false, raf = 0, coteCourant: Cote = "devant";

  const taille = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(taille);
  ro.observe(canvas);
  taille();

  // Zoom : on rapproche la caméra d'un point du t-shirt (foyer), qu'on peut ensuite déplacer.
  const ZOOM_MAX = 4.2, RECUL = 2.75, FOYER_Y = 0.04;
  let zoom = 1, zoomCible = 1;
  const foyer = new THREE.Vector2(0, FOYER_Y), foyerCible = foyer.clone();
  let zoomeAnnonce = false;
  // Le point du plan du t-shirt sous le doigt, en mètres.
  const pointSous = (cx: number, cy: number) => {
    const r = canvas.getBoundingClientRect();
    const nx = ((cx - r.left) / r.width) * 2 - 1, ny = 1 - ((cy - r.top) / r.height) * 2;
    const demi = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (RECUL / zoom);
    return new THREE.Vector2(foyer.x + nx * demi * camera.aspect, foyer.y + ny * demi);
  };
  const viser = (z: number, cx?: number, cy?: number) => {
    const avantZ = zoomCible;
    zoomCible = THREE.MathUtils.clamp(z, 1, ZOOM_MAX);
    if (zoomCible > 1.05 && avantZ <= 1.05) faceProche();
    if (zoomCible <= 1.01) foyerCible.set(0, FOYER_Y);
    else if (cx !== undefined && cy !== undefined) {
      // Le point visé reste sous le doigt pendant le zoom.
      const p = pointSous(cx, cy);
      foyerCible.copy(p).addScaledVector(foyerCible.clone().sub(p), avantZ / zoomCible);
    }
    borner();
    demarrer();
  };
  const borner = () => {
    foyerCible.x = THREE.MathUtils.clamp(foyerCible.x, -0.34, 0.34);
    foyerCible.y = THREE.MathUtils.clamp(foyerCible.y, -0.3, 0.5);
  };
  const zoome = () => zoomCible > 1.05;
  // Pour regarder un détail, le t-shirt se pose de face (ou de dos), sans élan.
  const faceProche = () => {
    if (glisse) return;
    cible = Math.round(angle / Math.PI) * Math.PI;
  };

  const doigts = new Map<number, { x: number; y: number }>();
  let pince: { d: number; z: number } | null = null;
  let dernierTap = 0;
  const ecart = () => {
    const [a, b] = [...doigts.values()];
    return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  };

  const bas = (e: PointerEvent) => {
    canvas.setPointerCapture(e.pointerId);
    doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (doigts.size === 2) {
      pince = { d: ecart().d, z: zoomCible };
      glisse = null;
      return;
    }
    // Double tap / double clic : zoom sur le détail, ou retour à la vue entière.
    const now = performance.now();
    if (now - dernierTap < 300) {
      dernierTap = 0;
      viser(zoome() ? 1 : 2.8, e.clientX, e.clientY);
      return;
    }
    dernierTap = now;
    glisse = { x: e.clientX, y: e.clientY, t: now };
    if (!zoome()) {
      cible = null;
      vitesse = 0;
    }
    demarrer();
  };
  const bouge = (e: PointerEvent) => {
    if (!doigts.has(e.pointerId)) return;
    doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pince && doigts.size === 2) {
      const { d, x, y } = ecart();
      viser(pince.z * (d / pince.d), x, y);
      return;
    }
    if (!glisse) return;
    const now = performance.now();
    if (zoome()) {
      // Zoomé, le doigt promène la vue sur le tissu.
      const r = canvas.getBoundingClientRect();
      const parPx = (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (RECUL / zoom)) / r.height;
      foyerCible.x -= (e.clientX - glisse.x) * parPx;
      foyerCible.y += (e.clientY - glisse.y) * parPx;
      borner();
      glisse = { x: e.clientX, y: e.clientY, t: now };
      return;
    }
    const dx = ((e.clientX - glisse.x) / canvas.clientWidth) * Math.PI * 1.6;
    angle += dx;
    vitesse = dx / Math.max((now - glisse.t) / 1000, 0.008);
    inclinaisonCible = THREE.MathUtils.clamp(((e.clientY - canvas.getBoundingClientRect().top) / canvas.clientHeight - 0.5) * 0.3, -0.15, 0.15);
    glisse = { x: e.clientX, y: e.clientY, t: now };
  };
  const haut = (e: PointerEvent) => {
    doigts.delete(e.pointerId);
    if (doigts.size < 2) pince = null;
    if (!glisse) return;
    glisse = null;
    inclinaisonCible = 0;
    if (zoome()) return;
    // On suit l'élan, puis on se pose sur la face la plus proche.
    const projete = angle + vitesse * 0.35;
    cible = Math.round(projete / Math.PI) * Math.PI;
    repos = performance.now();
  };
  // Molette : pincement du trackpad (ctrl) ou molette une fois zoomé ; sinon la page défile.
  const molette = (e: WheelEvent) => {
    if (!e.ctrlKey && !zoome()) return;
    e.preventDefault();
    viser(zoomCible * Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0025)), e.clientX, e.clientY);
  };
  canvas.addEventListener("pointerdown", bas);
  canvas.addEventListener("pointermove", bouge);
  canvas.addEventListener("pointerup", haut);
  canvas.addEventListener("pointercancel", haut);
  canvas.addEventListener("wheel", molette, { passive: false });

  let avant = performance.now();
  const image = (now: number) => {
    const dt = Math.min((now - avant) / 1000, 0.05);
    avant = now;
    // Caméra : se rapproche du foyer en douceur.
    const k = reduit ? 1 : Math.min(dt * 9, 1);
    zoom += (zoomCible - zoom) * k;
    foyer.lerp(foyerCible, k);
    camera.position.set(foyer.x, 0.16 + (foyer.y - FOYER_Y), RECUL / zoom);
    camera.lookAt(foyer.x, foyer.y, 0);
    if (zoome() !== zoomeAnnonce) {
      zoomeAnnonce = zoome();
      onZoom?.(zoomeAnnonce);
    }
    if (zoome()) repos = now; // pas de tour automatique pendant qu'on regarde un détail
    if (!glisse) {
      if (cible !== null) {
        // Ressort amorti vers la face visée.
        const f = (cible - angle) * 60 - vitesse * 11;
        vitesse += f * dt;
        angle += vitesse * dt;
        if (Math.abs(cible - angle) < 0.0005 && Math.abs(vitesse) < 0.002) {
          angle = cible;
          vitesse = 0;
          cible = null;
          repos = now;
        }
      } else if (!reduit && now - repos > 2500) {
        angle += dt * 0.42; // tour lent au repos
      }
    }
    inclinaison += (inclinaisonCible - inclinaison) * Math.min(dt * 8, 1);
    pivot.rotation.y = angle;
    pivot.rotation.x = inclinaison;
    if (habit.visible) {
      hv += (-hy * 90 - hv * 10.5) * dt;
      hy += hv * dt;
      tv += (-tour * 38 - tv * 9) * dt;
      tour += tv * dt;
      habit.position.y = hy;
      habit.rotation.y = tour;
      // Le tissu s'écrase un peu quand il touche les épaules.
      const choc = THREE.MathUtils.clamp(-hv * 0.05, -0.06, 0.06) * (hy < 0.05 ? 1 : 0);
      habit.scale.set(1 + choc * 0.4, 1 - choc, 1 + choc * 0.4);
    }
    const c: Cote = Math.cos(angle) >= 0 ? "devant" : "dos";
    if (c !== coteCourant) {
      coteCourant = c;
      onCote(c);
    }
    renderer.render(scene, camera);
    raf = actif ? requestAnimationFrame(image) : 0;
  };
  const demarrer = () => {
    if (actif && !raf) {
      avant = performance.now();
      raf = requestAnimationFrame(image);
    }
  };

  renderer.render(scene, camera);

  return {
    envoler() {
      // On revient à la vue entière d'un coup, pour photographier tout le t-shirt.
      zoom = zoomCible = 1;
      foyer.set(0, FOYER_Y);
      foyerCible.copy(foyer);
      camera.position.set(0, 0.16, RECUL);
      camera.lookAt(0, FOYER_Y, 0);
      mannequin.forEach((o) => (o.visible = false));
      habit.position.y = 0;
      habit.rotation.y = 0;
      habit.scale.set(1, 1, 1);
      renderer.render(scene, camera);
      const image = canvas.toDataURL("image/png");
      mannequin.forEach((o) => (o.visible = true));
      habit.visible = false;
      renderer.render(scene, camera);
      return image;
    },
    poser() {
      habit.visible = true;
      if (reduit) {
        hy = hv = tour = tv = 0;
      } else {
        hy = 0.75;
        hv = 0;
        tour = -Math.PI * 2;
        tv = 0;
      }
      demarrer();
    },
    zoomer(oui) {
      if (oui) {
        faceProche();
        zoomCible = 2.6;
        foyerCible.set(0, Math.cos(angle) >= 0 ? DEVANT.y : DOS.y);
      } else {
        zoomCible = 1;
        foyerCible.set(0, FOYER_Y);
      }
      demarrer();
    },
    sauter() {
      if (reduit || !habit.visible) return;
      hv = Math.max(hv, 0) + 1.6;
      tv += 7;
      demarrer();
    },
    tourner(c) {
      const base = Math.round(angle / (2 * Math.PI)) * 2 * Math.PI;
      cible = c === "devant" ? base : base + Math.PI;
      if (Math.abs(cible - angle) > Math.PI) cible -= Math.sign(cible - angle) * 2 * Math.PI;
      if (reduit) {
        angle = cible;
        cible = null;
        vitesse = 0;
        repos = performance.now();
        pivot.rotation.y = angle;
        renderer.render(scene, camera);
        coteCourant = c;
        onCote(c);
      }
      demarrer();
    },
    actif(oui) {
      actif = oui;
      if (oui) demarrer();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    detruire() {
      actif = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", bas);
      canvas.removeEventListener("pointermove", bouge);
      canvas.removeEventListener("pointerup", haut);
      canvas.removeEventListener("pointercancel", haut);
      canvas.removeEventListener("wheel", molette);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const m = o.material as THREE.MeshStandardMaterial;
          m.map?.dispose();
          m.normalMap?.dispose();
          m.dispose();
        }
      });
      devant.dispose();
      dos.dispose();
      renderer.dispose();
    },
  };
}
