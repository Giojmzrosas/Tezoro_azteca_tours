package com.tezoro.api.repository;

import com.tezoro.api.entity.Alojamiento;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface AlojamientoRepository extends JpaRepository<Alojamiento, Long> {

    List<Alojamiento> findAllByOrderById();

    List<Alojamiento> findByDestinoContainingIgnoreCaseOrderById(String destino);

    List<Alojamiento> findByCapacidadGreaterThanEqualOrderById(Integer personas);

    List<Alojamiento> findByDestinoContainingIgnoreCaseAndCapacidadGreaterThanEqualOrderById(
            String destino,
            Integer personas);
}
