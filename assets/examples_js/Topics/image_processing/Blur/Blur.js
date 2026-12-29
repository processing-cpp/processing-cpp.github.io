/**
 * Blur.
 *
 * This program analyzes every pixel in an image and blends it with the
 * neighboring pixels to blur the image.
 *
 * This is an example of an "image convolution" using a kernel (small matrix)
 * to analyze and transform a pixel based on the values of its neighbors.
 *
 * Image blur is also called a "low-pass filter". Pixels of low frequency
 * change (similar brightness as neighbors) are left mostly unchanged, while
 * those with high frequency change (sharply different values) are smoothed
 * out.
 *
 * The kernel here is a Box Blur, in which all components are equally valued.
 * Another common blur is "Gaussian Blur", in which pixels nearer the center
 * of the kernel have more weight than those further away.
 */

let v = 1.0 / 9.0;
let kernel = [[ v, v, v ],
               [ v, v, v ],
               [ v, v, v ]];

let img;

function preload() {
  img = loadImage("moon.jpg"); // Load the original image
}

function setup() {
  createCanvas(640, 360);
  pixelDensity(1);
  noLoop();
}

function draw() {
  image(img, 0, 0); // Displays the image from point (0,0)
  img.loadPixels();

  // Create an opaque image of the same size as the original
  let blurImg = createImage(img.width, img.height);
  blurImg.loadPixels();

  // Loop through every pixel in the image
  for (let y = 1; y < img.height - 1; y++) {     // Skip top and bottom edges
    for (let x = 1; x < img.width - 1; x++) {    // Skip left and right edges
      let sumRed = 0;   // Kernel sums for this pixel
      let sumGreen = 0;
      let sumBlue = 0;
      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          // Calculate the adjacent pixel for this kernel point
          let pos = 4 * ((y + ky) * img.width + (x + kx));

          // Process each channel separately, Red first.
          let valRed = img.pixels[pos];
          // Multiply adjacent pixels based on the kernel values
          sumRed += kernel[ky + 1][kx + 1] * valRed;

          // Green
          let valGreen = img.pixels[pos + 1];
          sumGreen += kernel[ky + 1][kx + 1] * valGreen;

          // Blue
          let valBlue = img.pixels[pos + 2];
          sumBlue += kernel[ky + 1][kx + 1] * valBlue;
        }
      }
      // For this pixel in the new image, set the output value
      // based on the sum from the kernel
      let i = 4 * (y * blurImg.width + x);
      blurImg.pixels[i] = sumRed;
      blurImg.pixels[i + 1] = sumGreen;
      blurImg.pixels[i + 2] = sumBlue;
      blurImg.pixels[i + 3] = 255;
    }
  }
  // State that there are changes to blurImg.pixels[]
  blurImg.updatePixels();

  image(blurImg, width / 2, 0); // Draw the new image
}
