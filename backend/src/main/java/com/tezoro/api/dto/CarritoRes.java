package com.tezoro.api.dto;

import java.math.BigDecimal;
import java.util.List;

public record CarritoRes(Long id, List<CarritoItemRes> items, BigDecimal total) {
}
