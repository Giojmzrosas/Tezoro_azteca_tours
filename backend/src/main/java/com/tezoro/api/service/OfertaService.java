package com.tezoro.api.service;

import com.tezoro.api.dto.OfertaRes;
import com.tezoro.api.entity.Oferta;
import com.tezoro.api.repository.OfertaRepository;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;

@Service
public class OfertaService {

    private static final BigDecimal CIEN = BigDecimal.valueOf(100);

    private final OfertaRepository ofertas;

    public OfertaService(OfertaRepository ofertas) {
        this.ofertas = ofertas;
    }

    public List<OfertaRes> listar(String destino, LocalDate fecha) {
        String destinoLimpio = limpiar(destino);
        LocalDate vigenciaMinima = obtenerVigenciaMinima(fecha);
        List<Oferta> encontradas;
        if (destinoLimpio == null) {
            encontradas = ofertas
                    .findByVigenciaHastaGreaterThanEqualOrderByVigenciaHastaAscIdAsc(
                            vigenciaMinima);
        } else {
            encontradas = ofertas.buscarDestinoDesde(
                    destinoLimpio,
                    vigenciaMinima);
        }
        return encontradas.stream()
                .map(this::convertir)
                .toList();
    }

    private LocalDate obtenerVigenciaMinima(LocalDate fecha) {
        LocalDate hoy = LocalDate.now();
        if (fecha != null && fecha.isAfter(hoy)) {
            return fecha;
        }
        return hoy;
    }

    private OfertaRes convertir(Oferta oferta) {
        return new OfertaRes(
                oferta.id,
                oferta.nombre,
                oferta.precioOriginal,
                oferta.precioOferta,
                calcularDescuento(oferta),
                oferta.imagenUrl,
                oferta.vigenciaHasta,
                oferta.viajeId);
    }

    private int calcularDescuento(Oferta oferta) {
        BigDecimal proporcion = oferta.precioOferta.divide(
                oferta.precioOriginal,
                8,
                RoundingMode.HALF_UP);
        return BigDecimal.ONE
                .subtract(proporcion)
                .multiply(CIEN)
                .setScale(0, RoundingMode.HALF_UP)
                .intValue();
    }

    private String limpiar(String valor) {
        if (valor == null || valor.isBlank()) {
            return null;
        }
        return valor.trim();
    }
}
