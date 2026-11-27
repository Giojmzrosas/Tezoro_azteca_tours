package com.tezoro.api.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ViajeListaRes(
        Long id,
        String origen,
        String destino,
        LocalDateTime fechaSalida,
        BigDecimal precio,
        Integer asientosDisponibles) {
}
