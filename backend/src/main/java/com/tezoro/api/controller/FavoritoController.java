package com.tezoro.api.controller;

import com.tezoro.api.dto.FavoritoCrearRes;
import com.tezoro.api.dto.FavoritoReq;
import com.tezoro.api.dto.FavoritoRes;
import com.tezoro.api.dto.FavoritoResultado;
import com.tezoro.api.service.FavoritoService;

import java.util.List;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/favoritos")
public class FavoritoController {

    private final FavoritoService favoritoService;

    public FavoritoController(FavoritoService favoritoService) {
        this.favoritoService = favoritoService;
    }

    @GetMapping
    public List<FavoritoRes> favoritos(Authentication authentication) {
        return favoritoService.listar(usuarioId(authentication));
    }

    @PostMapping
    public ResponseEntity<FavoritoCrearRes> agregar(
            @Valid @RequestBody FavoritoReq request,
            Authentication authentication) {
        FavoritoResultado resultado = favoritoService.agregar(
                usuarioId(authentication),
                request.viajeId());
        HttpStatus estado = resultado.creado() ? HttpStatus.CREATED : HttpStatus.OK;
        return ResponseEntity.status(estado).body(resultado.favorito());
    }

    @DeleteMapping("/{viajeId}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long viajeId,
            Authentication authentication) {
        favoritoService.eliminar(usuarioId(authentication), viajeId);
        return ResponseEntity.noContent().build();
    }

    private Long usuarioId(Authentication authentication) {
        return (Long) authentication.getPrincipal();
    }
}
