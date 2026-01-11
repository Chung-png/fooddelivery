import L from "leaflet";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect } from "react";

interface ILocation {
    latitude: number;
    longitude: number;
}
interface IProps {
    userLocation: ILocation;
    deliveryLocation: ILocation;
}

function Recenter({ positions }: { positions: [number, number] }) {
    const map = useMap();
    useEffect(() => {
        if (positions[0] !== 0 && positions[1] !== 0) {
            map.setView(positions, map.getZoom(), { animate: true });
        }
    }, [positions, map]);
    return null;
}
const LiveMap = ({ userLocation, deliveryLocation }: IProps) => {
    const deliveryIcon = L.icon({
        iconUrl: "https://cdn-icons-png.flaticon.com/128/1023/1023346.png",
        iconSize: [45, 45],
    });
    const userIcon = L.icon({
        iconUrl: "https://cdn-icons-png.flaticon.com/128/684/684908.png",
        iconSize: [45, 45],
    });
    const center = deliveryLocation
        ? [userLocation.latitude, userLocation.longitude]
        : [userLocation.latitude, userLocation.longitude];
    const linePosition = [
        deliveryLocation && userLocation
            ? [
                  [userLocation.latitude, userLocation.longitude],
                  [deliveryLocation.latitude, deliveryLocation.longitude],
              ]
            : [],
    ];
    return (
        <div className="w-full h-125 rounded-xl overflow-hidden shadow relative z-2">
            <MapContainer center={center as any} zoom={13} scrollWheelZoom={true} className="w-full h-full">
                <Recenter positions={center as any} />
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[userLocation.latitude, userLocation.longitude]} icon={userIcon}>
                    <Popup>delivery address</Popup>
                </Marker>
                {deliveryLocation && (
                    <Marker position={[deliveryLocation.latitude, deliveryLocation.longitude]} icon={deliveryIcon}>
                        <Popup>Shiper</Popup>
                    </Marker>
                )}
                <Polyline positions={linePosition as any} />
            </MapContainer>
        </div>
    );
};

export default LiveMap;
