/**
 * Bouncing Ball with Vectors
 * by Daniel Shiffman.
 *
 * Demonstration of using vectors to control motion
 * of a body. This example is not object-oriented
 * See AccelerationWithVectors for an example of how
 * to simulate motion using vectors in an object.
 */

let position;
let velocity;
let gravity;

function setup() {
  createCanvas(640, 360);
  position = new p5.Vector(100, 100);
  velocity = new p5.Vector(1.5, 2.1);
  gravity  = new p5.Vector(0, 0.2);
}

function draw() {
  background(0);

  position.add(velocity);
  velocity.add(gravity);

  if ((position.x > width) || (position.x < 0)) {
    velocity.x = velocity.x * -1;
  }
  if (position.y > height) {
    velocity.y = velocity.y * -0.95;
    position.y = height;
  }

  stroke(255);
  strokeWeight(2);
  fill(127);
  ellipse(position.x, position.y, 48, 48);
}
