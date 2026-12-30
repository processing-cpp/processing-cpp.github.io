function setup() {
  createCanvas(640, 360, WEBGL);
  noStroke();
  fill(204);
}

function draw() {
  background(0);

  directionalLight(51, 102, 126, 0, -1, 0);

  spotLight(204, 153, 0, 40, -20, 600, 0, 0, -1, PI / 2, 600);

  spotLight(
    102,
    153,
    204,
    40,
    mouseY - height / 2,
    600,
    0,
    0,
    -1,
    PI / 2,
    600
  );

  sphere(120, 60, 60);
}