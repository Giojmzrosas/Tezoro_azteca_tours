package com.tezoro.api.service;

import com.tezoro.api.dto.OfertaRes;
import com.tezoro.api.entity.Oferta;
import com.tezoro.api.entity.Viaje;
import com.tezoro.api.repository.OfertaRepository;
import com.tezoro.api.repository.ViajeRepository;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

@Service
public class OfertaService {

    private static final BigDecimal CIEN = BigDecimal.valueOf(100);

    private final OfertaRepository ofertas;
    private final ViajeRepository viajes;

    public OfertaService(OfertaRepository ofertas, ViajeRepository viajes) {
        this.ofertas = ofertas;
        this.viajes = viajes;
    }

    public List<OfertaRes> listar(
            String destino, LocalDate fecha, String personasValor, String tipoValor,
            String mesValor, String presupuestoValor) {
        String tipo = FiltrosBusqueda.tipo(tipoValor);
        Integer mes = FiltrosBusqueda.mes(mesValor);
        Integer personas = FiltrosBusqueda.personas(personasValor);
        BigDecimal presupuesto = FiltrosBusqueda.presupuesto(presupuestoValor);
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
        if (tipo != null || mes != null || personas != null) {
            encontradas = filtrarPorViaje(encontradas, tipo, mes, personas);
        }
        return encontradas.stream()
                .filter(oferta -> presupuesto == null || oferta.precioOferta != null
                        && oferta.precioOferta.compareTo(presupuesto) <= 0)
                .map(this::convertir)
                .toList();
    }

    private List<Oferta> filtrarPorViaje(
            List<Oferta> encontradas, String tipo, Integer mes, Integer personas) {
        List<Long> ids = encontradas.stream()
                .map(oferta -> oferta.viajeId)
                .filter(id -> id != null)
                .distinct()
                .toList();
        Map<Long, Viaje> viajesPorId = new HashMap<>();
        viajes.findAllById(ids).forEach(viaje -> viajesPorId.put(viaje.id, viaje));
        return encontradas.stream()
                .filter(oferta -> oferta.viajeId != null)
                .filter(oferta -> FiltrosBusqueda.coincide(
                        viajesPorId.get(oferta.viajeId), tipo, mes, personas))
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
