package com.tezoro.api.repository;

import com.tezoro.api.entity.Paquete;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PaqueteRepository extends JpaRepository<Paquete, Long> {

    List<Paquete> findAllByOrderByFechaInicioAscIdAsc();

    List<Paquete> findByDestinoContainingIgnoreCaseOrderByFechaInicioAscIdAsc(
            String destino);

    List<Paquete> findByFechaFinGreaterThanEqualOrderByFechaInicioAscIdAsc(
            LocalDate fecha);

    @Query(
            "SELECT p FROM Paquete p "
                    + "WHERE LOWER(p.destino) LIKE LOWER(CONCAT('%', :destino, '%')) "
                    + "AND p.fechaFin >= :fecha "
                    + "ORDER BY p.fechaInicio, p.id")
    List<Paquete> buscarDestinoDesde(
            @Param("destino") String destino,
            @Param("fecha") LocalDate fecha);
}
