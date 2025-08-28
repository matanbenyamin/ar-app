(function(){
	const canvas = document.getElementById('ar-canvas');
	let renderer, scene, camera, star, animId;
	let visible = false;

	function init(){
		if(renderer) return;
		renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
		resize();
		scene = new THREE.Scene();
		camera = new THREE.PerspectiveCamera(60, canvas.clientWidth/canvas.clientHeight, 0.1, 100);
		camera.position.set(0,0,3);

		const glow = new THREE.Mesh(
			new THREE.IcosahedronGeometry(0.3, 1),
			new THREE.MeshPhongMaterial({ color: 0xffdd55, emissive: 0xffcc33, shininess: 80 })
		);
		const ring = new THREE.Mesh(
			new THREE.TorusGeometry(0.45, 0.05, 12, 64),
			new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.1, roughness: 0.3 })
		);
		ring.rotation.x = Math.PI/3;
		star = new THREE.Group();
		star.add(glow);
		star.add(ring);
		scene.add(star);

		const light = new THREE.PointLight(0xffffff, 1.2);
		light.position.set(2,2,3);
		scene.add(light);
		const amb = new THREE.AmbientLight(0xffffff, 0.3);
		scene.add(amb);
	}

	function resize(){
		const w = canvas.clientWidth || window.innerWidth;
		const h = canvas.clientHeight || window.innerHeight;
		renderer && renderer.setSize(w, h, false);
		if(camera){ camera.aspect = w/h; camera.updateProjectionMatrix(); }
	}
	window.addEventListener('resize', resize);

	function render(){
		if(!renderer) return;
		if(visible && star){
			star.rotation.y += 0.01;
			star.rotation.x += 0.005;
		}
		renderer.render(scene, camera);
		animId = requestAnimationFrame(render);
	}

	function show(){
		init();
		visible = true;
		star.visible = true;
		if(!animId) render();
	}
	function hide(){
		if(star){ star.visible = false; }
		visible = false;
	}

	window.AROverlay = { show, hide };
})(); 