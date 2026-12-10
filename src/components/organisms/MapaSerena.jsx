import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";
import "../../Styles/MapaSerena.css";

// Vite no resuelve las rutas de los íconos por defecto de Leaflet, se fijan a mano
L.Icon.Default.mergeOptions({ iconUrl, iconRetinaUrl, shadowUrl });

// Plaza de Armas de La Serena, región de Coquimbo
const CENTRO = [-29.9027, -71.252];

function MapaSerena() {
  return (
    <section className="mapa-serena">
      <h2>Encuéntranos en La Serena</h2>
      <MapContainer center={CENTRO} zoom={14} scrollWheelZoom={false} className="mapa-serena__mapa">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={CENTRO}>
          <Popup>Ferretería Los Maestros<br />La Serena, Región de Coquimbo</Popup>
        </Marker>
      </MapContainer>
    </section>
  );
}

export default MapaSerena;