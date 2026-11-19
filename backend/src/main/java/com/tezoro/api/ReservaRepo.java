package com.tezoro.api;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReservaRepo extends JpaRepository<Reserva, Long> {

    List<Reserva> findByUsuarioIdOrderByCreadaEnDesc(Long usuarioId);
}
