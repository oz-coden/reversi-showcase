#lang racket/base

(define board-size 8)

(define (opposite p)
  (if (eq? p 'black) 'white 'black))

(define (in-bounds? r c)
  (and (exact-integer? r) (exact-integer? c)
       (<= 0 r (sub1 board-size)) (<= 0 c (sub1 board-size))))

(define (ref b r c)
  (if (in-bounds? r c)
      (vector-ref (vector-ref b r) c)
      'empty))

(define (set-piece! b r c p)
  (vector-set! (vector-ref b r) c p))

(define directions
  '((-1 . -1) (-1 . 0) (-1 . 1)
    (0 . -1)           (0 . 1)
    (1 . -1)  (1 . 0)  (1 . 1)))

(define (get-flippable b r c p)
  (if (or (not (in-bounds? r c)) (not (eq? (ref b r c) 'empty)))
      '()
      (let ([opp (opposite p)])
        (foldl (lambda (dir acc-all)
                 (let loop ([cr (+ r (car dir))]
                            [cc (+ c (cdr dir))]
                            [acc-dir '()])
                   (if (in-bounds? cr cc)
                       (let ([target (ref b cr cc)])
                         (cond
                           [(eq? target opp)
                            (loop (+ cr (car dir)) (+ cc (cdr dir)) (cons (cons cr cc) acc-dir))]
                           [(eq? target p) (append acc-dir acc-all)]
                           [else acc-all]))
                       acc-all)))
               '()
               directions))))

(define (has-valid-move? b p)
  (let loop-r ([r 0])
    (if (< r board-size)
        (let loop-c ([c 0])
          (if (< c board-size)
              (if (not (null? (get-flippable b r c p)))
                  #t
                  (loop-c (+ c 1)))
              (loop-r (+ r 1))))
        #f)))

(define (count-pieces b p)
  (let loop-r ([r 0] [count 0])
    (if (< r board-size)
        (let loop-c ([c 0] [c-count count])
          (if (< c board-size)
              (loop-c (+ c 1) (if (eq? (ref b r c) p) (+ c-count 1) c-count))
              (loop-r (+ r 1) c-count)))
        count)))

(provide board-size
         in-bounds?
         opposite
         ref
         set-piece!
         get-flippable
         has-valid-move?
         count-pieces)
