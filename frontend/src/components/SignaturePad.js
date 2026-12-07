export class SignaturePad {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.drawing = false;
    this.hasStrokes = false;
    this.bindEvents();
  }

  bindEvents() {
    this.ctx.lineWidth = 2.5;
    this.ctx.lineCap = 'round';
    this.ctx.strokeStyle = '#1c3559';

    const getPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      return [
        ((e.clientX - rect.left) * this.canvas.width) / rect.width,
        ((e.clientY - rect.top) * this.canvas.height) / rect.height
      ];
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      this.drawing = true;
      const [x, y] = getPos(e);
      this.ctx.beginPath();
      this.ctx.moveTo(x, y);
      this.canvas.setPointerCapture(e.pointerId);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.drawing) return;
      const [x, y] = getPos(e);
      this.ctx.lineTo(x, y);
      this.ctx.stroke();
      this.hasStrokes = true;
    });

    this.canvas.addEventListener('pointerup', () => {
      this.drawing = false;
    });
  }

  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.hasStrokes = false;
  }

  toDataURL() {
    if (!this.hasStrokes) return null;
    const temp = document.createElement('canvas');
    temp.width = this.canvas.width;
    temp.height = this.canvas.height;
    const g = temp.getContext('2d');
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, temp.width, temp.height);
    g.drawImage(this.canvas, 0, 0);
    return temp.toDataURL('image/png');
  }
}
