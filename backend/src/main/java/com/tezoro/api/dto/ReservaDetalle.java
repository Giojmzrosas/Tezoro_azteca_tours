package com.tezoro.api.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ReservaDetalle(
        Long id,
        int asientos,
        String origen,
        String destino,
        LocalDateTime fechaSalida,
        BigDecimal precio,
        Long viajeId,
        String nombre,
        String imagenUrl) {
}
