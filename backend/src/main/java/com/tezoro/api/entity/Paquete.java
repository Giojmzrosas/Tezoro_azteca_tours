package com.tezoro.api.entity;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "paquetes")
public class Paquete {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    public String nombre;
    public String destino;
    public LocalDate fechaInicio;
    public LocalDate fechaFin;
    public BigDecimal precio;
    public String imagenUrl;
    public String incluye;
    public Long viajeId;
}
