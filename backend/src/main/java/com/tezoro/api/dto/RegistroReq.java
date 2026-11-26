package com.tezoro.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record RegistroReq(
        @NotBlank String nombre,
        @NotBlank @Email String email,
        @NotBlank String password) {
}
