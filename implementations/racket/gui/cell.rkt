#lang racket/base

(provide cell? player? opposite)

(define (cell? p) (or (eq? p 'empty) (player? p)))
(define (player? p) (or (eq? p 'black) (eq? p 'white)))

(define (opposite p)
  (case p
    [(black) 'white]
    [(white) 'black]
    [else (raise-argument-error 'opposite "(or/c 'black 'white)" p)]))
