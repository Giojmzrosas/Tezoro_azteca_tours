package com.tezoro.api.service;

import com.tezoro.api.dto.PaqueteRes;
import com.tezoro.api.entity.Paquete;
import com.tezoro.api.repository.PaqueteRepository;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Service;

@Service
public class PaqueteService {

    private static final Locale ESPANOL = Locale.forLanguageTag("es-MX");
    private static final DateTimeFormatter DIA_MES = DateTimeFormatter.ofPattern(
            "dd MMM",
            ESPANOL);
    private static final DateTimeFormatter DIA_MES_ANO = DateTimeFormatter.ofPattern(
            "dd MMM yyyy",
            ESPANOL);

    private final PaqueteRepository paquetes;

    public PaqueteService(PaqueteRepository paquetes) {
        this.paquetes = paquetes;
    }

    public List<PaqueteRes> listar(String destino, LocalDate fecha, Integer personas) {
        String destinoLimpio = limpiar(destino);
        return buscar(destinoLimpio, fecha)
                .stream()
                .map(this::convertir)
                .toList();
    }

    private List<Paquete> buscar(String destino, LocalDate fecha) {
        if (destino != null && fecha != null) {
            return paquetes.buscarDestinoDesde(destino, fecha);
        }
        if (destino != null) {
            return paquetes.findByDestinoContainingIgnoreCaseOrderByFechaInicioAscIdAsc(
                    destino);
        }
        if (fecha != null) {
            return paquetes.findByFechaFinGreaterThanEqualOrderByFechaInicioAscIdAsc(fecha);
        }
        return paquetes.findAllByOrderByFechaInicioAscIdAsc();
    }

    private PaqueteRes convertir(Paquete paquete) {
        return new PaqueteRes(
                paquete.id,
                paquete.nombre,
                paquete.destino,
                formatearFechas(paquete.fechaInicio, paquete.fechaFin),
                paquete.precio,
                paquete.imagenUrl,
                separarIncluye(paquete.incluye));
    }

    private String formatearFechas(LocalDate inicio, LocalDate fin) {
        if (inicio == null && fin == null) {
            return null;
        }
        if (inicio == null) {
            return capitalizar(fin.format(DIA_MES_ANO));
        }
        if (fin == null) {
            return capitalizar(inicio.format(DIA_MES_ANO));
        }
        String fechaInicio = capitalizar(inicio.format(DIA_MES));
        String fechaFin = capitalizar(fin.format(DIA_MES_ANO));
        return fechaInicio + " - " + fechaFin;
    }

    private List<String> separarIncluye(String incluye) {
        if (incluye == null || incluye.isBlank()) {
            return List.of();
        }
        return Arrays.stream(incluye.split(";"))
                .map(String::trim)
                .filter(elemento -> !elemento.isEmpty())
                .toList();
    }

    private String limpiar(String valor) {
        if (valor == null || valor.isBlank()) {
            return null;
        }
        return valor.trim();
    }

    private String capitalizar(String valor) {
        int separador = valor.indexOf(' ');
        if (separador < 0 || separador + 1 >= valor.length()) {
            return valor;
        }
        int inicioMes = separador + 1;
        return valor.substring(0, inicioMes)
                + Character.toUpperCase(valor.charAt(inicioMes))
                + valor.substring(inicioMes + 1);
    }
}
