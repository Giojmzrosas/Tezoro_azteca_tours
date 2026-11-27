package com.tezoro.api.repository;

import com.tezoro.api.entity.Favorito;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

public interface FavoritoRepository extends JpaRepository<Favorito, Long> {

    List<Favorito> findByUsuarioIdOrderById(Long usuarioId);

    Optional<Favorito> findByUsuarioIdAndViajeId(Long usuarioId, Long viajeId);

    @Transactional
    void deleteByUsuarioIdAndViajeId(Long usuarioId, Long viajeId);
}
