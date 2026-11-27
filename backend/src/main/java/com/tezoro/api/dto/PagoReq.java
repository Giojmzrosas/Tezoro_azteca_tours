package com.tezoro.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record PagoReq(@NotNull Long carritoId, @NotBlank String paymentToken) {
}
