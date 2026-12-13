import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Класс моделей: создание/загрузка/замена, цвет, вращение
export class ModelManager {
  constructor(scene) {
    this.scene = scene;
    this.loader = new GLTFLoader();
    this.current = null;
    this.autoRotate = false;
    this.lastPos = null;
    this.lastQuat = null;

    // Каталог: куб создаём сами, остальное — готовые PBR-модели Khronos
    this.catalog = {
      cube:   { url: null, scale: 1 },
      helmet: { url: 'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/DamagedHelmet/glTF-Binary/DamagedHelmet.glb', scale: 0.1 },
      bottle: { url: 'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/WaterBottle/glTF-Binary/WaterBottle.glb', scale: 1 }
    };
  }

  async create(key) {
    if (key === 'cube') {
      return new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.15, 0.15),
        new THREE.MeshStandardMaterial({ color: 0x00c853, roughness: 0.35, metalness: 0.7 })
      );
    }
    const gltf = await this.loader.loadAsync(this.catalog[key].url);
    gltf.scene.scale.setScalar(this.catalog[key].scale);
    return gltf.scene;
  }

  async place(key, position, quaternion) {
    if (this.current) this.scene.remove(this.current);
    const obj = await this.create(key);
    obj.position.copy(position);
    obj.quaternion.copy(quaternion);
    this.scene.add(obj);
    this.current = obj;
    this.lastPos = position.clone();
    this.lastQuat = quaternion.clone();
  }

  // Замена модели на уже размещённой точке
  async swap(key) {
    if (this.lastPos) await this.place(key, this.lastPos, this.lastQuat);
  }

  setColor(hex) {
    if (!this.current) return;
    this.current.traverse((child) => {
      if (child.isMesh) child.material.color.set(hex);
    });
  }

  tick() {
    if (this.autoRotate && this.current) this.current.rotation.y += 0.01;
  }
}
