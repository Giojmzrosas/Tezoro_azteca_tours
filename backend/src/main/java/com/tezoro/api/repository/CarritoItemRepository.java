package com.tezoro.api.repository;

import com.tezoro.api.entity.CarritoItem;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CarritoItemRepository extends JpaRepository<CarritoItem, Long> {

    List<CarritoItem> findByCarritoIdOrderById(Long carritoId);

    Optional<CarritoItem> findByCarritoIdAndViajeId(Long carritoId, Long viajeId);

    Optional<CarritoItem> findByIdAndCarritoId(Long id, Long carritoId);
}
