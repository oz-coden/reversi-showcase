#lang racket/gui

(module+ test
  (require rackunit "reversi-game.rkt")
  (define frame (start-reversi))
  (define children (send frame get-children))
  (define labels (filter (lambda (item) (is-a? item message%))
                         (send (car children) get-children)))
  (define canvas (cadr children))
  (define (click x y)
    (send canvas on-event (new mouse-event% [event-type 'left-down] [x x] [y y])))
  (dynamic-wind
    void
    (lambda ()
      (check-equal? (send (car labels) get-label) "Current Turn: ⚫ Black")
      (click 20 20)
      (check-equal? (send (car labels) get-label) "Current Turn: ⚫ Black")
      (click 218 155)
      (check-equal? (send (car labels) get-label) "Current Turn: ⚪ White")
      (check-equal? (send (cadr labels) get-label) "⚫ Black: 4 ⚪ White: 1"))
    (lambda () (send frame show #f))))
