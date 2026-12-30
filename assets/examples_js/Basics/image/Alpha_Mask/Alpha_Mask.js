let img;
let imgMask;

function preload() {
  img = loadImage("moonwalk.jpg");
  imgMask = loadImage("mask.jpg");
}

function setup() {
  createCanvas(640, 360);
  // p5 masks with the alpha of the mask, Processing with its gray
  imgMask.loadPixels();
  for (let i = 0; i < imgMask.pixels.length; i += 4) {
    imgMask.pixels[i + 3] = imgMask.pixels[i + 2];
  }
  imgMask.updatePixels();
  img.mask(imgMask);
  imageMode(CENTER);
}

function draw() {
  background(0, 102, 153);

  image(img, width / 2, height / 2);
  image(img, mouseX, mouseY);
}