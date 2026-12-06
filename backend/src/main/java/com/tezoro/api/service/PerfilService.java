package com.tezoro.api.service;

import com.tezoro.api.dto.PerfilActualizarReq;
import com.tezoro.api.dto.PerfilPasswordReq;
import com.tezoro.api.dto.PerfilRes;
import com.tezoro.api.entity.Usuario;
import com.tezoro.api.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PerfilService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder passwordEncoder;

    public PerfilService(UsuarioRepository usuarios, PasswordEncoder passwordEncoder) {
        this.usuarios = usuarios;
        this.passwordEncoder = passwordEncoder;
    }

    public PerfilRes obtener(Long usuarioId) {
        return convertir(buscar(usuarioId));
    }

    @Transactional
    public PerfilRes actualizar(Long usuarioId, PerfilActualizarReq request) {
        Usuario usuario = usuarios.findByIdForUpdate(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Usuario no encontrado"));
        String email = request.email().trim();
        if (!email.equals(usuario.email)
                && usuarios.findByEmail(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email ya registrado");
        }
        usuario.nombre = request.nombre().trim();
        usuario.email = email;
        return convertir(usuarios.save(usuario));
    }

    @Transactional
    public void cambiarPassword(Long usuarioId, PerfilPasswordReq request) {
        Usuario usuario = usuarios.findByIdForUpdate(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Usuario no encontrado"));
        if (!passwordEncoder.matches(request.passwordActual(), usuario.password)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "La contrasena actual es incorrecta");
        }
        if (request.passwordNueva().equals(request.passwordActual())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "La contrasena nueva debe ser distinta");
        }
        usuario.password = passwordEncoder.encode(request.passwordNueva());
        usuarios.save(usuario);
    }

    private Usuario buscar(Long usuarioId) {
        return usuarios.findById(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Usuario no encontrado"));
    }

    private PerfilRes convertir(Usuario usuario) {
        return new PerfilRes(usuario.id, usuario.nombre, usuario.email);
    }
}
