package com.tezoro.api;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ApiController {

    private final UsuarioRepo usuarios;
    private final ViajeRepo viajes;
    private final ReservaRepo reservas;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public ApiController(
            UsuarioRepo usuarios,
            ViajeRepo viajes,
            ReservaRepo reservas,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.usuarios = usuarios;
        this.viajes = viajes;
        this.reservas = reservas;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/registro")
    public ResponseEntity<Map<String, Object>> registro(@Valid @RequestBody RegistroReq request) {
        if (usuarios.findByEmail(request.email()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email ya registrado");
        }

        Usuario usuario = new Usuario();
        usuario.nombre = request.nombre();
        usuario.email = request.email();
        usuario.password = passwordEncoder.encode(request.password());
        usuario = usuarios.save(usuario);

        Map<String, Object> respuesta = new LinkedHashMap<>();
        respuesta.put("id", usuario.id);
        respuesta.put("nombre", usuario.nombre);
        respuesta.put("email", usuario.email);
        return ResponseEntity.status(HttpStatus.CREATED).body(respuesta);
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody LoginReq request) {
        Usuario usuario = usuarios.findByEmail(request.email())
                .filter(encontrado -> passwordEncoder.matches(request.password(), encontrado.password))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Credenciales invalidas"));

        Map<String, Object> respuesta = new LinkedHashMap<>();
        respuesta.put("token", jwtService.crear(usuario.id));
        respuesta.put("nombre", usuario.nombre);
        return respuesta;
    }

    @GetMapping("/viajes")
    public List<Viaje> viajes() {
        return viajes.findByAsientosDisponiblesGreaterThanOrderByFechaSalida(0);
    }

    @PostMapping("/reservas")
    @Transactional
    public ResponseEntity<Reserva> reservar(
            @Valid @RequestBody ReservaReq request,
            Authentication authentication) {
        int actualizados = viajes.descontar(request.viajeId(), request.asientos());
        if (actualizados == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Sin asientos suficientes");
        }

        Reserva reserva = new Reserva();
        reserva.usuarioId = (Long) authentication.getPrincipal();
        reserva.viajeId = request.viajeId();
        reserva.asientos = request.asientos();
        reserva = reservas.save(reserva);

        return ResponseEntity.status(HttpStatus.CREATED).body(reserva);
    }

    @GetMapping("/reservas")
    public List<ReservaDetalle> reservas(Authentication authentication) {
        Long usuarioId = (Long) authentication.getPrincipal();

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

record RegistroReq(
        @NotBlank String nombre,
        @NotBlank @Email String email,
        @NotBlank String password) {
}

record LoginReq(String email, String password) {
}

record ReservaReq(@NotNull Long viajeId, @Min(1) int asientos) {
}

record ReservaDetalle(
        Long id,
        int asientos,
        String origen,
        String destino,
        LocalDateTime fechaSalida,
        BigDecimal precio) {
}
