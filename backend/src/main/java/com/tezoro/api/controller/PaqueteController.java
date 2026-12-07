package com.tezoro.api.controller;

import com.tezoro.api.dto.PaqueteRes;
import com.tezoro.api.service.PaqueteService;

import java.time.LocalDate;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class PaqueteController {

    private final PaqueteService paqueteService;

    public PaqueteController(PaqueteService paqueteService) {
        this.paqueteService = paqueteService;
    }

    @GetMapping("/paquetes")
    public List<PaqueteRes> paquetes(
            @RequestParam(required = false) String destino,
            @RequestParam(required = false) LocalDate fecha,
            @RequestParam(required = false) String personas,
            @RequestParam(required = false) String tipo,
            @RequestParam(required = false) String mes,
            @RequestParam(required = false) String presupuesto) {
        return paqueteService.listar(destino, fecha, personas, tipo, mes, presupuesto);
    }
}
