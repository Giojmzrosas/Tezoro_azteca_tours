package com.tezoro.api.controller;

import com.tezoro.api.dto.ViajeDetalleRes;
import com.tezoro.api.dto.ViajeListaRes;
import com.tezoro.api.service.ViajeService;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ViajeController {

    private final ViajeService viajeService;

    public ViajeController(ViajeService viajeService) {
        this.viajeService = viajeService;
    }

    @GetMapping("/viajes")
    public List<ViajeListaRes> viajes(
            @RequestParam(required = false) String tipo,
            @RequestParam(required = false) String mes,
            @RequestParam(required = false) String personas,
            @RequestParam(required = false) String presupuesto) {
        return viajeService.listarDisponibles(tipo, mes, personas, presupuesto);
    }

    @GetMapping("/viajes/{id}")
    public ViajeDetalleRes viaje(@PathVariable Long id) {
        return viajeService.obtener(id);
    }
}
