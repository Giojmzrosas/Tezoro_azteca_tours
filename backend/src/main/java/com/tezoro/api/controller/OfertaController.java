package com.tezoro.api.controller;

import com.tezoro.api.dto.OfertaRes;
import com.tezoro.api.service.OfertaService;

import java.time.LocalDate;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class OfertaController {

    private final OfertaService ofertaService;

    public OfertaController(OfertaService ofertaService) {
        this.ofertaService = ofertaService;
    }

    @GetMapping("/ofertas")
    public List<OfertaRes> ofertas(
            @RequestParam(required = false) String destino,
            @RequestParam(required = false) LocalDate fecha,
            @RequestParam(required = false) String personas,
            @RequestParam(required = false) String tipo,
            @RequestParam(required = false) String mes,
            @RequestParam(required = false) String presupuesto) {
        return ofertaService.listar(destino, fecha, personas, tipo, mes, presupuesto);
    }
}
