(function(){
	const video = document.getElementById('camera');
	const banner = document.getElementById('banner');
	const statusEl = document.getElementById('status');
	const yourAzEl = document.getElementById('your-az');
	const yourAltEl = document.getElementById('your-alt');
	const polAzEl = document.getElementById('pol-az');
	const polAltEl = document.getElementById('pol-alt');
	const dazEl = document.getElementById('daz');
	const daltEl = document.getElementById('dalt');
	const latEl = document.getElementById('lat');
	const lonEl = document.getElementById('lon');
	const btn = document.getElementById('btn-start');
	const headOff = document.getElementById('head-off');
	const altOff = document.getElementById('alt-off');
	const headOffVal = document.getElementById('head-off-val');
	const altOffVal = document.getElementById('alt-off-val');

	let latitude = null, longitude = null;
	let lastGrade = 'Coarse';

	async function startCamera(){
		if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
			alert('Camera not supported in this browser.');
			return;
		}
		try{
			const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
			video.srcObject = stream;
		}catch(err){
			console.error(err);
			alert('Failed to access camera: ' + err.message);
		}
	}

	function startGeo(){
		if(!navigator.geolocation){ return; }
		navigator.geolocation.getCurrentPosition(pos => {
			latitude = pos.coords.latitude;
			longitude = pos.coords.longitude;
			latEl.textContent = latitude.toFixed(4);
			lonEl.textContent = longitude.toFixed(4);
		}, err => {
			console.warn('Geolocation error', err);
		});
	}

	function gradedStatus(dAz, dAlt){
		// generous thresholds for mobile sensors
		if(dAz < 10 && dAlt < 12) return { label: 'Aligned', cls: 'ok' };
		if(dAz < 25 && dAlt < 20) return { label: 'Close', cls: 'info' };
		return { label: 'Coarse', cls: 'warn' };
	}

	function update(){
		if(latitude==null || longitude==null){ requestAnimationFrame(update); return; }
		const now = new Date();
		const pol = window.PolarisAstro.computePolarisAltAz(now, latitude, longitude);
		const az = window.Orientation.getHeading();
		const alt = window.Orientation.getAltitude();
		if(!Number.isNaN(az)) yourAzEl.textContent = az.toFixed(1);
		if(!Number.isNaN(alt)) yourAltEl.textContent = alt.toFixed(1);
		polAzEl.textContent = pol.azimuthDeg.toFixed(1);
		polAltEl.textContent = pol.altitudeDeg.toFixed(1);
		if(!Number.isNaN(az) && !Number.isNaN(alt)){
			const dAz = window.Orientation.angularSeparation(az, pol.azimuthDeg);
			const dAlt = Math.abs(alt - pol.altitudeDeg);
			dazEl.textContent = dAz.toFixed(1);
			daltEl.textContent = dAlt.toFixed(1);
			const grade = gradedStatus(dAz, dAlt);
			statusEl.textContent = grade.label;
			banner.textContent = grade.label === 'Aligned' ? 'Polaris in view' : 'Align toward Polaris ('+grade.label+')';
			banner.classList.toggle('ok', grade.cls==='ok');
			banner.classList.toggle('info', grade.cls==='info');
			banner.classList.toggle('warn', grade.cls==='warn');
			if(grade.label !== lastGrade){
				lastGrade = grade.label;
				if(grade.label === 'Aligned' || grade.label === 'Close'){
					window.AROverlay?.show();
				}else{
					window.AROverlay?.hide();
				}
			}
		}
		requestAnimationFrame(update);
	}

	headOff.addEventListener('input', () => {
		headOffVal.textContent = headOff.value;
		window.Orientation.setHeadingOffset(+headOff.value);
	});
	altOff.addEventListener('input', () => {
		altOffVal.textContent = altOff.value;
		window.Orientation.setAltitudeOffset(+altOff.value);
	});

	btn.addEventListener('click', async () => {
		btn.disabled = true;
		await startCamera();
		startGeo();
		await window.Orientation.start();
		update();
	});
})(); 