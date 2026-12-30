let increment = 0.02;
let lastDetail;

function setup() {
  createCanvas(640, 360);
  pixelDensity(1);
}

function draw() {
  // the picture only depends on the mouse, so it is worked out again when that moves
  let detail = map(mouseX, 0, width, 0.1, 0.6);
  if (detail === lastDetail) return;
  lastDetail = detail;

  loadPixels();

  let xoff = 0.0;
  noiseDetail(8, detail);

  for (let x = 0; x < width; x++) {
    xoff += increment;
    let yoff = 0.0;

    for (let y = 0; y < height; y++) {
      yoff += increment;

      let bright = noise(xoff, yoff) * 255;

      let index = (x + y * width) * 4;

      pixels[index] = bright;
      pixels[index + 1] = bright;
      pixels[index + 2] = bright;
      pixels[index + 3] = 255;
    }
  }

  updatePixels();
}
