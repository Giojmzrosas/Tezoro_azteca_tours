package com.tezoro.api.service;

import com.tezoro.api.dto.AcercaRes;
import com.tezoro.api.dto.MotivoRes;

import java.util.List;

import org.springframework.stereotype.Service;

@Service
public class AcercaService {

    private static final String MISION =
            "Conectar a los viajeros con la riqueza cultural y natural de México "
                    + "a través de rutas turísticas en autobús cómodas, seguras y "
                    + "accesibles.";
    private static final String VISION =
            "Ser la plataforma líder en turismo terrestre nacional, destacando por "
                    + "nuestra puntualidad, calidez humana y transparencia en cada "
                    + "kilómetro.";

    public AcercaRes obtener() {
        List<MotivoRes> motivos = List.of(
                new MotivoRes(
                        "Viajes seguros",
                        "Rutas cómodas y seguras para recorrer México.",
                        "shield"),
                new MotivoRes(
                        "Atención cercana",
                        "Calidez humana antes, durante y después de cada viaje.",
                        "heart"),
                new MotivoRes(
                        "Precios transparentes",
                        "Costos claros para elegir cada experiencia con confianza.",
                        "badge-dollar"));
        return new AcercaRes(MISION, VISION, motivos);
    }
}
