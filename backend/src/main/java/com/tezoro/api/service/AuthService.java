package com.tezoro.api.service;

import com.tezoro.api.dto.LoginReq;
import com.tezoro.api.dto.LoginRes;
import com.tezoro.api.dto.RegistroReq;
import com.tezoro.api.dto.RegistroRes;
import com.tezoro.api.entity.Usuario;
import com.tezoro.api.repository.UsuarioRepository;
import com.tezoro.api.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UsuarioRepository usuarios,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.usuarios = usuarios;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public RegistroRes registrar(RegistroReq request) {
        if (usuarios.findByEmail(request.email()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email ya registrado");
        }

        Usuario usuario = new Usuario();
        usuario.nombre = request.nombre();
        usuario.email = request.email();
        usuario.password = passwordEncoder.encode(request.password());
        usuario = usuarios.save(usuario);

        return new RegistroRes(usuario.id, usuario.nombre, usuario.email);
    }

    public LoginRes login(LoginReq request) {
        Usuario usuario = usuarios.findByEmail(request.email())
                .filter(encontrado -> passwordEncoder.matches(
                        request.password(),
                        encontrado.password))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Credenciales invalidas"));

        return new LoginRes(jwtService.crear(usuario.id), usuario.nombre);
    }
}
