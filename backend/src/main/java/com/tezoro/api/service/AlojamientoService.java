package com.tezoro.api.service;

import com.tezoro.api.dto.AlojamientoRes;
import com.tezoro.api.entity.Alojamiento;
import com.tezoro.api.repository.AlojamientoRepository;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;

@Service
public class AlojamientoService {

    private final AlojamientoRepository alojamientos;

    public AlojamientoService(AlojamientoRepository alojamientos) {
        this.alojamientos = alojamientos;
    }

    public List<AlojamientoRes> listar(
            String destino,
            String mes,
            String personasValor,
            String tipoValor,
            String presupuestoValor) {
        String tipo = FiltrosBusqueda.tipo(tipoValor);
        FiltrosBusqueda.mes(mes);
        Integer personas = FiltrosBusqueda.personas(personasValor);
        BigDecimal presupuesto = FiltrosBusqueda.presupuesto(presupuestoValor);
        String destinoLimpio = limpiar(destino);
        return buscar(destinoLimpio, personas)
                .stream()
                .filter(alojamiento -> tipo == null || tipo.equals(alojamiento.tipo))
                .filter(alojamiento -> presupuesto == null || alojamiento.precioNoche != null
                        && alojamiento.precioNoche.compareTo(presupuesto) <= 0)
                .map(alojamiento -> new AlojamientoRes(
                        alojamiento.id,
                        alojamiento.nombre,
                        alojamiento.destino,
                        alojamiento.precioNoche,
                        alojamiento.disponible,
                        alojamiento.imagenUrl,
                        alojamiento.viajeId))
                .toList();
    }

    private List<Alojamiento> buscar(String destino, Integer personas) {
        if (destino != null && personas != null) {
            return alojamientos
                    .findByDestinoContainingIgnoreCaseAndCapacidadGreaterThanEqualOrderById(
                            destino,
                            personas);
        }
        if (destino != null) {
            return alojamientos.findByDestinoContainingIgnoreCaseOrderById(destino);
        }
        if (personas != null) {
            return alojamientos.findByCapacidadGreaterThanEqualOrderById(personas);
        }
        return alojamientos.findAllByOrderById();
    }

    private String limpiar(String valor) {
        if (valor == null || valor.isBlank()) {
            return null;
        }
        return valor.trim();
    }
}
