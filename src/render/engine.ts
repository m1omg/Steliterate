import * as THREE from 'three';
import { residentsSeen } from '../game/sim/claims';
import { ERA_BY_ID } from '../game/eras';
import type { GameState } from '../game/types';
import { OrbitRig } from './camera';
import { GalaxyView, type Pickable } from './galaxyView';
import { createPost, type PostChain } from './post';
import { SystemView, type RevealEnd, type RevealStep } from './systemView';
import { noteRenderer } from './nebulaCloud';
import { VIEW_MODE } from './shaders/bodies';
import { calendarEra } from '../game/fate';
import { allColonies, colonies, ownColony } from '../game/sim/util';

export type ViewKind = 'galaxy' | 'system';
export type Quality = 'low' | 'medium' | 'high';

export interface EngineEvents {
  onPick: (p: Pickable | null, view: ViewKind, pointerType?: string) => void;
  onHover: (p: Pickable | null, x: number, y: number) => void;
  onEnterSystem: (systemId: string) => void;
  /** Zoomed out past the edge of a system: back to the galaxy. */
  onLeaveSystem?: () => void;
  /**
   * What the view shows now, the galaxy or the inside of a system, whoever asked for it: the engine
   * goes back to the galaxy by itself when the system looked into is lost, and until 29 Dec the
   * buttons went on saying "System", with no way into the next star from its panel.
   */
  onView?: (v: ViewKind) => void;
  /** The camera started or stopped following a world or a fleet. */
  onFollow?: (f: Followed | null) => void;
  /** The player started to turn, pan or zoom the view by hand. */
  onGesture?: () => void;
  /** Where a survey reveal has come to (the card), and null once it is over. */
  onReveal?: (r: RevealStep | null) => void;
  /** Whether survey reveals play (Settings). */
  revealsOn?: () => boolean;
}

export interface Followed {
  kind: 'body' | 'fleet';
  id: string;
  /** Kept centred at the zoom the view had, not flown in close. */
  keepZoom?: boolean;
}

/** How a click on a swarm's cloud scores against things near the pointer (0 = right on it, 1 = at the edge of reach). */
const SWARM_HAZE = 0.5;
/** Zooming the galaxy view closer than this dives into the system at the focus. */
const ENTER_ZOOM = 12;
/** How far past a system view's widest zoom the player must push to leave it (log scale). */
const LEAVE_PUSH = Math.log(1.5);

interface Label {
  el: HTMLDivElement;
  used: boolean;
  /** The pickable it names (a touch on it picks that). */
  pick?: string;
}

// One renderer, two scenes. The loop measures real elapsed time; nothing depends on how
// often the browser asks for frames.

export class Engine {
  renderer: THREE.WebGLRenderer;
  camera: THREE.PerspectiveCamera;
  rig: OrbitRig;
  galaxyScene = new THREE.Scene();
  systemScene = new THREE.Scene();
  galaxy = new GalaxyView();
  system = new SystemView();
  post: PostChain;
  view: ViewKind = 'galaxy';
  private last = 0;
  private now = 0;
  private fade = 0;
  private fadeTarget = 0;
  private pendingSwitch: (() => void) | null = null;
  private state: GameState | null = null;
  private labels: Label[] = [];
  private labelLayer: HTMLDivElement;
  private running = false;
  private galaxyCam = { target: new THREE.Vector3(), distance: 220, yaw: 0.6, pitch: 0.85 };
  private leavePush = 0;
  private focusY: number | null = null;
  /** Where on screen what is selected should sit across (the magnifier mode's column covers one side), or null for the middle. */
  private focusX: number | null = null;
  /** The same for a phone held sideways, whose selection panel covers the right of the map (the magnifier mode's column comes first). */
  private sheetFocusX: number | null = null;
  private viewShiftX = 0;
  /** The magnifier mode: larger markers and labels, a wider reach for the pointer, no grain, vignette or fringes. */
  private lv = false;
  /** The interface's zoom, which the magnifier mode's labels follow. */
  private uiZoom = 1;
  /** The camera, the page and the interface's size the galaxy map's labels were last laid out for (labelsStand). */
  private labelCam = new Float64Array(36);
  private labelsDirty = true;
  /** The browser took the GPU away (a phone backgrounding the page, a driver reset). */
  contextLost = false;
  /** Lost: true when the picture goes, false when it is back. 'stuck' if it will not come back. */
  onContextChange: ((state: 'lost' | 'restored' | 'stuck') => void) | null = null;
  private lostTimer = 0;
  private viewShift = 0;
  quality: Quality = 'high';
  private tint = new THREE.Color(1, 0.94, 0.88);
  private tintGoal = new THREE.Color(1, 0.94, 0.88);
  timeScale = 1;
  showLabels = true;

