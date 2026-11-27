package com.tezoro.api.repository;

import com.tezoro.api.entity.Oferta;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OfertaRepository extends JpaRepository<Oferta, Long> {

    List<Oferta> findByVigenciaHastaGreaterThanEqualOrderByVigenciaHastaAscIdAsc(
            LocalDate vigencia);

    @Query(
            "SELECT o FROM Oferta o "
                    + "WHERE LOWER(o.destino) LIKE LOWER(CONCAT('%', :destino, '%')) "
                    + "AND o.vigenciaHasta >= :vigencia "
                    + "ORDER BY o.vigenciaHasta, o.id")
    List<Oferta> buscarDestinoDesde(
            @Param("destino") String destino,
            @Param("vigencia") LocalDate vigencia);
}
