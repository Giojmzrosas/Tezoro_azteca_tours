package com.tezoro.api.dto;

import java.math.BigDecimal;

public record AlojamientoRes(
        Long id,
        String nombre,
        String destino,
        BigDecimal precioNoche,
        Boolean disponibilidad,
        String imagenUrl,
        Long viajeId) {
}
