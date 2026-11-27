package com.tezoro.api.controller;

import com.tezoro.api.dto.AcercaRes;
import com.tezoro.api.service.AcercaService;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class AcercaController {

    private final AcercaService acercaService;

    public AcercaController(AcercaService acercaService) {
        this.acercaService = acercaService;
    }

    @GetMapping("/acerca")
    public AcercaRes acerca() {
        return acercaService.obtener();
    }
}
