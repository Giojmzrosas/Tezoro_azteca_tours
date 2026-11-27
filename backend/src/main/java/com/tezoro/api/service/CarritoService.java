package com.tezoro.api.service;

import com.tezoro.api.dto.CarritoItemRes;
import com.tezoro.api.dto.CarritoRes;
import com.tezoro.api.entity.Carrito;
import com.tezoro.api.entity.CarritoItem;
import com.tezoro.api.entity.Viaje;
import com.tezoro.api.enums.EstadoCarrito;
import com.tezoro.api.repository.CarritoItemRepository;
import com.tezoro.api.repository.CarritoRepository;
import com.tezoro.api.repository.UsuarioRepository;
import com.tezoro.api.repository.ViajeRepository;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CarritoService {

    private final CarritoRepository carritos;
    private final CarritoItemRepository items;
    private final UsuarioRepository usuarios;
    private final ViajeRepository viajes;

    public CarritoService(
            CarritoRepository carritos,
            CarritoItemRepository items,
            UsuarioRepository usuarios,
            ViajeRepository viajes) {
        this.carritos = carritos;
        this.items = items;
        this.usuarios = usuarios;
        this.viajes = viajes;
    }

    @Transactional
    public CarritoRes obtener(Long usuarioId) {
        Carrito carrito = obtenerOCrearAbierto(usuarioId);
        List<CarritoItemRes> respuestas = items.findByCarritoIdOrderById(carrito.id)
                .stream()
                .map(this::convertir)
                .toList();
        BigDecimal total = respuestas.stream()
                .map(CarritoItemRes::subtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return new CarritoRes(carrito.id, respuestas, total);
    }

    @Transactional
    public CarritoItemRes agregar(Long usuarioId, Long viajeId, int adultos) {
        Viaje viaje = obtenerViaje(viajeId);
        Carrito carrito = obtenerOCrearAbierto(usuarioId);
        CarritoItem item = items.findByCarritoIdAndViajeId(carrito.id, viaje.id)
                .orElseGet(() -> crearItem(carrito.id, viaje.id));
        item.adultos += adultos;
        return convertir(items.save(item));
    }

    @Transactional
    public CarritoItemRes actualizar(Long usuarioId, Long itemId, int adultos) {
        Carrito carrito = obtenerAbierto(usuarioId);
        CarritoItem item = items.findByIdAndCarritoId(itemId, carrito.id)
                .orElseThrow(this::itemNoEncontrado);
        item.adultos = adultos;
        return convertir(items.save(item));
    }

    @Transactional
    public void eliminar(Long usuarioId, Long itemId) {
        Carrito carrito = obtenerAbierto(usuarioId);
        CarritoItem item = items.findByIdAndCarritoId(itemId, carrito.id)
                .orElseThrow(this::itemNoEncontrado);
        items.delete(item);
    }

    private Carrito obtenerOCrearAbierto(Long usuarioId) {
        bloquearUsuario(usuarioId);
        return carritos.findFirstByUsuarioIdAndEstadoOrderByIdDesc(
                usuarioId,
                EstadoCarrito.ABIERTO)
                .orElseGet(() -> crearCarrito(usuarioId));
    }

    private Carrito obtenerAbierto(Long usuarioId) {
        bloquearUsuario(usuarioId);
        return carritos.findFirstByUsuarioIdAndEstadoOrderByIdDesc(
                usuarioId,
                EstadoCarrito.ABIERTO)
                .orElseThrow(this::itemNoEncontrado);
    }

    private Carrito crearCarrito(Long usuarioId) {
        Carrito carrito = new Carrito();
        carrito.usuarioId = usuarioId;
        return carritos.save(carrito);
    }

    private CarritoItem crearItem(Long carritoId, Long viajeId) {
        CarritoItem item = new CarritoItem();
        item.carritoId = carritoId;
        item.viajeId = viajeId;
        item.adultos = 0;
        return item;
    }

    private CarritoItemRes convertir(CarritoItem item) {
        Viaje viaje = obtenerViaje(item.viajeId);
        BigDecimal subtotal = viaje.precio.multiply(BigDecimal.valueOf(item.adultos));
        return new CarritoItemRes(
                item.id,
                item.viajeId,
                item.adultos,
                viaje.precio,
                subtotal);
    }

    private Viaje obtenerViaje(Long viajeId) {
        return viajes.findById(viajeId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Viaje no encontrado"));
    }

    private void bloquearUsuario(Long usuarioId) {
        usuarios.findByIdForUpdate(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuario no encontrado"));
    }

    private ResponseStatusException itemNoEncontrado() {
        return new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Item de carrito no encontrado");
    }
}
