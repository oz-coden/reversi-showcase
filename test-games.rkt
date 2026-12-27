#lang racket/base

(provide for-each-move elimination repeated-pass draw)

;; Each pair is a column a-h followed by a row 1-8, starting at the top left.
(define (for-each-move moves play!)
  (for ([i (in-range 0 (string-length moves) 2)] [number (in-naturals 1)])
    (define column (- (char->integer (string-ref moves i)) (char->integer #\a)))
    (define row (- (char->integer (string-ref moves (add1 i))) (char->integer #\1)))
    (play! number row column)))

(define elimination "c4c5c6c3c2d6e6b2a1")

;; Black passes after moves 58 and 59.
(define repeated-pass
  (string-append "c4c3c2c5c6e3f6b7e2f3d6e1a8e6f4g5g4f5h4d3"
                 "g3g2h1f2d1h6d7d2h5c1g1e7h7b3d8c7b1c8a3a4"
                 "b4a5a6g6f1f8b5h2g7h3e8f7b8g8h8a7b2b6a1a2"))

;; Black passes after move 28 and White after move 58.
(define draw
  (string-append "f5f4c3c4d3e2b4g6g4f3f1h4h7e6h5e3d7f6g7c8"
                 "g5h6f2f8f7g3g2h8b2g8c5a1d6d8c6c7b7e7c2b3"
                 "a2b5g1b8a4a5e8b6a7h1a3b1d2a8e1h2a6h3d1c1"))
