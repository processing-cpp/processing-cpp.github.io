// what doesn't change with the mouse, worked out once for each pixel
let wave = [];
let turn = [];

function setup() {
  createCanvas(640, 360);
  pixelDensity(1);
  let w = 16.0;
  let h = 16.0;
  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) {
      let x = -w / 2.0 + i * w / width;
      let y = -h / 2.0 + j * h / height;
      wave.push(cos(sqrt(x * x + y * y)));
      turn.push(5.0 * atan2(y, x));
    }
  }
}

function draw() {
  loadPixels();

  let n = (mouseX * 10.0) / width;

  for (let i = 0; i < wave.length; i++) {
    let val = Math.sin(n * wave[i] + turn[i]);
    let gray = (val + 1.0) * 255.0 / 2.0;
    pixels[4 * i]     = gray;
    pixels[4 * i + 1] = gray;
    pixels[4 * i + 2] = gray;
    pixels[4 * i + 3] = 255;
  }

  updatePixels();
}
