package com.tezoro.api.dto;

import java.math.BigDecimal;

public record CarritoItemRes(
        Long id,
        Long viajeId,
        Integer adultos,
        BigDecimal precio,
        BigDecimal subtotal) {
}