  constructor(private host: HTMLElement, private events: EngineEvents) {
    // no multisampled canvas: every frame is drawn into the post chain's own buffers (post.ts), and
    // only its last full-screen pass reaches the canvas, where multisampling changes no pixel but
    // costs memory and a resolve each frame (12 Oct)
    this.renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    this.renderer.setClearColor('#030306');
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    // (a software renderer draws a nebula's cloud at Low's cost: nebulaCloud.ts)
    noteRenderer(this.renderer);
    host.appendChild(this.renderer.domElement);
    this.renderer.domElement.className = 'stage-canvas';
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 30000);
    this.rig = new OrbitRig(this.camera, this.renderer.domElement);
    this.galaxyScene.background = new THREE.Color('#020204');
    this.systemScene.background = new THREE.Color('#020204');
    this.galaxyScene.add(this.galaxy.group);
    this.systemScene.add(this.system.group);
    this.post = createPost(this.renderer, this.galaxyScene, this.camera);
    this.labelLayer = document.createElement('div');
    this.labelLayer.className = 'label-layer';
    host.appendChild(this.labelLayer);
    this.rig.onClick = (x, y, type) => this.click(x, y, type);
    this.rig.zoomAnchor = (x, y) => (this.view === 'galaxy' ? this.zoomAnchorAt(x, y) : null);
    this.rig.onZoomIntent = (requested) => this.zoomIntent(requested);
    this.rig.onHover = (x, y) => this.events.onHover(this.pickAt(x, y), x, y);
    this.rig.onGesture = () => {
      // a hand on the view in a survey reveal's flight takes the camera from it, where it is
      if (this.revealing) this.system.stopReveal('drop');
      this.events.onGesture?.();
    };
    this.system.onReveal = (r) => this.events.onReveal?.(r);
    this.system.onRevealEnd = (how, focus, yaw) => this.revealEnded(how, focus, yaw);
    window.addEventListener('resize', this.resize);
    // Phones drop the GPU context when the page goes to the background. three.js asks for it
    // back; hide the dead canvas meanwhile (some browsers paint it white), rebuild on return,
    // and if it never comes back, say so.
    const canvas = this.renderer.domElement;
    canvas.addEventListener('webglcontextlost', () => {
      this.contextLost = true;
      canvas.style.visibility = 'hidden';
      this.onContextChange?.('lost');
      this.watchLost();
    });
    canvas.addEventListener('webglcontextrestored', () => {
      this.contextLost = false;
      window.clearTimeout(this.lostTimer);
      this.galaxy.invalidate();
      if (this.state) this.setState(this.state);
      this.resize();
      canvas.style.visibility = '';
      this.onContextChange?.('restored');
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      this.resize();
      if (this.contextLost) this.watchLost();
    });
    this.renderer.domElement.addEventListener('dblclick', (e) => {
      // (in a survey reveal's flight a click is Next, and two are two)
      if (this.revealing) return;
      const p = this.pickAt(e.clientX, e.clientY);
      if (p?.kind === 'fleet') return this.focusFleet(p.id);
      if (!p || p.kind !== 'system') return;
      if (this.view === 'galaxy') this.events.onEnterSystem(p.id);
      // with a mouse one click only selects; a double-click flies to the world, or back out to the whole system
      else if (p.id.startsWith('body:')) this.focusBody(p.id.slice(5));
      else this.frameSystem();
    });
    this.resize();
  }

  /** While visible and still lost: nudge the browser, then give up and report. */
  private watchLost() {
    window.clearTimeout(this.lostTimer);
    if (document.visibilityState !== 'visible') return;
    this.lostTimer = window.setTimeout(() => {
      if (!this.contextLost || document.visibilityState !== 'visible') return;
      try {
        this.renderer.forceContextRestore();
      } catch {
        // no WEBGL_lose_context: nothing to nudge
      }
      this.lostTimer = window.setTimeout(() => {
        if (this.contextLost && document.visibilityState === 'visible') this.onContextChange?.('stuck');
      }, 3000);
    }, 1500);
  }

  setQuality(q: Quality) {
    const was = this.system.quality;
    this.quality = q;
    this.resize();
    this.post.bloom.enabled = q !== 'low';
    // the system view draws fewer filaments, motes and ellipses on Low, and colour past white only where bloom runs
    this.system.quality = q;
    if (was !== q && this.view === 'system' && this.system.systemId && this.state) this.system.build(this.state, this.system.systemId);
  }

  private pixelRatio(): number {
    const cap = this.quality === 'low' ? 1 : this.quality === 'medium' ? 1.5 : 2;
    return Math.min(window.devicePixelRatio || 1, cap);
  }

  resize = () => {
    const w = this.host.clientWidth || window.innerWidth;
    const h = this.host.clientHeight || window.innerHeight;
    const pr = this.pixelRatio();
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h);
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.post.setSize(w, h, pr);
    this.galaxy.setPixelRatio(pr);
  };

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    const loop = (ts: number) => {
      if (!this.running) return;
      requestAnimationFrame(loop);
      const dt = Math.min(0.1, Math.max(0, (ts - this.last) / 1000));
      this.last = ts;
      this.frame(dt * this.timeScale);
    };
    requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
  }

  /**
   * Advance everything by dt seconds of real time and draw. Public so tests can drive it; `draw`
   * false steps it without drawing (a check stepping hundreds of frames to compare frame rates
   * needs the state, not the pictures: drawn in software they took minutes).
   */
  frame(dt: number, draw = true) {
    this.now += dt;
    // crossfade between views, time-based
    const k = 1 - Math.exp(-9 * dt);
    this.fade += (this.fadeTarget - this.fade) * k;
    if (this.pendingSwitch && this.fade > 0.97) {
      const fn = this.pendingSwitch;
      this.pendingSwitch = null;
      fn();
      this.fadeTarget = 0;
    }
    this.tint.lerp(this.tintGoal, 1 - Math.exp(-1.5 * dt));
    // slide the picture so the focus sits where the UI asked (phones: above an open panel)
    const el = this.renderer.domElement;
    const w = el.clientWidth || window.innerWidth;
    const h = el.clientHeight || window.innerHeight;
    const shiftGoal = this.focusY === null ? 0 : h / 2 - this.focusY;
    const fx = this.focusX ?? this.sheetFocusX;
    const shiftGoalX = fx === null ? 0 : w / 2 - fx;
    const ease = 1 - Math.exp(-8 * dt);
    this.viewShift += (shiftGoal - this.viewShift) * ease;
    this.viewShiftX += (shiftGoalX - this.viewShiftX) * ease;
    if (Math.abs(this.viewShift) > 0.5 || Math.abs(this.viewShiftX) > 0.5) this.camera.setViewOffset(w, h, this.viewShiftX, this.viewShift, w, h);
    else if (this.camera.view) this.camera.clearViewOffset();
    const u = this.post.finish.uniforms;
    u.uTime.value = this.now;
    u.uFade.value = this.fade;
    u.uTint.value.copy(this.tint);
    if (this.view === 'galaxy') this.galaxy.update(dt, this.now, this.camera, this.rig.distance);
    else this.system.update(dt, this.camera, this.rig.distance);
    // a survey reveal's flight puts the camera where it is at this moment of it (systemView.ts)
    const pose = this.view === 'system' ? this.system.cinema : null;
    if (pose) this.rig.setPose(pose.target, pose.distance, pose.yaw, pose.pitch);
    // the rig moves after the scene so a followed planet is centred on this frame's position
    this.rig.update(dt);
    if (this.followed && !this.rig.follow) this.setFollowed(null);
    // a nebula's cloud, into its own buffer first (systemView)
    if (!draw) return;
    if (this.view === 'system') this.system.prerender(this.renderer, this.camera);
    this.post.composer.render(dt);
    this.updateLabels();
  }

  /** Feed a fresh game state. Rebuilds what changed. */
  setState(state: GameState) {
    // (another game, or one loaded: a survey reveal belongs to the game it began in)
    if (this.state && state !== this.state) this.system.stopReveal('drop');
    this.state = state;
    this.labelsDirty = true;
    const era = ERA_BY_ID[state.era];
    this.galaxy.setPalette(era.accent, era.neon);
    this.system.neon.set(era.neon);
    this.tintGoal.set(state.era === 'interregnum' ? '#fff3dc' : state.era === 'dusk' ? '#fff0e2' : state.era === 'degenerate' ? '#e6eeff' : state.era === 'blackhole' ? '#ece6ff' : '#e2e4e8');
    this.post.finish.uniforms.uGrain.value = this.grain();
    this.galaxy.sync(state, this.now);
    if (this.view === 'system' && this.system.systemId) {
      // a system that is gone, or one this game never had (a save from another game was loaded), sends us back out
      const sys = state.systems[this.system.systemId];
      if (!sys || sys.gone) this.showGalaxy();
      else this.system.build(state, this.system.systemId);
    }
  }

  /** In the galaxy view: make a star the centre the view turns and zooms around, at the same zoom. */
  centreOn(systemId: string) {
    if (this.view !== 'galaxy' || this.rig.follow) return;
    this.focusGalaxyOn(systemId, this.rig.goalDistance, false, 0.6);
  }

  focusGalaxyOn(systemId: string, distance = 160, instant = false, duration = 1.2) {
    const s = this.state?.systems[systemId];
    if (!s) return;
    const t = new THREE.Vector3(s.pos.x, s.pos.y, s.pos.z);
    if (instant) this.rig.jump(t, distance);
    else this.rig.flyTo(t, distance, duration);
  }

  showSystem(systemId: string, focusBodyId?: string) {
    if (!this.state) return;
    // a system the galaxy has lost has no inside (a battle's report or its own panel may still name
    // it): the galaxy, where it was
    const sys = this.state.systems[systemId];
    if (!sys || sys.gone) {
      this.showGalaxy(systemId);
      if (this.view === 'galaxy') this.events.onView?.('galaxy');
      return;
    }
    const go = () => {
      if (this.view === 'galaxy') {
        // (entered by zooming in: come back a little further out, to see the neighbourhood)
        this.galaxyCam = { target: this.rig.goalTarget.clone(), distance: Math.max(this.rig.goalDistance, 36), yaw: this.rig.goalYaw, pitch: this.rig.goalPitch };
      }
      this.leavePush = 0;
      this.view = 'system';
      this.events.onView?.('system');
      this.system.build(this.state!, systemId);
      this.post.setScene(this.systemScene, this.camera);
      this.rig.minDistance = 4;
      this.rig.maxDistance = 600;
      this.rig.jump(new THREE.Vector3(0, 0, 0), 150);
      this.rig.goalPitch = this.rig.pitch = 0.5;
      this.rig.flyTo(new THREE.Vector3(0, 0, 0), this.system.frameDistance(), 1.4);
      if (focusBodyId) {
        this.system.selectedBody = focusBodyId;
        this.focusBody(focusBodyId);
      }
      // charted since we last looked: the camera flies to each of its worlds in turn (the one we came
      // to see first, and last again), facing as the view would have
      this.revealNext = null;
      if (this.toReveal.delete(systemId) && this.state === this.revealGame && (this.events.revealsOn?.() ?? true)) this.system.startReveal(this.state!, focusBodyId, this.rig.goalYaw);
    };
    // (a reveal ahead, once the view has faded over: the turn's events wait for it)
    this.revealNext = this.revealWaiting(systemId) ? systemId : null;
    this.fadeTarget = 1;
    this.pendingSwitch = go;
  }

  /** Systems charted by our probes and not yet looked into, whose worlds a survey reveal shows (turnflow.ts). */
  private toReveal = new Set<string>();
  /** The game they were charted in (another game, or the same one loaded again, forgets them). */
  private revealGame: GameState | null = null;
  /** A system the view is about to enter whose survey reveal will play (until the view has faded over to it). */
  private revealNext: string | null = null;

  /** Entering this system now would play its survey reveal (it was charted, not yet looked into, and reveals are on). */
  revealWaiting(systemId: string): boolean {
    return this.toReveal.has(systemId) && this.state === this.revealGame && (this.events.revealsOn?.() ?? true);
  }

  /** A survey reveal is about to begin: the view is fading over to a system that will play one. */
  get revealAhead(): boolean {
    return this.revealNext !== null;
  }

  /** These systems have just been charted: entering one plays its survey reveal. */
  markForReveal(state: GameState, systemIds: string[]) {
    if (state !== this.revealGame) {
      this.toReveal.clear();
      this.revealGame = state;
    }
    for (const id of systemIds) this.toReveal.add(id);
  }

  /** Skip the survey reveal playing now (every world at once); `all`, and the ones still waiting too. */
  skipReveal(all = false) {
    this.system.stopReveal('skip');
    if (all) {
      this.toReveal.clear();
      this.revealNext = null;
    }
  }

  /** The survey reveal's Next: on to its next world now. */
  nextReveal() {
    if (this.revealing) this.system.nextShot();
  }

  /** A survey reveal is playing. */
  get revealing(): boolean {
    return this.view === 'system' && this.system.revealing;
  }

  /**
   * After a survey reveal: played out, the camera is where it ends, on the whole system or on the
   * world the view was entered for (followed from now); skipped, it flies there; let go of (a hand
   * on the view, another system or game), it stays.
   */
  private revealEnded(how: RevealEnd, focus: string | null, yaw: number) {
    if (how === 'drop' || this.view !== 'system') return;
    if (focus) return this.focusBody(focus);
    if (how !== 'skip') return;
    this.rig.flyTo(new THREE.Vector3(0, 0, 0), this.system.frameDistance(), 1.0);
    // (the nearest way round to the yaw it began with)
    this.rig.goalYaw = this.rig.yaw + Math.atan2(Math.sin(yaw - this.rig.yaw), Math.cos(yaw - this.rig.yaw));
    this.rig.goalPitch = 0.5;
  }

  /**
   * Back to the galaxy, centred on focusId if given, else on the system just left (at the zoom
   * the galaxy was seen from before), so the view never comes back off-centre.
   */
  showGalaxy(focusId?: string, distance?: number, instant = false) {
    const go = () => {
      const from = this.system.systemId;
      this.system.stopReveal('drop');
      this.view = 'galaxy';
      this.events.onView?.('galaxy');
      this.post.setScene(this.galaxyScene, this.camera);
      this.rig.minDistance = 6;
      this.rig.maxDistance = 9000;
      this.rig.jump(this.galaxyCam.target, this.galaxyCam.distance);
      this.rig.goalYaw = this.rig.yaw = this.galaxyCam.yaw;
      this.rig.goalPitch = this.rig.pitch = this.galaxyCam.pitch;
      this.system.systemId = null;
      const at = focusId ?? from;
      if (at) this.focusGalaxyOn(at, distance ?? this.galaxyCam.distance, true);
    };
    if (this.view === 'galaxy') {
      // (a system asked for, and taken back before the view had faded over to it)
      this.pendingSwitch = this.revealNext = null;
      this.fadeTarget = 0;
      if (focusId) this.focusGalaxyOn(focusId, distance ?? this.rig.goalDistance, instant);
      return;
    }
    this.fadeTarget = 1;
    this.pendingSwitch = go;
  }

  /** Mark what is selected. `fly` (the default) also brings a picked world into focus in the system view. */
  select(id: string | null, fly = true) {
    // (a world picked from a list in a survey reveal's flight: every world at once, and the camera goes to it)
    if (id?.startsWith('body:') && this.revealing) this.system.stopReveal('drop');
    this.galaxy.selected = id && !id.startsWith('body:') ? id : null;
    const was = this.system.selectedBody;
    this.system.selectedBody = id?.startsWith('body:') ? id.slice(5) : id;
    if (this.view !== 'system' || !fly) return;
    if (id?.startsWith('body:')) this.focusBody(id.slice(5));
    else if (id && was && this.rig.follow) {
      // picked the star (or something else): let go of the planet and see the whole system
      this.frameSystem();
    }
    // nothing picked (a click on empty space): the followed world stays in focus
  }

  /**
   * Where on screen (CSS px from the top) the centre of the view should sit; null for the
   * middle. On a phone the selection panel covers the lower half, so the view slides up.
   */
  setFocusY(y: number | null) {
    this.focusY = y;
  }

  /** Where across the screen what is selected should sit (the middle of what a side column leaves), or null for the middle. */
  setFocusX(x: number | null) {
    this.focusX = x;
  }

  /** Where across the screen the view's centre should sit beside a phone's side panel, or null for the middle. */
  setSheetFocusX(x: number | null) {
    this.sheetFocusX = x;
  }

  /** The magnifier mode on or off (a11y.ts). */
  setLowVision(on: boolean) {
    this.lv = on;
    this.system.lowVision = on;
    this.galaxy.setMarkScale(on ? 1.5 : 1);
    const u = this.post.finish.uniforms;
    u.uVignette.value = on ? 0 : 0.55;
    u.uCA.value = on ? 0 : 0.6;
    u.uGrain.value = this.grain();
  }

  /** The interface's zoom (store.ts applyUiScale), for the magnifier mode's labels. */
  setUiZoom(z: number) {
    this.uiZoom = z;
  }

  /** Film grain: a little more in the Dark Era; none in the magnifier mode. */
  private grain(): number {
    return this.lv ? 0 : this.state?.era === 'dark' ? 0.06 : 0.035;
  }

  /** Mark a discovery on the galaxy map. */
  ping(systemId: string, color = '#9ff5e6') {
    if (this.state) this.galaxy.ping(this.state, systemId, color, this.now);
  }

  /** In the system view: step back to see the whole system (lets go of any followed world). */
  frameSystem() {
    if (this.view !== 'system') return;
    this.rig.flyTo(new THREE.Vector3(0, 0, 0), this.system.frameDistance(), 1.0);
  }

  /** 0 natural light, 1 enhanced (light amplification), 2 thermal (false colour by temperature). */
  get viewMode() {
    return VIEW_MODE.value;
  }

  set viewMode(m: number) {
    VIEW_MODE.value = m;
    // enhanced opens the exposure up as well as lifting the dark
    this.renderer.toneMappingExposure = m === 1 ? 1.4 : 1.05;
    this.galaxy.setViewMode(m);
    this.system.applyViewMode();
    if (this.state) this.galaxy.sync(this.state, this.now);
  }

  get orbitsPaused() {
    return this.system.orbitsPaused;
  }

  set orbitsPaused(v: boolean) {
    this.system.orbitsPaused = v;
  }

  /** In the system view: fly to a planet and keep it in the middle of the screen. */
  focusBody(bodyId: string) {
    const f = this.system.bodyFocus(bodyId);
    if (!f) return;
    this.rig.flyToFollow(() => this.system.bodyFocus(bodyId)?.pos ?? null, Math.max(9, f.radius * 7), 1.1);
    this.setFollowed({ kind: 'body', id: bodyId });
  }

  /**
   * Fly to a fleet and keep it centred as it moves, in either view (like a planet): close up, or
   * with `keepZoom` at the zoom the view has now, so the map stays as far out as it is.
   */
  focusFleet(fleetId: string, keepZoom = false) {
    const view = this.view;
    // only in the view it was picked in: switching views lets go
    const at = () => (this.view !== view ? null : view === 'galaxy' ? this.galaxy.fleetPos(fleetId) : this.system.fleetPos(fleetId));
    if (!at()) return;
    this.rig.flyToFollow(at, keepZoom ? this.rig.goalDistance : view === 'galaxy' ? 36 : 10, 1.1);
    this.setFollowed({ kind: 'fleet', id: fleetId, keepZoom });
  }

  /** Stop following, and leave the camera where it is. */
  unfollow() {
    this.rig.follow = null;
    this.setFollowed(null);
  }

  /** What the camera is following, if anything. */
  followed: Followed | null = null;

  private setFollowed(f: Followed | null) {
    if (f?.kind === this.followed?.kind && f?.id === this.followed?.id && !!f?.keepZoom === !!this.followed?.keepZoom) return;
    this.followed = f;
    this.events.onFollow?.(f);
  }

  private click(x: number, y: number, pointerType?: string) {
    // in a survey reveal's flight a click (a tap) on the view is Next
    if (this.revealing) return this.system.nextShot();
    const p = this.pickAt(x, y, pointerType);
    this.events.onPick(p, this.view, pointerType);
  }

  /** Zoom toward the star under the pointer, or else the point on the galactic plane there. */
  private zoomAnchorAt(x: number, y: number): THREE.Vector3 | null {
    const p = this.pickAt(x, y);
    if (p && p.kind === 'system') return p.pos.clone();
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((x - rect.left) / rect.width) * 2 - 1, -((y - rect.top) / rect.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    const hit = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -this.rig.goalTarget.y), new THREE.Vector3());
    // a grazing ray would fling the focus far away: only trust nearby points
    return hit && hit.distanceTo(this.rig.goalTarget) < this.rig.goalDistance * 3 ? hit : null;
  }

  /** The system the galaxy view is focused on, if the camera is close to one. */
  private systemAtFocus(): string | null {
    const t = this.rig.goalTarget;
    const reach = Math.max(2.5, this.rig.goalDistance * 0.45);
    let best: string | null = null;
    let bestD = reach;
    for (const p of this.galaxy.pickables) {
      if (p.kind !== 'system') continue;
      const d = p.pos.distanceTo(t) * (p.id === this.galaxy.selected ? 0.5 : 1); // the selected star wins ties
      if (d < bestD) {
        bestD = d;
        best = p.id;
      }
    }
    return best;
  }

  private zoomIntent(requested: number) {
    if (this.pendingSwitch || !this.state) return;
    if (this.view === 'galaxy') {
      if (this.rig.goalDistance > ENTER_ZOOM) return;
      const id = this.systemAtFocus();
      if (id) this.events.onEnterSystem(id);
      return;
    }
    // in a system: pushing on past the widest view goes back out to the galaxy
    const max = this.rig.maxDistance;
    if (requested > max && this.rig.goalDistance >= max * 0.999) this.leavePush += Math.log(requested / max);
    else if (requested < this.rig.goalDistance) this.leavePush = 0;
    if (this.leavePush > LEAVE_PUSH) {
      this.leavePush = 0;
      this.events.onLeaveSystem?.();
    }
  }

  /**
   * What is at a point on screen. A finger is broader than a mouse pointer: a touch reaches
   * further, and a star's or world's name on the map counts as the thing itself.
   */
  /** While set, only what passes can be picked (choosing a destination: anything but where the fleet is). */
  pickFilter: ((p: Pickable) => boolean) | null = null;

  pickAt(x: number, y: number, pointerType?: string): Pickable | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    // (a world a survey reveal has not reached yet cannot be picked)
    const all = this.view === 'galaxy' ? this.galaxy.pickables : this.system.revealing ? this.system.pickables.filter((p) => !this.system.hidden(p.id)) : this.system.pickables;
    const list = this.pickFilter ? all.filter(this.pickFilter) : all;
    const touch = !!pointerType && pointerType !== 'mouse';
    const reach = (this.view === 'galaxy' ? (touch ? 28 : 16) : touch ? 36 : 26) * (this.lv ? 1.5 : 1);
    // pixels per world unit at distance 1, for the size of a body on screen
    const pxPerUnit = rect.height / 2 / Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    let best: Pickable | null = null;
    let bestScore = Infinity;
    let bestDepth = Infinity;
    const v = new THREE.Vector3();
    for (const p of list) {
      v.copy(p.pos).project(this.camera);
      if (v.z > 1) continue;
      const sx = rect.left + ((v.x + 1) / 2) * rect.width;
      const sy = rect.top + ((1 - v.y) / 2) * rect.height;
      const d = Math.hypot(sx - x, sy - y) - (p.kind === 'fleet' ? 4 : 0);
      // a world seen up close is a big disc: anywhere on it counts, not just near its centre
      const depth = this.camera.position.distanceTo(p.pos);
      const disc = p.radius ? (p.radius * pxPerUnit) / Math.max(1e-3, depth) : 0;
      const within = Math.max(reach, disc + 4);
      if (d > within) continue;
      // inside a disc, the nearer body wins (it is in front); otherwise the closest to the pointer.
      // A swarm's cloud is only a haze: anywhere on it picks the swarm, but a star or ship right
      // under the pointer (within half the reach) still wins over it.
      const inside = disc > 0 && d <= disc + 4;
      const score = inside ? (p.kind === 'swarm' ? SWARM_HAZE : -1) : d / within;
      if (score < bestScore || (inside && score === bestScore && depth < bestDepth)) {
        bestScore = score;
        bestDepth = depth;
        best = p;
      }
    }
    // a touch on a name picks what it names, unless the finger is right on something (within half the reach)
    if (touch && !(best && bestScore <= 0.5)) {
      const named = this.labelAt(x, y);
      const hit = named ? list.find((p) => p.id === named) : undefined;
      if (hit) return hit;
    }
    return best;
  }

  /** The pickable id of the map name under a point on screen (as the names were last placed). */
  private labelAt(x: number, y: number): string | null {
    for (const l of this.labels) {
      if (!l.used || !l.pick) continue;
      const r = l.el.getBoundingClientRect();
      if (x >= r.left - 6 && x <= r.right + 6 && y >= r.top - 6 && y <= r.bottom + 6) return l.pick;
    }
    return null;
  }

  /** Where an object is on screen (for tooltips and anchored UI). */
  screenOf(pos: THREE.Vector3): { x: number; y: number; visible: boolean } {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const v = pos.clone().project(this.camera);
    return { x: rect.left + ((v.x + 1) / 2) * rect.width, y: rect.top + ((1 - v.y) / 2) * rect.height, visible: v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 };
  }

  private label(i: number): Label {
    while (this.labels.length <= i) {
      const el = document.createElement('div');
      el.className = 'map-label';
      this.labelLayer.appendChild(el);
      this.labels.push({ el, used: false });
    }
    return this.labels[i];
  }

  /**
   * Whether the galaxy map's labels would come out as they stand: in that view nothing a label
   * shows moves unless the camera does, or the state, the page or the interface's size changes
   * (`labelsDirty`). Then they are left alone, with no work and no change to the page each frame
   * (12 Oct, for phones); inside a system the worlds move, and they are laid out every frame.
   */
  private labelsStand(): boolean {
    if (this.view !== 'galaxy') return false;
    const c = this.labelCam;
    const m = this.camera.matrixWorld.elements;
    const pm = this.camera.projectionMatrix.elements;
    const el = this.renderer.domElement;
    let same = !this.labelsDirty;
    for (let i = 0; i < 16; i++) {
      if (c[i] !== m[i]) (same = false), (c[i] = m[i]);
      if (c[16 + i] !== pm[i]) (same = false), (c[16 + i] = pm[i]);
    }
    const page = [el.clientWidth, el.clientHeight, this.lv ? 1 : 0, this.uiZoom];
    for (let i = 0; i < page.length; i++) if (c[32 + i] !== page[i]) (same = false), (c[32 + i] = page[i]);
    this.labelsDirty = false;
    return same;
  }

  private updateLabels() {
    const state = this.state;
    if (!state || this.fade > 0.3 || !this.showLabels) {
      for (const l of this.labels) l.el.style.display = 'none';
      this.labelsDirty = true;
      return;
    }
    if (this.labelsStand()) return;
    for (const l of this.labels) l.used = false;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const items: { text: string; pos: THREE.Vector3; cls: string; w: number; color?: string; pick?: string }[] = [];
    if (this.view === 'galaxy') {
      const d = this.rig.distance;
      if (d > 700) {
        for (const p of state.provinces) {
          if (p.kind === 'halo' || p.kind === 'void') continue;
          items.push({ text: p.name, pos: new THREE.Vector3(p.pos.x, p.pos.y + 40, p.pos.z), cls: 'province', w: 10 });
        }
        for (const r of state.regions) if (r.kind === 'outlier' || r.kind === 'globular') items.push({ text: r.name, pos: new THREE.Vector3(r.pos.x, r.pos.y + 20, r.pos.z), cls: 'province', w: 9 });
      } else {
        const colonized = new Set(colonies(state).map((c) => c.systemId));
        const cand = this.galaxy.pickables
          .filter((p) => p.kind === 'system')
          .map((p) => ({ p, dd: p.pos.distanceTo(this.rig.target) }))
          .filter((x) => x.dd < d * 1.1)
          .sort((a, b) => a.dd - b.dd)
          .slice(0, this.lv ? 24 : 36);
        // in the Degenerate Age every collision star on the map keeps its name showing while it
        // burns (one that lit and went out within the last turn has no light left to mark), and
        // the Last Star does too, in whichever calendar it lights
        const burning = (id: string) => {
          const pr = state.systems[id]?.primary;
          if (!pr || (pr.diesAt ?? 0) <= state.years) return false;
          return pr.kind === 'dark_star' || (calendarEra(state) === 'degenerate' && pr.kind === 'collision_star');
        };
        if (calendarEra(state) === 'degenerate' || calendarEra(state) === 'blackhole') {
          for (const p of this.galaxy.pickables) {
            if (p.kind !== 'system' || !burning(p.id) || cand.some((c) => c.p.id === p.id)) continue;
            cand.push({ p, dd: 0 });
          }
        }
        // other civilizations we have heard from keep their name on the map, in their colour
        const others = new Map(Object.values(state.survivors).filter((v) => v.contact && v.alive).map((v) => [v.homeSystemId, v]));
        for (const p of this.galaxy.pickables) {
          if (p.kind === 'system' && others.has(p.id) && !cand.some((c) => c.p.id === p.id)) cand.push({ p, dd: 0 });
        }
        // a star where we fought last turn, or where a siege of ours or of theirs on ours holds, is
        // marked ✕ (the combat system)
        const me = state.civ.id;
        const war = new Set<string>();
        for (const b of state.battles) if (b.turn === state.turn - 1 && b.sides?.some((x) => x.owner === me)) war.add(b.systemId);
        for (const c of allColonies(state)) if (c.siege && (c.owner === me || c.siege.by === me)) war.add(c.systemId);
        for (const p of this.galaxy.pickables) {
          if (p.kind === 'system' && war.has(p.id) && !cand.some((c) => c.p.id === p.id)) cand.push({ p, dd: 0 });
        }
        for (const { p } of cand) {
          const s = state.systems[p.id];
          const mine = colonized.has(p.id);
          const sv = others.get(p.id);
          if (war.has(p.id)) {
            items.push({ text: `✕ ${sv ? sv.name : s.name}`, pos: p.pos, cls: 'battle', w: 6, pick: p.id });
            continue;
          }
          if (sv) {
            items.push({ text: `◈ ${sv.name}`, pos: p.pos, cls: 'others', w: 4, color: sv.color, pick: p.id });
            continue;
          }
          if (burning(p.id)) {
            items.push({ text: `✦ ${s.name}`, pos: p.pos, cls: 'beacon', w: 5, pick: p.id });
            continue;
          }
          items.push({ text: s.name, pos: p.pos, cls: mine ? 'mine' : this.galaxy.living.has(p.id) ? 'living' : state.civ.known[p.id] === 2 ? 'surveyed' : 'seen', w: mine ? 3 : this.galaxy.living.has(p.id) ? 2 : 1, pick: p.id });
        }
      }
    } else if (this.system.systemId) {
      // (in a survey reveal's flight the worlds' names wait: its caption names each)
      for (const p of this.system.labelsHeld ? [] : this.system.pickables) {
        if (!p.id.startsWith('body:') || this.system.hidden(p.id)) continue;
        const b = state.bodies[p.id.slice(5)];
        if (!b) continue;
        const name = b.kind === 'deep' ? 'The Deep' : b.name;
        const lift = new THREE.Vector3(0, b.size + 1.2, 0);
        // a world another civilization lives on carries their name, in their colour
        const sv = residentsSeen(state, b);
        if (sv && sv.contact) {
          items.push({ text: `${name} · ◈ ${sv.name}`, pos: p.pos.clone().add(lift), cls: 'others', w: 3, color: sv.color, pick: p.id });
          continue;
        }
        items.push({ text: name, pos: p.pos.clone().add(lift), cls: b.colonyId && ownColony(state, b.colonyId) ? 'mine' : 'body', w: 2, pick: p.id });
      }
    }
    let i = 0;
    const placed: { x: number; y: number }[] = [];
    // the magnifier mode's labels are larger (15 px at the interface's size, styles.css), and keep further apart
    const ls = this.lv ? (15 / 11) * this.uiZoom : 1;
    items.sort((a, b) => b.w - a.w);
    for (const it of items) {
      const v = it.pos.clone().project(this.camera);
      if (v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05) continue;
      const x = ((v.x + 1) / 2) * rect.width;
      const y = ((1 - v.y) / 2) * rect.height;
      if (placed.some((q) => Math.abs(q.x - x) < 70 * ls && Math.abs(q.y - y) < 14 * ls)) continue;
      placed.push({ x, y });
      const l = this.label(i++);
      l.used = true;
      l.pick = it.pick;
      if (l.el.textContent !== it.text) l.el.textContent = it.text;
      l.el.className = `map-label ${it.cls}`;
      l.el.style.color = it.color ?? '';
      l.el.style.display = 'block';
      l.el.style.transform = `translate(${Math.round(x + 9 * ls)}px, ${Math.round(y - 8 * ls)}px)`;
    }
    for (const l of this.labels) if (!l.used) l.el.style.display = 'none';
  }
}
