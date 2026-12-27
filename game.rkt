#lang racket/base

(require "board.rkt")

(provide board-size new-game game-turn game-passed game-finished?
         game-count game-ref game-legal? play-move game-winner)

;; No turn means the game is over. The board never escapes this module.
(struct game (board turn passed))

(define (new-game) (game (new-board) 'black #f))
(define (game-finished? state) (not (game-turn state)))

(define (game-ref state r c)
  (ref (game-board state) r c))

(define (game-count state color)
  (count-pieces (game-board state) color))

(define (game-legal? state r c)
  (and (not (game-finished? state))
       (pair? (get-flippable (game-board state) r c (game-turn state)))))

;; An illegal move returns #f. A successful move returns a new snapshot.
(define (play-move state r c)
  (define player (game-turn state))
  (define next (and player (board-after-move (game-board state) r c player)))
  (and next
       (let ([opponent (opposite player)])
         (cond
           [(has-valid-move? next opponent) (game next opponent #f)]
           [(has-valid-move? next player) (game next player opponent)]
           [else (game next #f #f)]))))

(define (game-winner state)
  (and (game-finished? state)
       (let ([black (game-count state 'black)]
             [white (game-count state 'white)])
         (cond [(> black white) 'black] [(< black white) 'white] [else 'draw]))))

(module+ test
  (require rackunit "test-games.rkt")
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

  (define b (new-board))
  (for ([bad '(empty green #f)])
    (check-equal? (get-flippable b 2 3 bad) '())
    (check-false (board-after-move b 2 3 bad))
    (check-false (has-valid-move? b bad)))
  (check-exn exn:fail:contract? (lambda () (opposite 'empty)))

  ;; One move captures all eight lines. A gap or a missing end disc breaks a line.
  (define rays (build-vector 8 (lambda (_) (make-vector 8 'empty))))
  (for* ([dr (in-range -1 2)] [dc (in-range -1 2)]
         #:unless (= dr dc 0))
    (set-piece! rays (+ 3 dr) (+ 3 dc) 'white)
    (set-piece! rays (+ 3 (* 2 dr)) (+ 3 (* 2 dc)) 'black))
  (define captured (board-after-move rays 3 3 'black))
  (check-equal? (count-pieces captured 'black) 17)
  (check-equal? (count-pieces rays 'white) 8)
  (set-piece! rays 1 1 'empty)
  (set-piece! rays 0 0 'black)
  (set-piece! rays 1 3 'white)
  (set-piece! rays 0 3 'white)
  (define open-lines (board-after-move rays 3 3 'black))
  (check-equal? (ref open-lines 2 2) 'white)
  (check-equal? (ref open-lines 2 3) 'white)
  (check-equal? (ref open-lines 2 4) 'black)

  (define (check-game moves passes black white winner)
    (define state (new-game))
    (for-each-move
     moves
     (lambda (number r c)
       (define mover (game-turn state))
       (define passed (hash-ref passes number #f))
       (check-true (game-legal? state r c))
       (set! state (play-move state r c))
       (check-equal? (game-passed state) passed)
       (check-equal? (game-ref state r c) mover)
       (check-equal? (game-count state 'empty) (- 60 number))
       (when (< (* 2 number) (string-length moves))
         (check-equal? (game-turn state) (if passed mover (opposite mover)))
         (check-false (game-winner state)))))
    (check-true (game-finished? state))
    (check-false (game-turn state))
    (check-equal? (game-count state 'black) black)
    (check-equal? (game-count state 'white) white)
    (check-equal? (game-winner state) winner)
    (for* ([r (in-range board-size)] [c (in-range board-size)])
      (check-false (game-legal? state r c))
      (check-false (play-move state r c))))

  (check-game elimination (hash) 13 0 'black)
  (check-game repeated-pass (hash 58 'black 59 'black) 26 38 'white)
  (check-game draw (hash 28 'black 58 'white) 32 32 'draw))
