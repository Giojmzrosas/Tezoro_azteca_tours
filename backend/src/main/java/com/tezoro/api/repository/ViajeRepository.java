package com.tezoro.api.repository;

import com.tezoro.api.entity.Viaje;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface ViajeRepository extends JpaRepository<Viaje, Long> {

    List<Viaje> findByAsientosDisponiblesGreaterThanOrderByFechaSalida(Integer n);

    @Modifying
    @Transactional
    @Query(
            "UPDATE Viaje v SET v.asientosDisponibles = "
                    + "v.asientosDisponibles - :n "
                    + "WHERE v.id = :id "
                    + "AND v.asientosDisponibles >= :n")
    int descontar(@Param("id") Long id, @Param("n") int n);
}
