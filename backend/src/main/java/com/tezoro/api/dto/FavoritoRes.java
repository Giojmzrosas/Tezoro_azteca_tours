package com.tezoro.api.dto;

import java.math.BigDecimal;

public record FavoritoRes(
        Long id,
        Long viajeId,
        String nombre,
        BigDecimal precio,
        String imagenUrl) {
}
