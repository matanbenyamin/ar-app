import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform } from 'react-native';
import { Camera } from 'expo-camera';
import * as Location from 'expo-location';
import { Accelerometer, Magnetometer } from 'expo-sensors';
import { StatusBar } from 'expo-status-bar';
import { computePolarisAltAz } from './utils/astro';
import { computeHeadingFromMagnetometer, computeAltitudeFromAccelerometer, clampAngle, angularSeparationDeg } from './utils/orientation';
import Overlay from './components/Overlay';

export default function App() {
  const cameraRef = useRef(null);

  const [hasCameraPermission, setHasCameraPermission] = useState(null);
  const [hasLocationPermission, setHasLocationPermission] = useState(null);

  const [location, setLocation] = useState(null);
  const [accel, setAccel] = useState({ x: 0, y: 0, z: -9.81 });
  const [mag, setMag] = useState({ x: 0, y: 0, z: 0 });

  const [headingDeg, setHeadingDeg] = useState(0);
  const [altitudeDeg, setAltitudeDeg] = useState(0);

  const [errorMsg, setErrorMsg] = useState('');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    (async () => {
      const { status: camStatus } = await Camera.requestCameraPermissionsAsync();
      setHasCameraPermission(camStatus === 'granted');

      const { status: locStatus } = await Location.requestForegroundPermissionsAsync();
      setHasLocationPermission(locStatus === 'granted');

      if (locStatus === 'granted') {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest });
        setLocation({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          altitude: loc.coords.altitude || 0,
        });
      } else {
        setErrorMsg('Location permission denied.');
      }
    })();
  }, []);

  useEffect(() => {
    let accelSub = null;
    let magSub = null;

    accelSub = Accelerometer.addListener(setAccel);
    Accelerometer.setUpdateInterval(80);

    magSub = Magnetometer.addListener(setMag);
    Magnetometer.setUpdateInterval(80);

    return () => {
      accelSub && accelSub.remove();
      magSub && magSub.remove();
    };
  }, []);

  useEffect(() => {
    const hdg = computeHeadingFromMagnetometer(mag);
    const alt = computeAltitudeFromAccelerometer(accel);
    if (!Number.isNaN(hdg)) setHeadingDeg(hdg);
    if (!Number.isNaN(alt)) setAltitudeDeg(alt);
  }, [mag, accel]);

  const now = new Date();

  const polarisAltAz = useMemo(() => {
    if (!location) return { altitudeDeg: NaN, azimuthDeg: NaN };
    return computePolarisAltAz(now, location.latitude, location.longitude);
  }, [now, location]);

  const alignment = useMemo(() => {
    const deviceAz = headingDeg;
    const deviceAlt = altitudeDeg;
    const deltaAz = angularSeparationDeg(deviceAz, polarisAltAz.azimuthDeg);
    const deltaAlt = Math.abs(deviceAlt - polarisAltAz.altitudeDeg);
    const isAligned = deltaAz < 5 && deltaAlt < 8; // thresholds in degrees
    return { deviceAz, deviceAlt, deltaAz, deltaAlt, isAligned };
  }, [headingDeg, altitudeDeg, polarisAltAz]);

  useEffect(() => {
    if (hasCameraPermission && hasLocationPermission && location) {
      setIsReady(true);
    }
  }, [hasCameraPermission, hasLocationPermission, location]);

  const permissionError = useMemo(() => {
    if (hasCameraPermission === false) return 'Camera permission denied.';
    if (hasLocationPermission === false) return 'Location permission denied.';
    return '';
  }, [hasCameraPermission, hasLocationPermission]);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      {isReady ? (
        <Camera style={styles.camera} ref={cameraRef} ratio={Platform.OS === 'android' ? '16:9' : undefined}>
          <Overlay
            alignment={alignment}
            polarisAltAz={polarisAltAz}
            location={location}
          />
        </Camera>
      ) : (
        <View style={styles.center}>
          <Text style={styles.infoText}>Preparing sensors and permissions...</Text>
          {permissionError ? <Text style={styles.errorText}>{permissionError}</Text> : null}
          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
    padding: 16,
  },
  infoText: { color: '#fff', fontSize: 16, textAlign: 'center', marginBottom: 8 },
  errorText: { color: '#ff6b6b', fontSize: 14, textAlign: 'center' },
}); 