import mexBus from '../assets/mexbus.jpg'
import primeraPlus from '../assets/primera-plus.jpg'
import toursBajio from '../assets/tours-bajio.jpg'

const lineasSeguras = [
  {
    id: 'mexbus',
    nombre: 'MexBus',
    insignia: 'Unidades Autorizadas',
    imagen: mexBus,
    // TODO: texto provisional, revisar con el equipo
    descripcion:
      'Conoce esta línea y consulta la opción mostrada para planear tu próximo viaje.',
  },
  {
    id: 'primera-plus',
    nombre: 'Primera Plus',
    insignia: 'Seguridad Garantizada',
    imagen: primeraPlus,
    // TODO: texto provisional, revisar con el equipo
    descripcion:
      'Revisa la información disponible de esta línea como parte de tu experiencia de viaje.',
  },
  {
    id: 'tours-bajio',
    nombre: 'ToursBajío',
    insignia: 'Seguridad Garantizada',
    imagen: toursBajio,
    // TODO: texto provisional, revisar con el equipo
    descripcion:
      'Explora esta alternativa de línea y considera la opción que mejor se adapte a tu viaje.',
  },
]

export default lineasSeguras
