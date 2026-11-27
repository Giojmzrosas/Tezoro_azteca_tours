package com.tezoro.api.repository;

import com.tezoro.api.entity.Carrito;
import com.tezoro.api.enums.EstadoCarrito;

import java.util.Optional;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CarritoRepository extends JpaRepository<Carrito, Long> {

    Optional<Carrito> findFirstByUsuarioIdAndEstadoOrderByIdDesc(
            Long usuarioId,
            EstadoCarrito estado);

    Optional<Carrito> findByIdAndUsuarioId(Long id, Long usuarioId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query(
            "SELECT c FROM Carrito c "
                    + "WHERE c.id = :id AND c.usuarioId = :usuarioId")
    Optional<Carrito> findByIdAndUsuarioIdForUpdate(
            @Param("id") Long id,
            @Param("usuarioId") Long usuarioId);
}
