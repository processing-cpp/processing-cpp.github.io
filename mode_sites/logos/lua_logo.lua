--[[
  The logo of Lua Mode: a big open ring, a planet, and its little moon.
  "Lua" means moon.

  The three parts fall in, bounce, and land.
  Click to drop them again. Press s to save a picture.
]]

local startTime = -1  -- -1: start with the next frame

function setup()
  size(600, 700)
  background(255)
end

function draw()
  if startTime < 0 then startTime = millis() end

  background(255)
  translate(width / 2, height / 2)
  scale(width / 555)
  noStroke()

  -- where each part lands, and its turn to fall
  drawRing(-14, 14, 0)
  fill(84, 108, 158)
  drawBall(10, -10, 152, 1)
  fill(44, 107, 214)
  drawBall(122, -122, 72, 2)

  -- everything has landed, so stop drawing
  if millis() - startTime > 1700 then noLoop() end
end

-- A thick ring with a gap at the top right
function drawRing(x, y, turn)
  pushMatrix()
  fall(x, y, turn)
  rotate(-QUARTER_PI)
  fill(44, 107, 214)
  beginShape()
  arcPoints(172, 0.8, TWO_PI - 0.8)
  arcPoints(110, TWO_PI - 0.8, 0.8)
  endShape(CLOSE)
  popMatrix()
end

function drawBall(x, y, size, turn)
  pushMatrix()
  fall(x, y, turn)
  ellipse(0, 0, size, size)
  popMatrix()
end

-- Adds the points of an arc to the current shape
function arcPoints(r, from, to)
  for i = 0, 90 do
    local a = lerp(from, to, i / 90)
    vertex(cos(a) * r, sin(a) * r)
  end
end

-- Moves to where a part is right now: above the window at first,
-- spinning, and at (x, y) once it has landed. It goes by the clock, not by
-- counting frames, so it falls at the same speed on every screen.
function fall(x, y, turn)
  local t = (millis() - startTime - turn * 150) / 1333
  t = constrain(t, 0, 1)
  local side = x < 0 and -1 or 1
  translate(x, y - 1194 * (1 - bounce(t)))
  rotate(side * PI * (1 - t) ^ 3)
end

-- A ball dropped on the floor: each bounce is a smaller parabola
function bounce(t)
  local n, d = 7.5625, 2.75
  if t < 1 / d then return n * t ^ 2 end
  if t < 2 / d then return n * (t - 1.5 / d) ^ 2 + 0.75 end
  if t < 2.5 / d then return n * (t - 2.25 / d) ^ 2 + 0.9375 end
  return n * (t - 2.625 / d) ^ 2 + 0.984375
end

function mousePressed()
  startTime = -1
  loop()
end

function keyPressed()
  if key == 's' then saveFrame("lua-logo.png") end
end
