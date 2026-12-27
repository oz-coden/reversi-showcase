#lang racket/base

(require racket/vector)

(provide board-size new-board in-bounds? opposite ref set-piece!
         get-flippable has-valid-move? count-pieces board-after-move)

(define board-size 8)

(define (player? p) (or (eq? p 'black) (eq? p 'white)))

(define (opposite p)
  (case p
    [(black) 'white]
    [(white) 'black]
    [else (raise-argument-error 'opposite "(or/c 'black 'white)" p)]))

(define (in-bounds? r c)
  (and (exact-integer? r) (exact-integer? c)
       (<= 0 r (sub1 board-size)) (<= 0 c (sub1 board-size))))

(define (ref b r c)
  (if (in-bounds? r c)
      (vector-ref (vector-ref b r) c)
      'empty))

(define (set-piece! b r c p)
  (unless (or (eq? p 'empty) (player? p))
    (raise-argument-error 'set-piece! "(or/c 'empty 'black 'white)" p))
  (vector-set! (vector-ref b r) c p))

(define (new-board)
  (define b (build-vector board-size (lambda (_) (make-vector board-size 'empty))))
  (define hi (quotient board-size 2))
  (define lo (sub1 hi))
  (set-piece! b lo lo 'white)
  (set-piece! b hi hi 'white)
  (set-piece! b lo hi 'black)
  (set-piece! b hi lo 'black)
  b)

(define directions
  '((-1 . -1) (-1 . 0) (-1 . 1)
    (0 . -1)           (0 . 1)
    (1 . -1)  (1 . 0)  (1 . 1)))

;; An open line contributes nothing, even if it reaches the edge.
(define (line-captures b r c dr dc player)
  (define opponent (opposite player))
  (let loop ([row (+ r dr)] [col (+ c dc)] [pending '()])
    (define piece (ref b row col))
    (cond
      [(eq? piece opponent)
       (loop (+ row dr) (+ col dc) (cons (cons row col) pending))]
      [(eq? piece player) pending]
      [else '()])))

(define (get-flippable b r c player)
  (if (and (player? player) (in-bounds? r c) (eq? (ref b r c) 'empty))
      (for/fold ([flips '()]) ([dir (in-list directions)])
        (append (line-captures b r c (car dir) (cdr dir) player) flips))
      '()))

(define (has-valid-move? b player)
  (for*/or ([r (in-range board-size)] [c (in-range board-size)])
    (pair? (get-flippable b r c player))))

(define (count-pieces b color)
  (for*/sum ([row (in-vector b)] [piece (in-vector row)]
             #:when (eq? piece color))
    1))

;; The original board and all its rows remain independent of the result.
(define (board-after-move b r c player)
  (define flips (get-flippable b r c player))
  (and (pair? flips)
       (let ([next (vector-map vector-copy b)])
         (set-piece! next r c player)
         (for ([pos (in-list flips)])
           (set-piece! next (car pos) (cdr pos) player))
         next)))
