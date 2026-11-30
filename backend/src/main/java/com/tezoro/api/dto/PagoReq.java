package com.tezoro.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record PagoReq(
        @NotNull Long carritoId,
        @NotBlank(message = "Token de pago invalido")
        @Pattern(
                regexp = "^tok_[A-Za-z0-9_-]{8,100}$",
                message = "Token de pago invalido")
        String paymentToken) {
}
