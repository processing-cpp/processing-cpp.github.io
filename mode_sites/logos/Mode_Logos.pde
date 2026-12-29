/**
 * Mode Logos
 *
 * The four Processing modes, each built from three simple parts.
 * The parts fall in, bounce, and land as a 2x2 grid of logos:
 *
 *   C++     a half ring and two pluses
 *   Rust    half a gear and two claws, which make a crab
 *   Lua     a big open ring, a planet, and its little moon ("lua" means moon)
 *   Scheme  a lambda in parentheses
 *
 * Click to drop them again.
 * Press 1, 2, 3 or 4 to see one logo by itself, and 0 to see all four.
 * Press s to save a picture.
 */

enum PartType { HALF_O, PLUS, HALF_GEAR, CLAW, ORBIT, DISC, PAREN, LAMBDA };

// x, y, rot: where the part lands, measured from the middle of its logo
// r: radius, t: thickness, s: length
struct Part {
  PartType type;
  float x, y, rot, r, t, s;
  color col;
};

const int LOGOS = 4;
const int PARTS = 3;
Part logos[LOGOS][PARTS];   // drawn in order, so the last part is on top
int startFrame = 0;
int only = 0;               // 0 shows all four, 1 to 4 shows one logo

void setup() {
  size(800, 800);

  // main color of each mode's website, and a duller one for the part behind
  color cpp    = color(232, 180, 0),  cppBack    = color(190, 145, 85);
  color rust   = color(206, 66, 43),  rustBack   = color(150, 72, 54);
  color lua    = color(44, 107, 214), luaBack    = color(84, 108, 158);
  color scheme = color(138, 79, 209), schemeBack = color(112, 88, 150);

  logos[0][0] = {PLUS,      117,   2, -0.5f,   0,  55, 170, cppBack};
  logos[0][1] = {HALF_O,    -39,   0,  0,    180,  70,   0, cpp};
  logos[0][2] = {PLUS,       19,   4, -0.5f,   0,  55, 170, cpp};

  logos[1][0] = {CLAW,     -142, -92, -1.35f,  58,  37,   0, rustBack};
  logos[1][1] = {CLAW,      142, -92, -1.79f,  58,  37,   0, rustBack};
  logos[1][2] = {HALF_GEAR,   0, 112,  HALF_PI, 150, 106, 34, rust};

  logos[2][0] = {ORBIT,     -14,  14, -0.785f, 172, 62,   0, lua};
  logos[2][1] = {DISC,       10, -10,  0,      76,   0,   0, luaBack};
  logos[2][2] = {DISC,      122,-122,  0,      36,   0,   0, lua};

  logos[3][0] = {PAREN,      20,   0,  PI,   180,  60,   0, schemeBack};
  logos[3][1] = {PAREN,     -20,   0,  0,    180,  60,   0, scheme};
  logos[3][2] = {LAMBDA,      0,   0,  0,      0,  52, 220, scheme};
}

void draw() {
  background(255);
  translate(0, (height - width) / 2);   // stay in the middle of a tall window
  scale(width / 800.0f);
  if (only > 0) {
    // zoom in on that logo's corner of the grid
    scale(2);
    translate(-((only - 1) % 2) * 400, -((only - 1) / 2) * 400);
  }

  for (int i = 0; i < LOGOS; i++) {
    if (only > 0 && i != only - 1) continue;
    float cx = 200 + (i % 2) * 400;
    float cy = 200 + (i / 2) * 400;
    for (int j = 0; j < PARTS; j++) {
      // the bottom row falls first, and each part a little after the last one
      float wait = (1 - i / 2) * 36 + (i % 2) * 12 + j * 9;
      drawPart(logos[i][j], cx, cy, (frameCount - startFrame - wait) / 80.0f);
    }
  }
}

