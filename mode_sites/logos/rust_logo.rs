/**
 * The logo of Rust Mode: half a gear and two claws, which make a crab.
 *
 * The three parts fall in, bounce, and land.
 * Click to drop them again. Press s to save a picture.
 */

let mut start_time: f32 = -1.0; // -1: start with the next frame

fn setup() {
    size(600, 700);
    background(255);
}

fn draw() {
    if start_time < 0.0 {
        start_time = millis() as f32;
    }

    background(255);
    translate(width() / 2.0, height() / 2.0);
    scale(width() / 555.0);
    no_stroke();

    // how long the parts have been falling, in milliseconds
    let time: f32 = millis() as f32 - start_time;

    // where each part lands, and its turn to fall
    draw_claw(-142.0, -92.0, -1.35, time);
    draw_claw(142.0, -92.0, -1.79, time - 150.0);
    draw_half_gear(0.0, 112.0, time - 300.0);

    // everything has landed, so stop drawing
    if time > 1700.0 {
        no_loop();
    }
}

// A circle with a smaller circle cut out of its edge
fn draw_claw(x: f32, y: f32, angle: f32, time: f32) {
    push_matrix();
    fall(x, y, time);
    rotate(angle);
    fill_rgb(150, 72, 54);
    begin_shape();
    arc_points(0.0, 58.0, 0.691, TWO_PI - 0.691);
    arc_points(43.5, 37.0, TWO_PI - 1.539, 1.539);
    end_shape_mode(CLOSE);
    pop_matrix();
}

// Half a ring with five rounded teeth
fn draw_half_gear(x: f32, y: f32, time: f32) {
    push_matrix();
    fall(x, y, time);
    fill_rgb(206, 66, 43);
    begin_shape();
    arc_points(0.0, 133.0, PI, TWO_PI);
    arc_points(0.0, 44.0, TWO_PI, PI);
    end_shape_mode(CLOSE);
    rect_mode(CENTER);
    for i in 0..5 {
        push_matrix();
        rotate(radians(198.0 + i as f32 * 36.0));
        rect_rounded(133.0, 0.0, 68.0, 54.0, 12.0);
        pop_matrix();
    }
    pop_matrix();
}

// Adds the points of an arc to the current shape
fn arc_points(x: f32, r: f32, from: f32, to: f32) {
    for i in 0..=90 {
        let a: f32 = lerp(from, to, i as f32 / 90.0);
        vertex(x + a.cos() * r, a.sin() * r);
    }
}

// Moves to where a part is right now: above the window at first,
// spinning, and at (x, y) once it has landed. It goes by the clock, not by
// counting frames, so it falls at the same speed on every screen.
fn fall(x: f32, y: f32, time: f32) {
    let t: f32 = constrain(time / 1333.0, 0.0, 1.0);
    let side: f32 = if x < 0.0 { -1.0 } else { 1.0 };
    translate(x, y - 640.0 * (1.0 - bounce(t)));
    rotate(side * PI * (1.0 - t).powi(3));
}

// A ball dropped on the floor: each bounce is a smaller parabola
fn bounce(t: f32) -> f32 {
    let n: f32 = 7.5625;
    let d: f32 = 2.75;
    if t < 1.0 / d {
        n * t * t
    } else if t < 2.0 / d {
        n * (t - 1.5 / d).powi(2) + 0.75
    } else if t < 2.5 / d {
        n * (t - 2.25 / d).powi(2) + 0.9375
    } else {
        n * (t - 2.625 / d).powi(2) + 0.984375
    }
}

fn mouse_pressed() {
    start_time = -1.0;
    r#loop();
}

fn key_pressed() {
    if key() == 's' {
        save_frame("rust-logo.png");
    }
}
