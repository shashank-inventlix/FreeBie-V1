import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, Text, Platform } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { useMapSettings } from '../../store/useMapSettings';
import { MAP_THEMES } from '../../constants/mapThemes';

interface PremiumMapProps {
  coordinates?: { latitude: number; longitude: number };
}

export default function PremiumMap({ coordinates = { latitude: 28.5355, longitude: 77.0266 } }: PremiumMapProps) {
  const mapRef = useRef<MapView>(null);
  const { currentTheme } = useMapSettings();
  const themeConfig = MAP_THEMES[currentTheme] || MAP_THEMES.black_and_white;

  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        return;
      }

      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
    })();
  }, []);

  useEffect(() => {
    if (mapRef.current && location) {
      mapRef.current.animateCamera({
        center: {
          latitude: coordinates.latitude,
          longitude: coordinates.longitude,
        },
        pitch: 45,
        heading: 0,
        zoom: 15,
      }, { duration: 2000 });
    }
  }, [location, coordinates]);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        mapType={themeConfig.mapType}
        customMapStyle={themeConfig.customMapStyle}
        showsUserLocation={true}
        showsCompass={true}
        showsMyLocationButton={false} // Custom controls preferred for premium UI
        initialRegion={{
          latitude: coordinates.latitude,
          longitude: coordinates.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
      >
        <Marker
          coordinate={coordinates}
          title="Destination"
          description="Delivery location"
        />
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111',
  },
  map: {
    width: '100%',
    height: '100%',
  },
});
