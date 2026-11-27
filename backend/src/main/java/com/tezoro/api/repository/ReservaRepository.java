package com.tezoro.api.repository;

import com.tezoro.api.entity.Reserva;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ReservaRepository extends JpaRepository<Reserva, Long> {

    List<Reserva> findByUsuarioIdOrderByCreadaEnDesc(Long usuarioId);
}
