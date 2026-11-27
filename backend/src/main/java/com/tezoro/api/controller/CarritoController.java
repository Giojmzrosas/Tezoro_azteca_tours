package com.tezoro.api.controller;

import com.tezoro.api.dto.CarritoActualizarReq;
import com.tezoro.api.dto.CarritoItemRes;
import com.tezoro.api.dto.CarritoReq;
import com.tezoro.api.dto.CarritoRes;
import com.tezoro.api.service.CarritoService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/carrito")
public class CarritoController {

    private final CarritoService carritoService;

    public CarritoController(CarritoService carritoService) {
        this.carritoService = carritoService;
    }

    @GetMapping
    public CarritoRes carrito(Authentication authentication) {
        return carritoService.obtener(usuarioId(authentication));
    }

    @PostMapping
    public ResponseEntity<CarritoItemRes> agregar(
            @Valid @RequestBody CarritoReq request,
            Authentication authentication) {
        CarritoItemRes item = carritoService.agregar(
                usuarioId(authentication),
                request.viajeId(),
                request.adultos());
        return ResponseEntity.status(HttpStatus.CREATED).body(item);
    }

    @PatchMapping("/{itemId}")
    public CarritoItemRes actualizar(
            @PathVariable Long itemId,
            @Valid @RequestBody CarritoActualizarReq request,
            Authentication authentication) {
        return carritoService.actualizar(
                usuarioId(authentication),
                itemId,
                request.adultos());
    }

    @DeleteMapping("/{itemId}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long itemId,
            Authentication authentication) {
        carritoService.eliminar(usuarioId(authentication), itemId);
        return ResponseEntity.noContent().build();
    }

    private Long usuarioId(Authentication authentication) {
        return (Long) authentication.getPrincipal();
    }
}
