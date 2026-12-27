#lang racket/gui

(module+ test
  (require rackunit "reversi-game.rkt" "board-canvas.rkt" "game.rkt" "test-games.rkt")

  (define (labels frame)
    (define status (car (send frame get-children)))
    (for/list ([child (in-list (send status get-children))] #:when (is-a? child message%))
      (send child get-label)))

  ;; Inspect the visible state at the exact time a modal dialog would open.
  (define notifications '())
  (define (notify title message frame)
    (set! notifications (cons (list title message (labels frame)) notifications)))

  (define frame (start-reversi #:notify notify))
  (define canvas (findf (lambda (item) (is-a? item board-canvas%)) (send frame get-children)))
  (define (click x y [button 'left-down])
    (send canvas on-event (new mouse-event% [event-type button] [x x] [y y])))
  (define (center n) (floor (* (+ n 1/2) (/ board-pixels board-size))))
  (define opening '("Current Turn: ⚫ Black" "⚫ Black: 2 ⚪ White: 2"))

  (dynamic-wind
    void
    (lambda ()
      (check-equal? (labels frame) opening)
      (click 20 20)
      (click (center 3) (center 2) 'right-down)
      (click (center 3) (center 2) 'left-up)
      (click (center 3) (center 3))
      (check-equal? (labels frame) opening)
      (for-each-move
       draw
       (lambda (number r c)
         (click (center c) (center r))
         (when (= number 1)
           (check-equal? (labels frame) '("Current Turn: ⚪ White" "⚫ Black: 4 ⚪ White: 1")))))
      (check-equal?
       (reverse notifications)
       '(("Pass" "Black has nowhere to place the piece, so they pass."
                 ("Current Turn: ⚪ White" "⚫ Black: 22 ⚪ White: 10"))
         ("Pass" "White has nowhere to place the piece, so they pass."
                 ("Current Turn: ⚫ Black" "⚫ Black: 28 ⚪ White: 34"))
         ("Game Over" "Finished!\nBlack: 32  White: 32\nDraw!"
                      ("Finished!" "⚫ Black: 32 ⚪ White: 32"))))
      (check-equal? (labels frame) opening)
      (for-each-move elimination (lambda (_ r c) (click (center c) (center r))))
      (check-equal? (car notifications)
                    '("Game Over" "Finished!\nBlack: 13  White: 0\nBlack Wins!"
                                 ("Finished!" "⚫ Black: 13 ⚪ White: 0")))
      (check-equal? (labels frame) opening))
    (lambda () (send frame show #f))))
