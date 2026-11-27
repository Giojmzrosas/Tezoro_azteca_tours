package com.tezoro.api.entity;

import com.tezoro.api.enums.EstadoPago;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "pagos")
public class Pago {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    public Long usuarioId;
    public Long carritoId;

    @Enumerated(EnumType.STRING)
    public EstadoPago estado;

    public String referencia;
    public BigDecimal total;
    public LocalDateTime fecha;
}
