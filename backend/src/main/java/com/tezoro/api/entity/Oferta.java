package com.tezoro.api.entity;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "ofertas")
public class Oferta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    public String nombre;
    public String destino;
    public BigDecimal precioOriginal;
    public BigDecimal precioOferta;
    public String imagenUrl;
    public LocalDate vigenciaHasta;
    public Long viajeId;
}
