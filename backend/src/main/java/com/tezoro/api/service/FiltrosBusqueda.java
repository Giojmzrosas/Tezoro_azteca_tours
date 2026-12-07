package com.tezoro.api.service;

import com.tezoro.api.entity.Viaje;

import java.math.BigDecimal;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public final class FiltrosBusqueda {

    private FiltrosBusqueda() {
    }

    public static String tipo(String valor) {
        if (valor == null) {
            return null;
        }
        if (!valor.equals("pueblo_magico") && !valor.equals("ciudad")
                && !valor.equals("playa")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tipo invalido");
        }
        return valor;
    }

    public static Integer mes(String valor) {
        return entero(valor, 1, 12, "Mes invalido");
    }

    public static Integer personas(String valor) {
        return entero(valor, 1, Integer.MAX_VALUE, "Personas invalido");
    }

    public static BigDecimal presupuesto(String valor) {
        if (valor == null) {
            return null;
        }
        if (!valor.matches("[0-9]+")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Presupuesto invalido");
        }
        BigDecimal presupuesto = new BigDecimal(valor);
        if (presupuesto.compareTo(BigDecimal.ONE) < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Presupuesto invalido");
        }
        return presupuesto;
    }

    private static Integer entero(String valor, int minimo, int maximo, String error) {
        if (valor == null) {
            return null;
        }
        try {
            int numero = Integer.parseInt(valor);
            if (numero >= minimo && numero <= maximo) {
                return numero;
            }
        } catch (NumberFormatException ex) {
            // A malformed value has the same public error as an out-of-range value.
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, error);
    }

    public static boolean coincide(Viaje viaje, String tipo, Integer mes, Integer personas) {
        return viaje != null
                && (tipo == null || tipo.equals(viaje.tipo))
                && (mes == null || viaje.fechaSalida != null
                        && viaje.fechaSalida.getMonthValue() == mes)
                && (personas == null || viaje.asientosDisponibles != null
                        && viaje.asientosDisponibles >= personas);
    }
}