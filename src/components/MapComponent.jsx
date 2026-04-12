import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import axios from 'axios';
import { Loader } from './Loader';

// Fix for default marker icons in Leaflet with webpack/vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom ambulance icon using an SVG literal in a divIcon
const ambulanceIcon = new L.divIcon({
    className: 'custom-ambulance-icon',
    html: `<div style="background-color: white; border-radius: 50%; padding: 5px; border: 2px solid #ef4444; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); transform: rotate(0deg);">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect width="14" height="10" x="2" y="7" rx="2"/><rect width="4" height="6" x="18" y="11" rx="1"/><path d="M16 11h2"/><path d="M4 11h2"/><path d="M2 13h14"/><path d="M2 10.5h14"/><path d="M14 7l2-4h4l2 4M6 10v4M4 12h4"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>
            </svg>
           </div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20]
});

// Component to handle dynamic map centering and bound fitting
const MapController = ({ center, routePoints, zoom, triggerCenter }) => {
    const map = useMap();

    useEffect(() => {
        if (routePoints && routePoints.length > 0) {
            // Fit bounds to route
            const bounds = L.latLngBounds(routePoints);
            map.fitBounds(bounds, { padding: [50, 50] });
        } else if (center && typeof center.lat === 'number' && typeof center.lng === 'number') {
            // Just center the map
            const currentZoom = map.getZoom();
            // If we are following an ambulance, ensure a decent zoom level
            map.setView([center.lat, center.lng], currentZoom < 14 ? 15 : currentZoom);
        }
        
        // Fix for common Leaflet "grey/blue screen" when rendered in flex items
        setTimeout(() => {
            map.invalidateSize();
        }, 350);
    }, [center, routePoints, map, zoom, triggerCenter]);

    return null;
};

// Custom control for the buttons
const MapControls = ({ onCenterClick, onDirectionsClick, showDirectionsBtn }) => {
    const map = useMap();

    // Prevent dragging map when clicking buttons
    useEffect(() => {
        const div = L.DomUtil.get('custom-controls');
        if (div) {
            L.DomEvent.disableClickPropagation(div);
            L.DomEvent.disableScrollPropagation(div);
        }
    }, [map]);

    return (
        <div id="custom-controls" className="absolute top-4 right-4 z-[1000] flex flex-col space-y-2">
            <button
                onClick={(e) => { e.preventDefault(); onCenterClick(); }}
                className="bg-white p-2.5 rounded-lg shadow-md hover:bg-gray-50 border border-gray-200 text-gray-700 flex items-center justify-center transition-colors"
                title="Current Location"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20" /><path d="M2 12h20" /><circle cx="12" cy="12" r="7" /></svg>
            </button>

            {showDirectionsBtn && (
                <button
                    onClick={(e) => { e.preventDefault(); onDirectionsClick(); }}
                    className="bg-brand-blue p-2.5 rounded-lg shadow-md hover:bg-blue-600 border border-blue-700 text-white flex items-center justify-center transition-colors"
                    title="Get Directions"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12A10 10 0 1 1 12 2a10 10 0 0 1 10 10z" /><polyline points="12 16 16 12 12 8" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
                </button>
            )}
        </div>
    );
};

export const MapComponent = ({
    center = { lat: 20.5937, lng: 78.9629 }, // Default to India
    zoom = 12,
    markers = [], // Array of { id, position, icon, title }
    origin = null, // The moving point (Ambulance icon)
    routeOrigin = null, // The fixed start point of the route line
    staticPath = null, // Pre-synced path coordinates
    destination = null,
    showDirections = false,
    setRouteDetails = () => { },
    onRouteCalculated = () => { }
}) => {
    const [routePoints, setRoutePoints] = useState([]);
    const [isLoadingRoute, setIsLoadingRoute] = useState(false);
    const [triggerCenter, setTriggerCenter] = useState(0);

    // Fetch directions from OSRM (Open Source Routing Machine)
    useEffect(() => {
        // If we have a static path from the server, use it and skip OSRM
        if (staticPath && staticPath.length > 0) {
            setRoutePoints(staticPath);
            onRouteCalculated(staticPath);
            return;
        }

        const fetchRoute = async () => {
            const startPoint = routeOrigin || origin;
            if (!startPoint || !destination || !showDirections) {
                setRoutePoints([]);
                return;
            }

            setIsLoadingRoute(true);
            try {
                // OSRM expects coordinates in lng,lat format
                const url = `https://router.project-osrm.org/route/v1/driving/${startPoint.lng},${startPoint.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;

                const response = await axios.get(url);

                if (response.data.code === 'Ok' && response.data.routes.length > 0) {
                    const route = response.data.routes[0];

                    // Convert GeoJSON coordinates [lng, lat] to Leaflet coordinates [lat, lng]
                    const latLngs = route.geometry.coordinates.map(coord => [coord[1], coord[0]]);
                    setRoutePoints(latLngs);

                    // Convert distance (meters to km) and duration (seconds to formatted string)
                    const distanceKm = (route.distance / 1000).toFixed(1);
                    const durationMins = Math.ceil(route.duration / 60);

                    let durationStr = `${durationMins} min`;
                    if (durationMins > 60) {
                        durationStr = `${Math.floor(durationMins / 60)} hr ${durationMins % 60} min`;
                    }

                    setRouteDetails({
                        distance: `${distanceKm} km`,
                        duration: durationStr
                    });

                    // Call the parent callback with the generated path
                    onRouteCalculated(latLngs);
                }
            } catch (error) {
                console.error("Error fetching route from OSRM:", error);
            } finally {
                setIsLoadingRoute(false);
            }
        };

        const timeoutId = setTimeout(() => {
            fetchRoute();
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [origin, routeOrigin, destination, showDirections, staticPath]); // Removed setRouteDetails/onRouteCalculated from deps to prevent infinite loops

    const handleCenterClick = () => {
        setTriggerCenter(prev => prev + 1);
    };

    // Determine initial center with deep sanity check
    const isValidCoord = (c) => c && typeof c.lat === 'number' && typeof c.lng === 'number' && !isNaN(c.lat);
    const safeOrigin = isValidCoord(origin) ? origin : null;
    const safeCenter = isValidCoord(center) ? center : { lat: 20.5937, lng: 78.9629 };
    const mapCenter = safeOrigin ? [safeOrigin.lat, safeOrigin.lng] : [safeCenter.lat, safeCenter.lng];

    return (
        <div className="w-full h-full rounded-xl overflow-hidden shadow-inner border border-gray-200 relative z-0 min-h-[300px]">
            <MapContainer
                center={mapCenter}
                zoom={zoom}
                style={{ height: "100%", width: "100%", zIndex: 0 }}
                zoomControl={false} // We can add it back manually if needed, or leave default
            >
                {/* Utilizing the standard OpenStreetMap layer for high detail (traffic signals, roads, etc) */}
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    maxZoom={19}
                />

                <MapController
                    center={origin || center}
                    routePoints={routePoints}
                    zoom={zoom}
                    triggerCenter={triggerCenter}
                />

                <MapControls
                    onCenterClick={handleCenterClick}
                    showDirectionsBtn={origin && destination && !showDirections}
                    onDirectionsClick={() => { /* Handled implicitly by setting showDirections in parent if needed */ }}
                />

                {/* Render route polyline */}
                {showDirections && routePoints.length > 0 && (
                    <Polyline
                        positions={routePoints}
                        color="#ef4444"
                        weight={6}
                        opacity={0.8}
                    />
                )}

                {/* Render standalone markers */}
                {markers.map((marker) => (
                    <Marker
                        key={marker.id}
                        position={[marker.position.lat, marker.position.lng]}
                        icon={marker.id === 'ambulance' || marker.id.startsWith('ambulance') || marker.id.startsWith('Incoming') ? ambulanceIcon : new L.Icon.Default()}
                    >
                        {marker.title && (
                            <Popup>{marker.title}</Popup>
                        )}
                    </Marker>
                ))}

                {/* When showing directions, ensure origin and destination markers are rendered */}
                {showDirections && origin && (
                    <Marker position={[origin.lat, origin.lng]} icon={ambulanceIcon}>
                        <Popup>Ambulance</Popup>
                    </Marker>
                )}

                {showDirections && destination && (
                    <Marker position={[destination.lat, destination.lng]}>
                        <Popup>Hospital Destination</Popup>
                    </Marker>
                )}
            </MapContainer>

            {isLoadingRoute && (
                <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-white px-4 py-2 rounded-full shadow-md z-[1000] flex items-center border border-gray-100">
                    <div className="w-4 h-4 border-2 border-brand-blue border-t-transparent rounded-full animate-spin mr-2"></div>
                    <span className="text-xs font-semibold text-gray-600">Calculating Route...</span>
                </div>
            )}
        </div>
    );
};
