package com.tezoro.api.service;

import com.tezoro.api.dto.ReservaDetalle;
import com.tezoro.api.dto.ReservaReq;
import com.tezoro.api.entity.Reserva;
import com.tezoro.api.entity.Viaje;
import com.tezoro.api.repository.ReservaRepository;
import com.tezoro.api.repository.ViajeRepository;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ReservaService {

    private final ViajeRepository viajes;
    private final ReservaRepository reservas;

    public ReservaService(ViajeRepository viajes, ReservaRepository reservas) {
        this.viajes = viajes;
        this.reservas = reservas;
    }

    @Transactional
    public Reserva reservar(Long usuarioId, ReservaReq request) {
        int actualizados = viajes.descontar(request.viajeId(), request.asientos());
        if (actualizados == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Sin asientos suficientes");
        }

        Reserva reserva = new Reserva();
        reserva.usuarioId = usuarioId;
        reserva.viajeId = request.viajeId();
        reserva.asientos = request.asientos();
        return reservas.save(reserva);
    }

    public List<ReservaDetalle> listarDeUsuario(Long usuarioId) {
        return reservas.findByUsuarioIdOrderByCreadaEnDesc(usuarioId).stream()
                .map(reserva -> {
                    Viaje viaje = viajes.findById(reserva.viajeId).orElseThrow();
                    return new ReservaDetalle(
                            reserva.id,
                            reserva.asientos,
                            viaje.origen,
                            viaje.destino,
                            viaje.fechaSalida,
                            viaje.precio);
                })
                .toList();
    }
}
