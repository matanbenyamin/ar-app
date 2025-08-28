import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function Overlay({ alignment, polarisAltAz, location }) {
  const { deviceAz, deviceAlt, deltaAz, deltaAlt, isAligned } = alignment || {};

  return (
    <View style={styles.overlay} pointerEvents="none">
      <View style={[styles.banner, isAligned ? styles.bannerOk : styles.bannerWarn]}>
        <Text style={styles.bannerText}>
          {isAligned ? 'Polaris in view' : 'Align phone toward Polaris'}
        </Text>
      </View>

      <View style={styles.debugBox}>
        <Text style={styles.debugText}>Your Az: {deviceAz?.toFixed(1)}°</Text>
        <Text style={styles.debugText}>Your Alt: {deviceAlt?.toFixed(1)}°</Text>
        <Text style={styles.debugText}>Polaris Az: {polarisAltAz.azimuthDeg?.toFixed(1)}°</Text>
        <Text style={styles.debugText}>Polaris Alt: {polarisAltAz.altitudeDeg?.toFixed(1)}°</Text>
        <Text style={styles.debugText}>ΔAz: {deltaAz?.toFixed(1)}°, ΔAlt: {deltaAlt?.toFixed(1)}°</Text>
        {location ? (
          <Text style={styles.debugText}>
            Lat {location.latitude.toFixed(4)}, Lon {location.longitude.toFixed(4)}
          </Text>
        ) : null}
        <Text style={[styles.debugText, { opacity: 0.7 }]}>Tip: Move in a figure-8 to calibrate compass.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
  },
  banner: {
    marginTop: 48,
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.6)'
  },
  bannerOk: {
    backgroundColor: 'rgba(40, 167, 69, 0.75)'
  },
  bannerWarn: {
    backgroundColor: 'rgba(255, 193, 7, 0.75)'
  },
  bannerText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600'
  },
  debugBox: {
    alignSelf: 'stretch',
    backgroundColor: 'rgba(0,0,0,0.55)',
    margin: 12,
    padding: 12,
    borderRadius: 12,
  },
  debugText: {
    color: '#fff',
    fontSize: 14,
    marginBottom: 2,
  }
}); 