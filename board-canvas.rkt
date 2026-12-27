#lang racket/gui

(require "game.rkt")
(provide board-canvas% board-pixels)

(define board-pixels 500)
(define cell-size (/ board-pixels board-size))
(define green (make-object color% 34 139 34))
(define black-hint (make-object color% 0 0 0 0.2))
(define white-hint (make-object color% 255 255 255 0.2))

(define (draw-disc dc x y padding color)
  (define diameter (- cell-size (* 2 padding)))
  (send dc set-brush color 'solid)
  (send dc set-pen "black" 1 'transparent)
  (send dc draw-ellipse (+ x padding) (+ y padding) diameter diameter))

(define (paint-board dc state)
  (send dc set-smoothing 'smoothed)
  (for* ([r (in-range board-size)] [c (in-range board-size)])
    (define x (* c cell-size))
    (define y (* r cell-size))
    (send dc set-brush green 'solid)
    (send dc set-pen "black" 1 'solid)
    (send dc draw-rectangle x y cell-size cell-size)
    (case (game-ref state r c)
      [(black) (draw-disc dc x y 6 "black")]
      [(white) (draw-disc dc x y 6 "white")]
      [(empty)
       (when (game-legal? state r c)
         (draw-disc dc x y 20 (if (eq? (game-turn state) 'black) black-hint white-hint)))])))

;; Rendering reads one snapshot. Only the owner of the game can replace it.
(define board-canvas%
  (class canvas%
    (init-field current-game on-square)
    (super-new [min-width board-pixels] [min-height board-pixels]
               [stretchable-width #f] [stretchable-height #f])

    (define/override (on-paint)
      (paint-board (send this get-dc) (current-game)))

    (define/override (on-event event)
      (when (send event button-down? 'left)
        (on-square (exact-floor (/ (send event get-y) cell-size))
                   (exact-floor (/ (send event get-x) cell-size)))))))
