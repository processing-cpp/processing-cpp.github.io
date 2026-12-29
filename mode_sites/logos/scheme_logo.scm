;; The logo of Scheme Mode: a lambda in parentheses.
;;
;; The three parts fall in, bounce, and land.
;; Click to drop them again. Press s to save a picture.

(import (processing))

(define start-time -1)  ; -1: start with the next frame

(define (setup)
  (size 600 700)
  (background 255))

(define (draw)
  (when (< start-time 0)
    (set! start-time (millis)))

  (background 255)
  (translate (/ width 2) (/ height 2))
  (scale (/ width 555.0))
  (no-stroke)

  ; where each part lands, and its turn to fall
  (fill 112 88 150)
  (draw-paren 20 PI 0)
  (fill 138 79 209)
  (draw-paren -20 0 1)
  (draw-lambda 0 2)

  ; everything has landed, so stop drawing
  (when (> (- (millis) start-time) 1700)
    (no-loop)))

; A piece of a thick ring. Turned by PI, it closes instead of opens.
(define (draw-paren x angle turn)
  (define open (radians 52))
  (push-matrix)
  (fall x 0 turn)
  (rotate angle)
  (begin-shape)
  (arc-points 180 (- PI open) (+ PI open))
  (arc-points 120 (+ PI open) (- PI open))
  (end-shape CLOSE)
  (pop-matrix))

(define (draw-lambda x turn)
  (push-matrix)
  (fall x 0 turn)
  (rect-mode CENTER)
  (push-matrix)
  (rotate -0.42)
  (rect 0 0 52 220 10)
  (pop-matrix)
  (translate -34 48)
  (rotate 0.42)
  (rect 0 0 52 121 10)
  (pop-matrix))

; Adds the points of an arc to the current shape
(define (arc-points r from to)
  (do ((i 0 (+ i 1))) ((> i 90))
    (define a (lerp from to (/ i 90.0)))
    (vertex (* (cos a) r) (* (sin a) r))))

; Moves to where a part is right now: above the window at first,
; spinning, and at (x, y) once it has landed. It goes by the clock, not by
; counting frames, so it falls at the same speed on every screen.
(define (fall x y turn)
  (define time (- (millis) start-time (* turn 150)))
  (define t (constrain (/ time 1333.0) 0 1))
  (define side (if (< x 0) -1 1))
  (translate x (- y (* 1194 (- 1 (bounce t)))))
  (rotate (* side PI (expt (- 1 t) 3))))

; A ball dropped on the floor: each bounce is a smaller parabola
(define (bounce t)
  (define d 2.75)
  (define (hop middle height)
    (+ (* 7.5625 (expt (- t (/ middle d)) 2)) height))
  (cond ((< t (/ 1 d)) (hop 0 0))
        ((< t (/ 2 d)) (hop 1.5 0.75))
        ((< t (/ 2.5 d)) (hop 2.25 0.9375))
        (else (hop 2.625 0.984375))))

(define (mouse-pressed)
  (set! start-time -1)
  (loop))

(define (key-pressed)
  (when (equal? key #\s)
    (save-frame "scheme-logo.png")))
