import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

// Класс освещения: HDRI-карта как environment для PBR-отражений
export class LightingManager {
  constructor(scene) {
    const url = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/textures/equirectangular/royal_esplanade_1k.hdr';
    new RGBELoader().load(url, (texture) => {
      texture.mapping = THREE.EquirectangularReflectionMapping;
      scene.environment = texture;
      // scene.background НЕ трогаем: в AR фоном остаётся камера
    });
  }
}
