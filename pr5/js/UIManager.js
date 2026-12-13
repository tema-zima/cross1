// Класс UI: кнопки, цвет, вращение, выбор модели
export class UIManager {
  constructor(arScene, models) {
    this.models = models;
    this.selectedKey = 'cube';

    const uiEl = document.getElementById('ui');
    // Тапы по панели UI не должны ставить объект в сцену
    uiEl.addEventListener('beforexrselect', (e) => e.preventDefault());

    document.getElementById('start').addEventListener('click', () => {
      arScene.startAR().then(() => {
        document.getElementById('start').style.display = 'none';
      });
    });

    document.getElementById('color').addEventListener('input', (e) => {
      models.setColor(e.target.value);
    });

    const rotateBtn = document.getElementById('rotate');
    rotateBtn.addEventListener('click', () => {
      models.autoRotate = !models.autoRotate;
      rotateBtn.textContent = 'Вращение: ' + (models.autoRotate ? 'вкл' : 'выкл');
    });

    document.getElementById('model').addEventListener('change', (e) => {
      this.selectedKey = e.target.value;
      models.swap(this.selectedKey);
    });
  }

  get selected() { return this.selectedKey; }
}
