package com.tezoro.api.dto;

import jakarta.validation.constraints.NotNull;

public record FavoritoReq(@NotNull Long viajeId) {
}
