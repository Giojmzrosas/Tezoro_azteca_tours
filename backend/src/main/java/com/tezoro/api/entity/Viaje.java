package com.tezoro.api.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "viajes")
public class Viaje {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    public String origen;
    public String destino;
    public String tipo;
    public LocalDateTime fechaSalida;
    public BigDecimal precio;
    public Integer asientosDisponibles;
    public String nombre;
    public String titulo;
    public String hospedaje;
    public String transporte;
    public String tiempos;
    public LocalDateTime fechaRegreso;
    public BigDecimal precioAnterior;
    public String imagenUrl;
}
