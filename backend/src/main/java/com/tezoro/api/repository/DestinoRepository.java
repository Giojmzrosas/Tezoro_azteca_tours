package com.tezoro.api.repository;

import com.tezoro.api.entity.Destino;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface DestinoRepository extends JpaRepository<Destino, Long> {

    List<Destino> findByDestacadoTrueOrderById();
}
