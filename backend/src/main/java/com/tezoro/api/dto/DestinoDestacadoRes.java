package com.tezoro.api.dto;

import java.math.BigDecimal;

public record DestinoDestacadoRes(
        Long id,
        String nombre,
        String imagenUrl,
        BigDecimal precio,
        String descripcion,
        Long viajeId) {
}
