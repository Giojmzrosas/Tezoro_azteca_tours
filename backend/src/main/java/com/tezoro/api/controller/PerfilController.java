package com.tezoro.api.controller;

import com.tezoro.api.dto.PerfilActualizarReq;
import com.tezoro.api.dto.PerfilPasswordReq;
import com.tezoro.api.dto.PerfilRes;
import com.tezoro.api.service.PerfilService;

import java.util.Map;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/perfil")
public class PerfilController {

    private final PerfilService perfilService;

    public PerfilController(PerfilService perfilService) {
        this.perfilService = perfilService;
    }

    @GetMapping
    public PerfilRes obtener(Authentication authentication) {
        return perfilService.obtener(usuarioId(authentication));
    }

    @PutMapping
    public PerfilRes actualizar(
            @Valid @RequestBody PerfilActualizarReq request,
            Authentication authentication) {
        return perfilService.actualizar(usuarioId(authentication), request);
    }

    @PutMapping("/password")
    public ResponseEntity<Void> cambiarPassword(
            @Valid @RequestBody PerfilPasswordReq request,
            Authentication authentication) {
        perfilService.cambiarPassword(usuarioId(authentication), request);
        return ResponseEntity.noContent().build();
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> errorPerfil(ResponseStatusException exception) {
        return ResponseEntity.status(exception.getStatusCode())
                .body(Map.of("message", exception.getReason()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> datosInvalidos(
            MethodArgumentNotValidException exception) {
        return ResponseEntity.badRequest().body(Map.of("message", "Datos invalidos"));
    }

    private Long usuarioId(Authentication authentication) {
        return (Long) authentication.getPrincipal();
    }
}
