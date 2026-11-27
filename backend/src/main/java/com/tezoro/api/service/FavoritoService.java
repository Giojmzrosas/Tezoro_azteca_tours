package com.tezoro.api.service;

import com.tezoro.api.dto.FavoritoCrearRes;
import com.tezoro.api.dto.FavoritoRes;
import com.tezoro.api.dto.FavoritoResultado;
import com.tezoro.api.entity.Favorito;
import com.tezoro.api.entity.Viaje;
import com.tezoro.api.repository.FavoritoRepository;
import com.tezoro.api.repository.UsuarioRepository;
import com.tezoro.api.repository.ViajeRepository;

import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class FavoritoService {

    private final FavoritoRepository favoritos;
    private final UsuarioRepository usuarios;
    private final ViajeRepository viajes;

    public FavoritoService(
            FavoritoRepository favoritos,
            UsuarioRepository usuarios,
            ViajeRepository viajes) {
        this.favoritos = favoritos;
        this.usuarios = usuarios;
        this.viajes = viajes;
    }

    public List<FavoritoRes> listar(Long usuarioId) {
        return favoritos.findByUsuarioIdOrderById(usuarioId)
                .stream()
                .map(this::convertir)
                .toList();
    }

    @Transactional
    public FavoritoResultado agregar(Long usuarioId, Long viajeId) {
        Viaje viaje = viajes.findById(viajeId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Viaje no encontrado"));
        bloquearUsuario(usuarioId);
        Optional<Favorito> existente = favoritos.findByUsuarioIdAndViajeId(
                usuarioId,
                viaje.id);
        if (existente.isPresent()) {
            Favorito favorito = existente.get();
            return new FavoritoResultado(
                    new FavoritoCrearRes(favorito.id, favorito.viajeId),
                    false);
        }

        Favorito favorito = new Favorito();
        favorito.usuarioId = usuarioId;
        favorito.viajeId = viaje.id;
        favorito = favoritos.save(favorito);
        return new FavoritoResultado(
                new FavoritoCrearRes(favorito.id, favorito.viajeId),
                true);
    }

    @Transactional
    public void eliminar(Long usuarioId, Long viajeId) {
        bloquearUsuario(usuarioId);
        favoritos.deleteByUsuarioIdAndViajeId(usuarioId, viajeId);
    }

    private void bloquearUsuario(Long usuarioId) {
        usuarios.findByIdForUpdate(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuario no encontrado"));
    }

    private FavoritoRes convertir(Favorito favorito) {
        Viaje viaje = viajes.findById(favorito.viajeId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Viaje no encontrado"));
        String nombre = viaje.nombre == null ? viaje.destino : viaje.nombre;
        return new FavoritoRes(
                favorito.id,
                favorito.viajeId,
                nombre,
                viaje.precio,
                viaje.imagenUrl);
    }
}
