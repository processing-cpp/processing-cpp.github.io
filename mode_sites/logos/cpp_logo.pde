/**
 * The logo of C++ Mode: half a ring and two pluses.
 *
 * The three parts fall in, bounce, and land.
 * Click to drop them again. Press s to save a picture.
 */

int startTime = -1;  // -1: start with the next frame

void setup() {
  size(600, 700);
  background(255);
}

void draw() {
  if (startTime < 0) startTime = millis();

  background(255);
  translate(width / 2, height / 2);
  scale(width / 555.0f);
  noStroke();

  color yellow = color(232, 180, 0);
  color brown  = color(190, 145, 85);

  // where each part lands, and its turn to fall
  drawPlus(117, 2, brown, 0);
  drawHalfRing(-39, 0, yellow, 1);
  drawPlus(19, 4, yellow, 2);

  // everything has landed, so stop drawing
  if (millis() - startTime > 1700) noLoop();
}

void drawPlus(float x, float y, color c, int turn) {
  pushMatrix();
  fall(x, y, turn);
  rotate(-0.5f);
  fill(c);
  rectMode(CENTER);
  rect(0, 0, 55, 170, 10);
  rect(0, 0, 170, 55, 10);
  popMatrix();
}

void drawHalfRing(float x, float y, color c, int turn) {
  pushMatrix();
  fall(x, y, turn);
  fill(c);
  beginShape();
  arcPoints(180, HALF_PI, PI + HALF_PI);
  arcPoints(110, PI + HALF_PI, HALF_PI);
  endShape(CLOSE);
  popMatrix();
}

// Adds the points of an arc to the current shape
void arcPoints(float r, float from, float to) {
  for (int i = 0; i <= 90; i++) {
    float a = lerp(from, to, i / 90.0f);
    vertex(cos(a) * r, sin(a) * r);
  }
}

// Moves to where a part is right now: above the window at first,
// spinning, and at (x, y) once it has landed. It goes by the clock, not by
// counting frames, so it falls at the same speed on every screen.
void fall(float x, float y, int turn) {
  int time = millis() - startTime - turn * 150;  // below 0 while it waits
  float t = time / 1333.0f;
  t = constrain(t, 0, 1);
  float side = x < 0 ? -1 : 1;
  translate(x, y - 640 * (1 - bounce(t)));
  rotate(side * PI * pow(1 - t, 3));
}

// A ball dropped on the floor: each bounce is a smaller parabola
float bounce(float t) {
  float n = 7.5625f;
  float d = 2.75f;
  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) {
    t -= 1.5f / d;
    return n * t * t + 0.75f;
  }
  if (t < 2.5f / d) {
    t -= 2.25f / d;
    return n * t * t + 0.9375f;
  }
  t -= 2.625f / d;
  return n * t * t + 0.984375f;
}

void mousePressed() {
  startTime = -1;
  loop();
}

void keyPressed() {
  if (key == 's') saveFrame("cpp-logo.png");
}
