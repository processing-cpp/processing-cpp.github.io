let lottery;
let results;
let ticket;

function showList(list, x, y) {
  for (let i = 0; i < list.length; i++) {
    let val = list[i];
    stroke(255);
    noFill();
    ellipse(x + i * 32, y, 24, 24);
    textAlign(CENTER);
    fill(255);
    text(val, x + i * 32, y + 6);
  }
}

function setup() {
  createCanvas(640, 360);
  frameRate(30);
  lottery = [];
  results = [];
  ticket = [];
  for (let i = 0; i < 20; i++) {
    lottery.push(i);
  }
  for (let i = 0; i < 5; i++) {
    let index = int(random(lottery.length));
    ticket.push(lottery[index]);
  }
}

function draw() {
  background(51);
  shuffle(lottery, true);
  showList(lottery, 16, 48);
  showList(results, 16, 100);
  showList(ticket, 16, 140);
  for (let i = 0; i < results.length; i++) {
    if (results[i] === ticket[i]) {
      fill(0, 255, 0, 100);
    } else {
      fill(255, 0, 0, 100);
    }
    ellipse(16 + i * 32, 140, 24, 24);
  }
  if (frameCount % 30 === 0) {
    if (results.length < 5) {
      results.push(lottery.shift());
    } else {
      for (let i = 0; i < results.length; i++) {
        lottery.push(results[i]);
      }
      results = [];
    }
  }
}
