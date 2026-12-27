#lang racket/gui

(require "game.rkt" "board-canvas.rkt")
(provide start-reversi)
(module+ main (void (start-reversi)))

(define custom-font (make-object font% 12 'swiss 'normal 'bold))

(define (turn-text state)
  (case (game-turn state)
    [(black) "Current Turn: ⚫ Black"]
    [(white) "Current Turn: ⚪ White"]
    [else "Finished!"]))

(define (score-text state)
  (format "⚫ Black: ~a ⚪ White: ~a" (game-count state 'black) (game-count state 'white)))

(define (result-text state)
  (define result (case (game-winner state)
                   [(black) "Black Wins!"]
                   [(white) "White Wins!"]
                   [(draw) "Draw!"]))
  (format "Finished!\nBlack: ~a  White: ~a\n~a"
          (game-count state 'black) (game-count state 'white) result))

(define (show-dialog title text parent)
  (message-box title text parent '(ok)))

(define (start-reversi #:notify [notify show-dialog])
  (define state (new-game))
  (define frame (new frame% [label "Reversi Game With Racket"]
                     [stretchable-width #f] [stretchable-height #f]))
  (define status-panel
    (new horizontal-panel% [parent frame] [stretchable-height #f]
         [horiz-margin 10] [vert-margin 10]))
  (define turn-label
    (new message% [parent status-panel] [label (turn-text state)]
         [font custom-font] [auto-resize #t]))
  (define spacer (new pane% [parent status-panel] [stretchable-width #t]))
  (define score-label
    (new message% [parent status-panel] [label (score-text state)]
         [font custom-font] [auto-resize #t] [min-width 220]))

  (define (display-game! next)
    (set! state next)
    (send turn-label set-label (turn-text next))
    (send score-label set-label (score-text next))
    (send canvas refresh-now))

  (define (try-move! r c)
    (define next (play-move state r c))
    (when next
      (display-game! next)
      (cond
        [(game-finished? next)
         (notify "Game Over" (result-text next) frame)
         (display-game! (new-game))]
        [(game-passed next)
         (notify "Pass"
                 (format "~a has nowhere to place the piece, so they pass."
                         (if (eq? (game-passed next) 'black) "Black" "White"))
                 frame)])))

  (define canvas
    (new board-canvas% [parent frame] [current-game (lambda () state)] [on-square try-move!]))
  (send frame show #t)
  frame)
