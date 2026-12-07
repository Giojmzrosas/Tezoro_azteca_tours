package com.tezoro.api.service;

import com.tezoro.api.dto.ViajeDetalleRes;
import com.tezoro.api.dto.ViajeListaRes;
import com.tezoro.api.entity.Viaje;
import com.tezoro.api.repository.ViajeRepository;

import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ViajeService {

    private static final Locale ESPANOL = Locale.forLanguageTag("es-MX");
    private static final DateTimeFormatter DIA_MES = DateTimeFormatter.ofPattern(
            "dd MMM",
            ESPANOL);
    private static final DateTimeFormatter DIA_MES_ANO = DateTimeFormatter.ofPattern(
            "dd MMM yyyy",
            ESPANOL);

    private final ViajeRepository viajes;

    public ViajeService(ViajeRepository viajes) {
        this.viajes = viajes;
    }

    public List<ViajeListaRes> listarDisponibles(
            String tipoValor,
            String mesValor,
            String personasValor,
            String presupuestoValor) {
        String tipo = FiltrosBusqueda.tipo(tipoValor);
        Integer mes = FiltrosBusqueda.mes(mesValor);
        Integer personas = FiltrosBusqueda.personas(personasValor);
        BigDecimal presupuesto = FiltrosBusqueda.presupuesto(presupuestoValor);
        return viajes.findByAsientosDisponiblesGreaterThanOrderByFechaSalida(0)
                .stream()
                .filter(viaje -> FiltrosBusqueda.coincide(viaje, tipo, mes, personas))
                .filter(viaje -> presupuesto == null || viaje.precio != null
                        && viaje.precio.compareTo(presupuesto) <= 0)
                .map(viaje -> new ViajeListaRes(
                        viaje.id,
                        viaje.origen,
                        viaje.destino,
                        viaje.fechaSalida,
                        viaje.precio,
                        viaje.asientosDisponibles))
                .toList();
    }

    public ViajeDetalleRes obtener(Long id) {
        Viaje viaje = viajes.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Viaje no encontrado"));
        return new ViajeDetalleRes(
                viaje.id,
                viaje.titulo,
                viaje.nombre,
                viaje.hospedaje,
                formatearFechas(viaje),
                viaje.transporte,
                viaje.tiempos,
                viaje.precio,
                viaje.precioAnterior,
                viaje.imagenUrl);
    }

    private String formatearFechas(Viaje viaje) {
        if (viaje.fechaSalida == null || viaje.fechaRegreso == null) {
            return null;
        }
        String salida = capitalizar(viaje.fechaSalida.format(DIA_MES));
        String regreso = capitalizar(viaje.fechaRegreso.format(DIA_MES_ANO));
        long noches = ChronoUnit.DAYS.between(
                viaje.fechaSalida.toLocalDate(),
                viaje.fechaRegreso.toLocalDate());
        return salida + " - " + regreso + " (" + noches + " noches)";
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
