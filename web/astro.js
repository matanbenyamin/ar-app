(function(){
	const DEG2RAD = Math.PI / 180;
	const RAD2DEG = 180 / Math.PI;

	function julianDay(date){
		return date.getTime()/86400000 + 2440587.5;
	}
	function gmst(date){
		const JD = julianDay(date);
		const T = (JD - 2451545.0) / 36525.0;
		let gmst = 280.46061837 + 360.98564736629 * (JD - 2451545.0) + 0.000387933 * T * T - (T*T*T)/38710000.0;
		gmst = ((gmst % 360)+360)%360;
		return gmst;
	}
	function localSiderealTime(date, lon){
		let lst = gmst(date) + lon;
		return ((lst%360)+360)%360;
	}
	function hmsToDegrees(h,m,s){return 15*(h+m/60+s/3600)}
	function getPolarisRaDecDegrees(){
		return { raDeg: hmsToDegrees(2,31,49), decDeg: 89.2641 };
	}
	function computePolarisAltAz(date, latDeg, lonDeg){
		const { raDeg, decDeg } = getPolarisRaDecDegrees();
		let haDeg = localSiderealTime(date, lonDeg) - raDeg;
		haDeg = ((haDeg%360)+360)%360;
		const ha = haDeg*DEG2RAD;
		const lat = latDeg*DEG2RAD;
		const dec = decDeg*DEG2RAD;
		const sinAlt = Math.sin(dec)*Math.sin(lat) + Math.cos(dec)*Math.cos(lat)*Math.cos(ha);
		const alt = Math.asin(sinAlt);
		const cosAz = (Math.sin(dec) - Math.sin(alt)*Math.sin(lat)) / (Math.cos(alt)*Math.cos(lat));
		let az = Math.acos(Math.min(1, Math.max(-1, cosAz)));
		if(Math.sin(ha) > 0){ az = 2*Math.PI - az; }
		return { altitudeDeg: alt*RAD2DEG, azimuthDeg: az*RAD2DEG };
	}
	window.PolarisAstro = { computePolarisAltAz };
})(); 