#lang racket/gui

(provide paint-cell)

(define green (make-object color% 34 139 34))
(define black-hint (make-object color% 0 0 0 0.2))
(define white-hint (make-object color% 255 255 255 0.2))

(define (draw-disc dc cell-size x y padding color)
  (define diameter (- cell-size (* 2 padding)))
  (send dc set-brush color 'solid)
  (send dc set-pen "black" 1 'transparent)
  (send dc draw-ellipse (+ x padding) (+ y padding) diameter diameter))

(define (paint-cell dc x y cell-size piece hint)
  (send dc set-brush green 'solid)
  (send dc set-pen "black" 1 'solid)
  (send dc draw-rectangle x y cell-size cell-size)
  (case piece
    [(black) (draw-disc dc cell-size x y 6 "black")]
    [(white) (draw-disc dc cell-size x y 6 "white")]
    [(empty)
     (when hint
       (draw-disc dc cell-size x y 20 (if (eq? hint 'black) black-hint white-hint)))]))
