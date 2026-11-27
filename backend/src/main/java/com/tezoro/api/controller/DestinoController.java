package com.tezoro.api.controller;

import com.tezoro.api.dto.DestinoDestacadoRes;
import com.tezoro.api.service.DestinoService;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class DestinoController {

    private final DestinoService destinoService;

    public DestinoController(DestinoService destinoService) {
        this.destinoService = destinoService;
    }

    @GetMapping("/destinos-destacados")
    public List<DestinoDestacadoRes> destacados() {
        return destinoService.listarDestacados();
    }
}
