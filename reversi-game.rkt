#lang racket/gui

(require "board.rkt" "game.rkt")

(define board-pixels 500)
(define cell-size (/ board-pixels board-size))
(define cell-bg-color (make-object color% 34 139 34))
(define highlight-black-color (make-object color% 0 0 0 0.2))
(define highlight-white-color (make-object color% 255 255 255 0.2))
(define custom-font (make-object font% 12 'swiss 'normal 'bold))

(define (start-reversi)
  (define state (new-game))
  (define (try-move! r c)
    (define next (play-move state r c))
    (when next
      (set! state next)
      (update-ui!)
      (cond
        [(game-finished? state)
         (define result (case (game-winner state)
                          [(black) "Black Wins!"]
                          [(white) "White Wins!"]
                          [else "Draw!"]))
         (message-box "Game Over"
                      (format "Finished!\nBlack: ~a  White: ~a\n~a"
                              (game-count state 'black) (game-count state 'white) result)
                      frame '(ok))
         (set! state (new-game))
         (update-ui!)]
        [(game-passed state)
         (message-box "Pass"
                      (format "~a has nowhere to place the piece, so they pass."
                              (if (eq? (game-passed state) 'black) "Black" "White"))
                      frame '(ok))])))
  (define frame (new frame% [label "Reversi Game With Racket"] [stretchable-width #f] [stretchable-height #f]))

  (define status-panel (new horizontal-panel%
                            [parent frame]
                            [stretchable-height #f]
                            [horiz-margin 10] [vert-margin 10]))

  (define turn-label (new message% [parent status-panel] [label "Current Turn: ⚫ Black"] [font custom-font]))

  (define spacer (new pane% [parent status-panel] [stretchable-width #t]))

  (define score-label
    (new message%
         [parent status-panel]
         [label "⚫ Black: 2   ⚪ White: 2"]
         [font custom-font]
         [auto-resize #t]
         [min-width 220]))

  (define (update-ui!)
    (define b-count (game-count state 'black))
    (define w-count (game-count state 'white))

    (send turn-label set-label (if (eq? (game-turn state) 'black) "Current Turn: ⚫ Black" "Current Turn: ⚪ White"))
    (send score-label set-label (format "⚫ Black: ~a ⚪ White: ~a" b-count w-count))
    (send canvas refresh))

  (define reversi-canvas%
    (class canvas%
      (super-new)
      (define/override (on-paint)
        (define dc (send this get-dc))
        (when dc
          (send dc set-smoothing 'smoothed)
          (for* ([r (in-range board-size)] [c (in-range board-size)])
            (define x (* c cell-size))
            (define y (* r cell-size))
            (send dc set-brush cell-bg-color 'solid)
            (send dc set-pen "black" 1 'solid)
            (send dc draw-rectangle x y cell-size cell-size)
            (define piece (game-ref state r c))
            (cond
              [(not (eq? piece 'empty))
               (send dc set-brush (if (eq? piece 'black) "black" "white") 'solid)
               (send dc set-pen "transparent" 1 'transparent)
               (send dc draw-ellipse (+ x 6) (+ y 6) (- cell-size 12) (- cell-size 12))]
              [(and (eq? piece 'empty) (game-legal? state r c))
               (send dc set-brush (if (eq? (game-turn state) 'black) highlight-black-color highlight-white-color) 'solid)
               (send dc set-pen "transparent" 1 'transparent)
               (send dc draw-ellipse (+ x 20) (+ y 20) (- cell-size 40) (- cell-size 40))]))))

      (define/override (on-event event)
        (when (send event button-down? 'left)
          (define x (send event get-x))
          (define y (send event get-y))
          (define c (exact-floor (/ x cell-size)))
          (define r (exact-floor (/ y cell-size)))
          (when (in-bounds? r c)
            (try-move! r c))))))

  (define canvas (new reversi-canvas% [parent frame] [min-width board-pixels] [min-height board-pixels]))
  (update-ui!)
  (send frame show #t)
  frame)

(provide start-reversi)
(module+ main (start-reversi) (void))
