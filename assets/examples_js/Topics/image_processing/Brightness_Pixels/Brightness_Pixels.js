/**
 * Brightness Pixels
 * by Daniel Shiffman.
 *
 * This program adjusts the brightness of a part of the image by
 * calculating the distance of each pixel to the mouse.
 */

let img;

function preload() {
  img = loadImage("moon-wide.jpg");
}

function setup() {
  createCanvas(640, 360);
  pixelDensity(1);
  frameRate(30);
  img.loadPixels();
  // Only need to load the pixels[] array once, because we're only
  // manipulating pixels[] inside draw(), not drawing shapes.
  loadPixels();
}

function draw() {
  let mx = mouseX, my = mouseY, px = pixels, w = width;
  for (let x = 0; x < img.width; x++) {
    for (let y = 0; y < img.height; y++) {
      // Calculate the 1D location from a 2D grid
      let loc = 4 * (x + y * img.width);
      // Get the R,G,B values from image
      let r, g, b;
      r = img.pixels[loc];
      //g = green(img->pixels[loc]);
      //b = blue(img->pixels[loc]);
      // Calculate an amount to change brightness based on proximity to the mouse
      let maxdist = 50; //dist(0,0,width,height);
      let d = Math.sqrt((x - mx) * (x - mx) + (y - my) * (y - my));
      let adjustbrightness = 255 * (maxdist - d) / maxdist;
      r += adjustbrightness;
      //g += adjustbrightness;
      //b += adjustbrightness;
      // Constrain RGB to make sure they are within 0-255 color range
      r = Math.max(0, Math.min(255, r));
      //g = constrain(g, 0, 255);
      //b = constrain(b, 0, 255);
      // Make a new color and set pixel in the window
      //color c = color(r, g, b);
      let i = 4 * (y * w + x);
      px[i] = r;
      px[i + 1] = r;
      px[i + 2] = r;
      px[i + 3] = 255;
    }
  }
  updatePixels();
}
