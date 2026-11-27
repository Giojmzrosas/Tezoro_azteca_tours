package com.tezoro.api.entity;

import com.tezoro.api.enums.EstadoCarrito;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "carritos")
public class Carrito {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    public Long usuarioId;

    @Enumerated(EnumType.STRING)
    public EstadoCarrito estado = EstadoCarrito.ABIERTO;
}
