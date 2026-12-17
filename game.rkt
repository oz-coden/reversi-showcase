#lang racket/base

(require racket/vector)

(require "board.rkt")
(provide new-game game-turn game-passed game-finished?
         game-count game-ref game-legal? play-move game-winner)

;; The board vector never escapes a game value. A move copies it before
;; changing any square, so the caller can keep the old state for inspection.
(struct game (board turn passed finished?))

(define (new-game)
  (define b (build-vector board-size (lambda (_) (make-vector board-size 'empty))))
  (for ([i '(3 4)])
    (set-piece! b i i 'white)
    (set-piece! b i (- 7 i) 'black))
  (game b 'black #f #f))

(define (game-ref state r c)
  (ref (game-board state) r c))

(define (game-count state color)
  (count-pieces (game-board state) color))

(define (game-legal? state r c)
  (and (not (game-finished? state))
       (pair? (get-flippable (game-board state) r c (game-turn state)))))

;; An illegal move returns #f. A legal move returns a consistent snapshot:
;; the next player can play, or the game is finished.
(define (play-move state r c)
  (define player (game-turn state))
  (define b (game-board state))
  (define flips (if (game-finished? state) '() (get-flippable b r c player)))
  (and (pair? flips)
       (let ([next (vector-map vector-copy b)]
             [opponent (opposite player)])
         (set-piece! next r c player)
         (for ([pos (in-list flips)])
           (set-piece! next (car pos) (cdr pos) player))
         (cond
           [(has-valid-move? next opponent) (game next opponent #f #f)]
           [(has-valid-move? next player) (game next player opponent #f)]
           [else (game next opponent #f #t)]))))

(define (game-winner state)
  (and (game-finished? state)
       (let ([black (game-count state 'black)]
             [white (game-count state 'white)])
         (cond [(> black white) 'black] [(< black white) 'white] [else 'draw]))))

(module+ test
  (require rackunit)
  (define initial (new-game))
  (check-equal? (game-count initial 'black) 2)
  (check-equal? (game-count initial 'white) 2)
  (check-equal? (for*/list ([r (in-range 8)] [c (in-range 8)]
                          #:when (game-legal? initial r c))
                  (list r c))
                '((2 3) (3 2) (4 5) (5 4)))
  (for ([cell '((0 0) (-1 0) (8 1) (3 3) (2.5 3))])
    (check-false (apply play-move initial cell)))
  (define next (play-move initial 2 3))
  (check-equal? (game-turn next) 'white)
  (check-equal? (game-count next 'black) 4)
  (check-equal? (game-count next 'white) 1)
  (check-equal? (game-ref initial 3 3) 'white)
  (check-false (game-winner next))

  ;; From the standard opening, Black's third ply flips west and southwest.
  (define before-multi (play-move next 2 4))
  (check-equal? (game-ref before-multi 2 4) 'white)
  (check-equal? (game-ref before-multi 3 4) 'white)
  (define after-multi (play-move before-multi 2 5))
  (check-equal? (game-ref after-multi 2 5) 'black)
  (check-equal? (game-ref after-multi 2 4) 'black)
  (check-equal? (game-ref after-multi 3 4) 'black)
  (check-equal? (game-count after-multi 'black) 6)
  (check-equal? (game-count after-multi 'white) 1)
  (check-equal? (game-ref before-multi 2 5) 'empty)
  (check-equal? (game-ref before-multi 2 4) 'white)
  (check-equal? (game-ref before-multi 3 4) 'white)

  ;; Three empty edge squares: (0,0) captures (0,1) and White must pass.
  ;; Black can then capture (2,1) at (2,0); both sides are stuck at (7,7).
  (define b (build-vector 8 (lambda (_) (make-vector 8 'black))))
  (for ([cell '((0 0) (2 0) (7 7))])
    (set-piece! b (car cell) (cadr cell) 'empty))
  (set-piece! b 0 1 'white)
  (set-piece! b 2 1 'white)
  (define passed (play-move (game b 'black #f #f) 0 0))
  (check-equal? (game-turn passed) 'black)
  (check-equal? (game-passed passed) 'white)
  (check-false (game-finished? passed))
  (define finished (play-move passed 2 0))
  (check-true (game-finished? finished))
  (check-equal? (game-winner finished) 'black)
  (check-equal? (game-count finished 'black) 63)
  (check-false (play-move finished 7 7))
  (check-equal? (game-winner (game (game-board initial) 'black #f #t)) 'draw))