// t goes from 0 (above the window) to 1 (landed)
void drawPart(Part& p, float cx, float cy, float t) {
  t = constrain(t, 0, 1);
  float up   = (1 - bounce(t)) * (cy + 260);
  float spin = pow(1 - t, 3) * (p.x < 0 ? -PI : PI);

  pushMatrix();
  translate(cx, cy - up);
  scale(0.72f);
  translate(p.x, p.y);
  rotate(p.rot + spin);
  noStroke();
  fill(p.col);
  if (p.type == HALF_O)    drawHalfO(p);
  if (p.type == PLUS)      drawPlus(p);
  if (p.type == HALF_GEAR) drawHalfGear(p);
  if (p.type == CLAW)      drawClaw(p);
  if (p.type == ORBIT)     band(0, 0, p.r, p.t, 0.8f, TWO_PI - 0.8f);
  if (p.type == DISC)      circle(0, 0, p.r * 2);
  if (p.type == PAREN)     drawParen(p);
  if (p.type == LAMBDA)    drawLambda(p);
  popMatrix();
}

// A ball dropped on the floor: each bounce is a smaller parabola
float bounce(float t) {
  float n = 7.5625f, d = 2.75f;
  if (t < 1 / d)    return n * t * t;
  if (t < 2 / d)    { t -= 1.5f / d;   return n * t * t + 0.75f; }
  if (t < 2.5f / d) { t -= 2.25f / d;  return n * t * t + 0.9375f; }
  t -= 2.625f / d;
  return n * t * t + 0.984375f;
}

// Adds the points of an arc to the current shape
void arcPoints(float x, float y, float r, float from, float to) {
  for (int i = 0; i <= 90; i++) {
    float a = lerp(from, to, i / 90.0f);
    vertex(x + cos(a) * r, y + sin(a) * r);
  }
}

// A thick piece of a ring, the main shape in all of these logos
void band(float x, float y, float r, float t, float from, float to) {
  beginShape();
  arcPoints(x, y, r, from, to);
  arcPoints(x, y, r - t, to, from);
  endShape(CLOSE);
}

void drawHalfO(Part& p) {
  band(0, 0, p.r, p.t, HALF_PI, PI + HALF_PI);
}

void drawPlus(Part& p) {
  rectMode(CENTER);
  rect(0, 0, p.t, p.s, 10);
  rect(0, 0, p.s, p.t, 10);
}

// The half ring again, with five rounded teeth
void drawHalfGear(Part& p) {
  band(0, 0, p.r - p.s * 0.5f, p.t - p.s * 0.5f, HALF_PI, PI + HALF_PI);
  rectMode(CENTER);
  for (int i = 0; i < 5; i++) {
    pushMatrix();
    rotate(radians(108 + i * 36));
    rect(p.r - p.s * 0.5f, 0, p.s * 2, 54, 12);
    popMatrix();
  }
}

// A circle with a smaller circle cut out of its edge
void drawClaw(Part& p) {
  float d = p.r * 0.75f;                // how far over the cut is
  float a = acos((d * d + p.r * p.r - p.t * p.t) / (2 * d * p.r));
  float b = atan2(p.r * sin(a), p.r * cos(a) - d);
  beginShape();
  arcPoints(0, 0, p.r, a, TWO_PI - a);
  arcPoints(d, 0, p.t, TWO_PI - b, b);
  endShape(CLOSE);
}

// A shorter piece of the ring, thinner at the tips
void drawParen(Part& p) {
  float open = radians(52);
  band(0, 0, p.r, p.t, PI - open, PI + open);
}

void drawLambda(Part& p) {
  rectMode(CENTER);
  pushMatrix();
  rotate(-0.42f);
  rect(0, 0, p.t, p.s, 10);
  popMatrix();
  pushMatrix();
  translate(-34, 48);
  rotate(0.42f);
  rect(0, 0, p.t, p.s * 0.55f, 10);
  popMatrix();
}

void mousePressed() {
  startFrame = frameCount;
}

void keyPressed() {
  if (key == 's') saveFrame("mode-logos.png");
  if (key >= '0' && key <= '4') {
    only = key - '0';
    startFrame = frameCount;
  }
}
