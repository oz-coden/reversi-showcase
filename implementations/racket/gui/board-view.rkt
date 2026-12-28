#lang racket/gui

(require "game.rkt" "cell-view.rkt")
(provide board-view% board-pixels)

(define board-pixels 500)
(define cell-size (/ board-pixels board-size))

(define (paint-board dc state)
  (send dc set-smoothing 'smoothed)
  (for* ([r (in-range board-size)] [c (in-range board-size)])
    (define x (* c cell-size))
    (define y (* r cell-size))
    (paint-cell dc x y cell-size (game-ref state r c)
                (and (game-legal? state r c) (game-turn state)))))

;; Rendering reads one snapshot. Only the owner of the game can replace it.
(define board-view%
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
