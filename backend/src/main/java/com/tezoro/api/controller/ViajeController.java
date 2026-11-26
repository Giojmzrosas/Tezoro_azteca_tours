package com.tezoro.api.controller;

import com.tezoro.api.entity.Viaje;
import com.tezoro.api.service.ViajeService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ViajeController {

    private final ViajeService viajeService;

    public ViajeController(ViajeService viajeService) {
        this.viajeService = viajeService;
    }

    @GetMapping("/viajes")
    public List<Viaje> viajes() {
        return viajeService.listarDisponibles();
    }
}
