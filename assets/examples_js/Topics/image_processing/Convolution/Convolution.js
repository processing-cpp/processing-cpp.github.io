/**
 * Convolution
 * by Daniel Shiffman.
 *
 * Applies a convolution matrix to a portion of an image. Move mouse to
 * apply filter to different parts of the image. Click mouse to cycle
 * through different effects (kernels).
 */

let img;
let effect = 0;
let w = 120;

// It's possible to convolve the image with many different
// matrices to produce different effects.  Here are some
// example kernels to try.
let identity = [ [ 0, 0, 0 ],
                  [ 0, 1, 0 ],
                  [ 0, 0, 0 ] ];

let darken   = [ [ 0,   0, 0 ],
                  [ 0, 0.5, 0 ],
                  [ 0,   0, 0 ] ];

let lighten  = [ [ 0, 0, 0 ],
                  [ 0, 2, 0 ],
                  [ 0, 0, 0 ] ];

let sharpen  = [ [  0, -1,  0 ],
                  [ -1,  5, -1 ],
                  [  0, -1,  0 ] ];

let sharpen2 = [ [ -1, -1, -1 ],
                  [ -1,  9, -1 ],
                  [ -1, -1, -1 ] ];

let box_blur = [ [ 1.0/9.0, 1.0/9.0, 1.0/9.0 ],
                  [ 1.0/9.0, 1.0/9.0, 1.0/9.0 ],
                  [ 1.0/9.0, 1.0/9.0, 1.0/9.0 ] ];

let edge_det = [ [ 0,  1, 0 ],
                  [ 1, -4, 1 ],
                  [ 0,  1, 0 ] ];

let emboss   = [ [ -2, -1, 0 ],
                  [ -1,  1, 1 ],
                  [  0,  1, 2 ] ];

let kernels = [
  identity,
  darken,
  lighten,
  sharpen,
  sharpen2,
  box_blur,
  edge_det,
  emboss
];

let effect_names = [
  "Identity (no change)",
  "Darken",
  "Lighten",
  "Sharpen",
  "Sharpen More",
  "Box Blur",
  "Edge Detect",
  "Emboss"
];

function preload() {
  img = loadImage("moon-wide.jpg");
}

function setup() {
  createCanvas(640, 360);
  pixelDensity(1);

  img.loadPixels();
  noLoop();
}

// Clicking the mouse advances to the next effect
function mousePressed() {
  effect++;
  if (effect >= 8) effect = 0;

  redraw();
}

// Moving the mouse triggers a screen redraw
function mouseMoved() {
  redraw();
}

function mouseDragged() {
  redraw();
}

function draw() {
  // We're only going to process a portion of the image
  // so let's set the whole image as the background first
  image(img, 0, 0);

  // Calculate the small rectangle we will process
  let xstart = constrain(int(mouseX - w/2), 0, img.width);
  let ystart = constrain(int(mouseY - w/2), 0, img.height);
  let xend = constrain(int(mouseX + w/2), 0, img.width);
  let yend = constrain(int(mouseY + w/2), 0, img.height);
  let matrixsize = 3;
  loadPixels();
  for (let x = xstart; x < xend; x++) {
    for (let y = ystart; y < yend; y++ ) {
      let c = convolution(x, y, kernels[effect], matrixsize, img);
      let loc = 4 * (x + y*img.width);
      pixels[loc] = c[0];
      pixels[loc + 1] = c[1];
      pixels[loc + 2] = c[2];
      pixels[loc + 3] = 255;
    }
  }
  updatePixels();

  textSize(24);
  text(effect_names[effect], 4, 24);
}

function convolution(x, y, matrix, matrixsize, img) {
  let rtotal = 0.0;
  let gtotal = 0.0;
  let btotal = 0.0;
  let offset = floor(matrixsize / 2);
  for (let i = 0; i < matrixsize; i++){
    for (let j= 0; j < matrixsize; j++){
      let xloc = x+i-offset;
      let yloc = y+j-offset;
      let loc = xloc + img.width*yloc;
      loc = 4 * constrain(loc, 0, img.width * img.height - 1);
      rtotal += (img.pixels[loc] * matrix[i][j]);
      gtotal += (img.pixels[loc + 1] * matrix[i][j]);
      btotal += (img.pixels[loc + 2] * matrix[i][j]);
    }
  }
  rtotal = constrain(rtotal, 0, 255);
  gtotal = constrain(gtotal, 0, 255);
  btotal = constrain(btotal, 0, 255);
  return [rtotal, gtotal, btotal];
}
