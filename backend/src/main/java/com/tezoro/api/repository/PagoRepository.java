package com.tezoro.api.repository;

import com.tezoro.api.entity.Pago;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PagoRepository extends JpaRepository<Pago, Long> {

    Optional<Pago> findByIdAndUsuarioId(Long id, Long usuarioId);

    boolean existsByReferencia(String referencia);
}
