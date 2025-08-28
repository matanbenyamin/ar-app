(function(){
	function clampAngle(deg){ return ((deg%360)+360)%360 }
	function sep(a,b){ const d=Math.abs(clampAngle(a)-clampAngle(b)); return d>180?360-d:d }

	let headingDeg = NaN;
	let altitudeDeg = NaN;
	let headingOffset = 0;
	let altitudeOffset = 0;

	// EMA smoothing
	let hasH = false, hasA = false;
	let emaH = 0, emaA = 0;
	const alpha = 0.15; // smoothing factor 0..1 (lower = smoother)

	function smoothAngle(prev, next){
		// shortest-path wrap-aware smoothing
		let a = clampAngle(prev);
		let b = clampAngle(next);
		let diff = b - a;
		if(diff > 180) diff -= 360; else if(diff < -180) diff += 360;
		return clampAngle(a + alpha * diff);
	}

	function handleOrientation(e){
		let h = headingDeg;
		if(typeof e.webkitCompassHeading === 'number'){
			h = clampAngle(e.webkitCompassHeading);
		}else if(typeof e.alpha === 'number'){
			h = clampAngle(360 - e.alpha);
		}
		let a = altitudeDeg;
		if(typeof e.beta === 'number'){
			a = Math.max(-90, Math.min(90, e.beta));
		}
		if(!Number.isNaN(h)){
			if(!hasH){ emaH = h; hasH = true; } else { emaH = smoothAngle(emaH, h); }
			headingDeg = clampAngle(emaH + headingOffset);
		}
		if(!Number.isNaN(a)){
			if(!hasA){ emaA = a; hasA = true; } else { emaA = (1-alpha)*emaA + alpha*a; }
			altitudeDeg = emaA + altitudeOffset;
		}
	}

	function requestIOSPermissionIfNeeded(){
		const Any = window.DeviceOrientationEvent;
		if(Any && typeof Any.requestPermission === 'function'){
			return Any.requestPermission();
		}
		return Promise.resolve('granted');
	}

	window.Orientation = {
		start: async () => {
			try{ await requestIOSPermissionIfNeeded(); }catch{}
			window.addEventListener('deviceorientation', handleOrientation, true);
		},
		stop: () => { window.removeEventListener('deviceorientation', handleOrientation, true); },
		getHeading: () => headingDeg,
		getAltitude: () => altitudeDeg,
		setHeadingOffset: (deg) => { headingOffset = +deg || 0; },
		setAltitudeOffset: (deg) => { altitudeOffset = +deg || 0; },
		angularSeparation: sep,
		clampAngle
	};
})(); 