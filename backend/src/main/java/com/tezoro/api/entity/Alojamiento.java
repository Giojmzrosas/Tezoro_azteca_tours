package com.tezoro.api.entity;

import java.math.BigDecimal;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "alojamientos")
public class Alojamiento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    public String nombre;
    public String destino;
    public String tipo;
    public BigDecimal precioNoche;
    public Integer capacidad;
    public Boolean disponible;
    public String imagenUrl;
    public Long viajeId;
}
