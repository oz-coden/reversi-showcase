#lang racket/gui

(require "board.rkt")

(define cell-bg-color (make-object color% 34 139 34)) 
(define highlight-black-color (make-object color% 0 0 0 0.2)) 
(define highlight-white-color (make-object color% 255 255 255 0.2)) 
(define custom-font (make-object font% 12 'swiss 'normal 'bold)) 

(define (make-initial-board)
  (define b (build-vector 8 (lambda (x) (make-vector 8 'empty))))
  (vector-set! (vector-ref b 3) 3 'white)
  (vector-set! (vector-ref b 3) 4 'black)
  (vector-set! (vector-ref b 4) 3 'black)
  (vector-set! (vector-ref b 4) 4 'white)
  b)

(define board (make-initial-board))
(define current-turn 'black)
(define game-over? #f)
(define canvas-size 500.0)
(define cell-size (/ canvas-size board-size))

(define (start-game)
  (set! board (make-initial-board))
  (set! current-turn 'black)
  (set! game-over? #f)
  (update-ui!))

(define (check-turn-skip-or-end)
  (unless (has-valid-move? board current-turn)
    (let ([opponent (opposite current-turn)])
      (if (not (has-valid-move? board opponent))
          (end-game)
          (let ([player-str (if (eq? current-turn 'black) "Black" "White")])
            (message-box "Pass" (format "~a has nowhere to place the piece, so they pass." player-str) frame '(ok)) 
            (set! current-turn opponent)
            (update-ui!))))))

(define (end-game)
  (define b-count (count-pieces board 'black))
  (define w-count (count-pieces board 'white))
  (define result-str 
    (cond [(> b-count w-count) "Black Wins!"]
          [(< b-count w-count) "White Wins!"]
          [else "Draw!"]))
  (define msg (format "Finished!\nBlack: ~a  White: ~a\n~a" b-count w-count result-str))
  (set! game-over? #t)
  (message-box "Game Over" msg frame '(ok))
  (start-game))

(define (try-move! r c)
  (unless game-over?
    (let ([flippable (get-flippable board r c current-turn)])
      (unless (null? flippable)
        (set-piece! board r c current-turn)
        (for-each (lambda (pos)
                    (set-piece! board (car pos) (cdr pos) current-turn))
                  flippable)
        (set! current-turn (opposite current-turn))
        (update-ui!)
        (check-turn-skip-or-end)))))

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
  (define b-count (count-pieces board 'black))
  (define w-count (count-pieces board 'white))
  
  (send turn-label set-label (if (eq? current-turn 'black) "Current Turn: ⚫ Black" "Current Turn: ⚪ White")) 
  (send score-label set-label (format "⚫ Black: ~a ⚪ White: ~a" b-count w-count)) 
  (send canvas refresh))

(define reversi-canvas%
  (class canvas%
    (super-new)
    (define/override (on-paint)
      (define dc (send this get-dc))
      (when dc
        (send dc set-smoothing 'smoothed)
        (for* ([r (in-range 8)] [c (in-range 8)])
          (define x (* c cell-size))
          (define y (* r cell-size))
          (send dc set-brush cell-bg-color 'solid)
          (send dc set-pen "black" 1 'solid)
          (send dc draw-rectangle x y cell-size cell-size)
          (define piece (ref board r c))
          (cond
            [(not (eq? piece 'empty))
             (send dc set-brush (if (eq? piece 'black) "black" "white") 'solid)
             (send dc set-pen "transparent" 1 'transparent)
             (send dc draw-ellipse (+ x 6) (+ y 6) (- cell-size 12) (- cell-size 12))]
            [(and (eq? piece 'empty) (not (null? (get-flippable board r c current-turn))))
             (send dc set-brush (if (eq? current-turn 'black) highlight-black-color highlight-white-color) 'solid)
             (send dc set-pen "transparent" 1 'transparent)
             (send dc draw-ellipse (+ x 20) (+ y 20) (- cell-size 40) (- cell-size 40))]))))
        
    (define/override (on-event event)
      (when (send event button-down? 'left)
        (define x (send event get-x))
        (define y (send event get-y))
        (define c (exact-truncate (/ x cell-size)))
        (define r (exact-truncate (/ y cell-size)))
        (when (and (<= 0 r 7) (<= 0 c 7))
          (try-move! r c))))))

(define canvas (new reversi-canvas% [parent frame] [min-width 500] [min-height 500]))

(start-game)
(send frame show #t)