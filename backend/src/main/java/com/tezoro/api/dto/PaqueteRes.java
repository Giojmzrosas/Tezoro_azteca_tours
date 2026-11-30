package com.tezoro.api.dto;

import java.math.BigDecimal;
import java.util.List;

public record PaqueteRes(
        Long id,
        String nombre,
        String destino,
        String fechas,
        BigDecimal precio,
        String imagenUrl,
        List<String> incluye,
        Long viajeId) {
}
