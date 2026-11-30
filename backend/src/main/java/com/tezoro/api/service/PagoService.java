package com.tezoro.api.service;

import com.tezoro.api.dto.PagoRes;
import com.tezoro.api.entity.Carrito;
import com.tezoro.api.entity.CarritoItem;
import com.tezoro.api.entity.Pago;
import com.tezoro.api.entity.Reserva;
import com.tezoro.api.entity.Viaje;
import com.tezoro.api.enums.EstadoCarrito;
import com.tezoro.api.enums.EstadoPago;
import com.tezoro.api.repository.CarritoItemRepository;
import com.tezoro.api.repository.CarritoRepository;
import com.tezoro.api.repository.PagoRepository;
import com.tezoro.api.repository.ReservaRepository;
import com.tezoro.api.repository.UsuarioRepository;
import com.tezoro.api.repository.ViajeRepository;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PagoService {

    private static final String CARACTERES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final PagoRepository pagos;
    private final CarritoRepository carritos;
    private final CarritoItemRepository items;
    private final ViajeRepository viajes;
    private final ReservaRepository reservas;
    private final UsuarioRepository usuarios;

    public PagoService(
            PagoRepository pagos,
            CarritoRepository carritos,
            CarritoItemRepository items,
            ViajeRepository viajes,
            ReservaRepository reservas,
            UsuarioRepository usuarios) {
        this.pagos = pagos;
        this.carritos = carritos;
        this.items = items;
        this.viajes = viajes;
        this.reservas = reservas;
        this.usuarios = usuarios;
    }

    @Transactional
    public PagoRes pagar(Long usuarioId, Long carritoId) {
        bloquearUsuario(usuarioId);
        Carrito carrito = carritos.findByIdAndUsuarioIdForUpdate(carritoId, usuarioId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Carrito no encontrado"));
        if (carrito.estado != EstadoCarrito.ABIERTO) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El carrito no esta abierto");
        }

        List<CarritoItem> elementos = items.findByCarritoIdOrderById(carrito.id);
        if (elementos.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El carrito no tiene items");
        }

        Map<Long, Viaje> viajesPorId = cargarViajes(elementos);
        BigDecimal total = BigDecimal.ZERO;
        for (CarritoItem item : elementos) {
            Viaje viaje = obtenerViaje(viajesPorId, item.viajeId);
            int actualizados = viajes.descontar(item.viajeId, item.adultos);
            if (actualizados == 0) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Sin asientos suficientes");
            }
            total = total.add(viaje.precio.multiply(BigDecimal.valueOf(item.adultos)));
            crearReserva(usuarioId, item);
        }

        carrito.estado = EstadoCarrito.PAGADO;
        carritos.save(carrito);

        Pago pago = new Pago();
        pago.usuarioId = usuarioId;
        pago.carritoId = carrito.id;
        pago.estado = EstadoPago.APROBADO;
        pago.referencia = generarReferencia();
        pago.total = total;
        pago.fecha = LocalDateTime.now();
        return convertir(pagos.save(pago));
    }

    public PagoRes obtener(Long usuarioId, Long pagoId) {
        Pago pago = pagos.findByIdAndUsuarioId(pagoId, usuarioId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Pago no encontrado"));
        return convertir(pago);
    }

    private Map<Long, Viaje> cargarViajes(List<CarritoItem> elementos) {
        List<Long> viajeIds = elementos.stream()
                .map(item -> item.viajeId)
                .distinct()
                .toList();
        Map<Long, Viaje> viajesPorId = new HashMap<>();
        viajes.findAllById(viajeIds)
                .forEach(viaje -> viajesPorId.put(viaje.id, viaje));
        return viajesPorId;
    }

    private Viaje obtenerViaje(Map<Long, Viaje> viajesPorId, Long viajeId) {
        Viaje viaje = viajesPorId.get(viajeId);
        if (viaje == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Viaje no encontrado");
        }
        return viaje;
    }

    private void bloquearUsuario(Long usuarioId) {
        usuarios.findByIdForUpdate(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuario no encontrado"));
    }

    private void crearReserva(Long usuarioId, CarritoItem item) {
        Reserva reserva = new Reserva();
        reserva.usuarioId = usuarioId;
        reserva.viajeId = item.viajeId;
        reserva.asientos = item.adultos;
        reservas.save(reserva);
    }

    private String generarReferencia() {
        String referencia;
        do {
            StringBuilder codigo = new StringBuilder("TAT-");
            for (int indice = 0; indice < 8; indice++) {
                codigo.append(CARACTERES.charAt(RANDOM.nextInt(CARACTERES.length())));
            }
            referencia = codigo.toString();
        } while (pagos.existsByReferencia(referencia));
        return referencia;
    }

    private PagoRes convertir(Pago pago) {
        return new PagoRes(
                pago.id,
                pago.estado,
                pago.referencia,
                pago.total,
                pago.fecha);
    }
}
