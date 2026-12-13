import * as THREE from 'three';

// Класс сцены: рендерер, XR-сессия, hit-test, ретикула, обработка тапа
export class ARScene {
  constructor(overlayRoot) {
    this.overlayRoot = overlayRoot;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.xr.enabled = true;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    document.body.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.01, 30);

    // Резервный свет (основной — HDRI, подключается в LightingManager)
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xbbbbff, 0.5));
    const dir = new THREE.DirectionalLight(0xffffff, 0.8);
    dir.position.set(0.5, 1, 0.5);
    this.scene.add(dir);

    // Визуальный маркер hit-test
    this.reticle = new THREE.Mesh(
      new THREE.RingGeometry(0.07, 0.09, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x00ff88 })
    );
    this.reticle.matrixAutoUpdate = false;
    this.reticle.visible = false;
    this.scene.add(this.reticle);

    this.placed = false;
    this.onPlace = null;  // колбэк: "тап по поверхности"
    this.onTick = null;   // колбэк: "каждый кадр"

    const controller = this.renderer.xr.getController(0);
    controller.addEventListener('select', () => {
      if (this.reticle.visible && this.onPlace) {
        const pos = new THREE.Vector3().setFromMatrixPosition(this.reticle.matrix);
        const quat = new THREE.Quaternion().setFromRotationMatrix(this.reticle.matrix);
        this.onPlace(pos, quat);
        this.placed = true;
      }
    });
    this.scene.add(controller);

    this.renderer.setAnimationLoop((t, frame) => this.render(t, frame));
  }

  async startAR() {
    const session = await navigator.xr.requestSession('immersive-ar', {
      requiredFeatures: ['hit-test'],
      optionalFeatures: ['local-floor', 'dom-overlay'],
      domOverlay: { root: this.overlayRoot }   // HTML-UI виден в AR
    });
    this.renderer.xr.setReferenceSpaceType('local-floor');
    this.renderer.xr.setSession(session);
    return session;
  }

  render(timestamp, frame) {
    if (frame) {
      const refSpace = this.renderer.xr.getReferenceSpace();
      const session = this.renderer.xr.getSession();
      if (!this.hitTestRequested) {
        this.hitTestRequested = true;
        session.requestReferenceSpace('viewer').then((vs) =>
          session.requestHitTestSource({ space: vs }).then((s) => this.hitTestSource = s));
      }
      if (this.hitTestSource) {
        const hits = frame.getHitTestResults(this.hitTestSource);
        if (hits.length) {
          const pose = hits[0].getPose(refSpace);
          this.reticle.visible = true;
          this.reticle.matrix.fromArray(pose.transform.matrix);
        } else {
          this.reticle.visible = false;
        }
      }
    }
    if (this.onTick) this.onTick();
    this.renderer.render(this.scene, this.camera);
  }
}
