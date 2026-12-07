package com.tezoro.api.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class FiltroErrorHandler {

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<String> filtroInvalido(ResponseStatusException exception) {
        if (exception.getStatusCode().value() == 400
                && ("Tipo invalido".equals(exception.getReason())
                || "Mes invalido".equals(exception.getReason())
                || "Personas invalido".equals(exception.getReason())
                || "Presupuesto invalido".equals(exception.getReason()))) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(exception.getReason());
        }
        throw exception;
    }
}