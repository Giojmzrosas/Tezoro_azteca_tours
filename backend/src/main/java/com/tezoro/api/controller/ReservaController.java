package com.tezoro.api.controller;

import com.tezoro.api.dto.ReservaDetalle;
import com.tezoro.api.dto.ReservaReq;
import com.tezoro.api.entity.Reserva;
import com.tezoro.api.service.ReservaService;

import java.util.List;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ReservaController {

    private final ReservaService reservaService;

    public ReservaController(ReservaService reservaService) {
        this.reservaService = reservaService;
    }

    @PostMapping("/reservas")
    public ResponseEntity<Reserva> reservar(
            @Valid @RequestBody ReservaReq request,
            Authentication authentication) {
        Long usuarioId = (Long) authentication.getPrincipal();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reservaService.reservar(usuarioId, request));
    }

    @GetMapping("/reservas")
    public List<ReservaDetalle> reservas(Authentication authentication) {
        Long usuarioId = (Long) authentication.getPrincipal();
        return reservaService.listarDeUsuario(usuarioId);
    }
}
