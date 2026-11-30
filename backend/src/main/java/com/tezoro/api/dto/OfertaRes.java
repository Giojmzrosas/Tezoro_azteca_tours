package com.tezoro.api.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record OfertaRes(
        Long id,
        String nombre,
        BigDecimal precioOriginal,
        BigDecimal precioOferta,
        Integer descuento,
        String imagenUrl,
        LocalDate vigencia,
        Long viajeId) {
}
