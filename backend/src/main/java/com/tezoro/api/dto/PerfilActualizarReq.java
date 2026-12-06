package com.tezoro.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PerfilActualizarReq(
        @NotBlank @Size(max = 100) String nombre,
        @NotBlank @Email @Size(max = 100) String email) {
    public PerfilActualizarReq {
        nombre = nombre == null ? null : nombre.trim();
        email = email == null ? null : email.trim();
    }
}
