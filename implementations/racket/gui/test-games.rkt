#lang racket/base

(require racket/file racket/runtime-path racket/string)

(provide for-each-move elimination repeated-pass draw)

;; Each pair is a column a-h followed by a row 1-8, starting at the top left.
(define (for-each-move moves play!)
  (for ([i (in-range 0 (string-length moves) 2)] [number (in-naturals 1)])
    (define column (- (char->integer (string-ref moves i)) (char->integer #\a)))
    (define row (- (char->integer (string-ref moves (add1 i))) (char->integer #\1)))
    (play! number row column)))

(define-runtime-path cases "../../../test-cases")
(define (load-game file)
  (string-trim (file->string (build-path cases file))))

(define elimination (load-game "elimination.txt"))
(define repeated-pass (load-game "repeated-pass.txt"))
(define draw (load-game "draw.txt"))
