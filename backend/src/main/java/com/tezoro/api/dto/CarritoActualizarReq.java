package com.tezoro.api.dto;

import jakarta.validation.constraints.Min;

public record CarritoActualizarReq(@Min(1) int adultos) {
}
