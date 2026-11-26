package com.tezoro.api.service;

import com.tezoro.api.entity.Viaje;
import com.tezoro.api.repository.ViajeRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ViajeService {

    private final ViajeRepository viajes;

    public ViajeService(ViajeRepository viajes) {
        this.viajes = viajes;
    }

    public List<Viaje> listarDisponibles() {
        return viajes.findByAsientosDisponiblesGreaterThanOrderByFechaSalida(0);
    }
}
