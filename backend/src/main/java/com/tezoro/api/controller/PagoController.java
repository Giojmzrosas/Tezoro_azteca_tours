package com.tezoro.api.controller;

import com.tezoro.api.dto.PagoReq;
import com.tezoro.api.dto.PagoRes;
import com.tezoro.api.service.PagoService;

import java.util.Map;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pagos")
public class PagoController {

    private final PagoService pagoService;

    public PagoController(PagoService pagoService) {
        this.pagoService = pagoService;
    }

    @PostMapping
    public ResponseEntity<PagoRes> pagar(
            @Valid @RequestBody PagoReq request,
            Authentication authentication) {
        PagoRes pago = pagoService.pagar(
                usuarioId(authentication),
                request.carritoId());
        return ResponseEntity.status(HttpStatus.CREATED).body(pago);
    }

    @GetMapping("/{id}")
    public PagoRes obtener(
            @PathVariable Long id,
            Authentication authentication) {
        return pagoService.obtener(usuarioId(authentication), id);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> tokenInvalido(
            MethodArgumentNotValidException exception)
            throws MethodArgumentNotValidException {
        boolean tokenInvalido = exception.getBindingResult()
                .getFieldErrors("paymentToken")
                .stream()
                .anyMatch(error -> "Token de pago invalido".equals(
                        error.getDefaultMessage()));
        if (!tokenInvalido) {
            throw exception;
        }
        return ResponseEntity.badRequest()
                .body(Map.of("message", "Token de pago invalido"));
    }

    private Long usuarioId(Authentication authentication) {
        return (Long) authentication.getPrincipal();
    }
}
