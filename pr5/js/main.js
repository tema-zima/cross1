import { ARScene } from './ARScene.js';
import { ModelManager } from './ModelManager.js';
import { LightingManager } from './LightingManager.js';
import { UIManager } from './UIManager.js';

const overlay = document.getElementById('overlay');

const arScene = new ARScene(overlay);
new LightingManager(arScene.scene);
const models = new ModelManager(arScene.scene);
const ui = new UIManager(arScene, models);

// Тап по поверхности → ставим выбранную в UI модель
arScene.onPlace = (pos, quat) => models.place(ui.selected, pos, quat);
// Каждый кадр → вращение, если включено
arScene.onTick = () => models.tick();
