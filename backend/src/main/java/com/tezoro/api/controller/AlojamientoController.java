package com.tezoro.api.controller;

import com.tezoro.api.dto.AlojamientoRes;
import com.tezoro.api.service.AlojamientoService;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class AlojamientoController {

    private final AlojamientoService alojamientoService;

    public AlojamientoController(AlojamientoService alojamientoService) {
        this.alojamientoService = alojamientoService;
    }

    @GetMapping("/alojamientos")
    public List<AlojamientoRes> alojamientos(
            @RequestParam(required = false) String destino,
            @RequestParam(required = false) String mes,
            @RequestParam(required = false) String personas,
            @RequestParam(required = false) String tipo,
            @RequestParam(required = false) String presupuesto) {
        return alojamientoService.listar(destino, mes, personas, tipo, presupuesto);
    }
}
