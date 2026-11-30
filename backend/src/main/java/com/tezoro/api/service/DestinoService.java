package com.tezoro.api.service;

import com.tezoro.api.dto.DestinoDestacadoRes;
import com.tezoro.api.repository.DestinoRepository;

import java.util.List;

import org.springframework.stereotype.Service;

@Service
public class DestinoService {

    private final DestinoRepository destinos;

    public DestinoService(DestinoRepository destinos) {
        this.destinos = destinos;
    }

    public List<DestinoDestacadoRes> listarDestacados() {
        return destinos.findByDestacadoTrueOrderById()
                .stream()
                .map(destino -> new DestinoDestacadoRes(
                        destino.id,
                        destino.nombre,
                        destino.imagenUrl,
                        destino.precio,
                        destino.descripcion,
                        destino.viajeId))
                .toList();
    }
}
