package com.tezoro.api.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record CarritoReq(@NotNull Long viajeId, @Min(1) int adultos) {
}
