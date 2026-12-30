let increment = 0.01;
let zoff = 0.0;
let zincrement = 0.02;

function setup() {
  pixelDensity(1);
  createCanvas(640, 360);
  frameRate(30);
}

function draw() {
  loadPixels();
  let px = pixels, w = width, h = height;

  let xoff = 0.0;

  for (let x = 0; x < w; x++) {
    xoff += increment;
    let yoff = 0.0;

    for (let y = 0; y < h; y++) {
      yoff += increment;

      let bright = noise(xoff, yoff, zoff) * 255;

      let idx = (x + y * w) * 4;
      px[idx] = bright;
      px[idx + 1] = bright;
      px[idx + 2] = bright;
      px[idx + 3] = 255;
    }
  }

  updatePixels();

  zoff += zincrement;
}
