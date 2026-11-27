package com.tezoro.api.dto;

import java.math.BigDecimal;

public record ViajeDetalleRes(
        Long id,
        String titulo,
        String nombre,
        String hospedaje,
        String fechas,
        String transporte,
        String tiempos,
        BigDecimal precio,
        BigDecimal precioAnterior,
        String imagenUrl) {
}
