/**
 * Loading JSON Data
 * Translated to C++ Mode from Processing Java by Daniel Shiffman.
 */

class Bubble {
  constructor(x, y, diameter, name) {
    this.x = x;
    this.y = y;
    this.diameter = diameter;
    this.name = name;
    this.over = false;
  }

  rollover(px, py) {
    this.over = dist(px, py, this.x, this.y) < this.diameter / 2;
  }

  display() {
    stroke(0);
    strokeWeight(2);
    noFill();
    ellipse(this.x, this.y, this.diameter, this.diameter);
    if (this.over) {
      fill(0);
      textAlign(CENTER);
      text(this.name, this.x, this.y + this.diameter / 2 + 20);
    }
  }
}

let bubbles = [];
let json;

function preload() {
  json = loadJSON("https://processing-cpp.github.io/assets/examples/Topics/advanced_data/Loading_JSON_Data/data/data.json");
}

function loadData() {
  bubbles = json.bubbles.map(b => new Bubble(b.position.x, b.position.y, b.diameter, b.label));
}

function setup() {
  createCanvas(640, 360);
  loadData();
}

function draw() {
  background(255);
  for (let b of bubbles) {
    b.display();
    b.rollover(mouseX, mouseY);
  }
  textAlign(LEFT);
  fill(0);
  text("Click to add bubbles.", 10, height - 10);
}

function mousePressed() {
  json.bubbles.push({ position: { x: mouseX, y: mouseY }, diameter: random(40, 80), label: "New label" });
  if (json.bubbles.length > 10) {
    json.bubbles.shift();
  }
  loadData();
}
