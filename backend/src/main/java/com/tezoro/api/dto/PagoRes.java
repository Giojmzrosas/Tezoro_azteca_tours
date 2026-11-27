package com.tezoro.api.dto;

import com.tezoro.api.enums.EstadoPago;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PagoRes(
        Long id,
        EstadoPago estado,
        String referencia,
        BigDecimal total,
        LocalDateTime fecha) {
}
