const video = document.getElementById('video');
const canvas = document.getElementById('overlay');
const ctx = canvas.getContext('2d');
const filterSelect = document.getElementById('filterSelect');

let selectedFilter = '';

// Update selected filter
filterSelect.addEventListener('change', () => {
  selectedFilter = filterSelect.value;
});

// Load models from local 'models' folder
Promise.all([
  faceapi.nets.tinyFaceDetector.loadFromUri('models').then(() => console.log('✅ tinyFaceDetector model loaded')),
  faceapi.nets.faceLandmark68Net.loadFromUri('models').then(() => console.log('✅ faceLandmark68Net model loaded')),
]).then(startVideo).catch(err => {
  console.error("❌ Error loading models:", err);
});

function startVideo() {
  navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => {
      video.srcObject = stream;
      video.onloadedmetadata = () => {
		video.play();  
		canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;  
        console.log("Video stream started.");
      };
    })
    .catch(err => {
      console.error("Camera access error:", err);
    });
}

function drawLines(points, closed = false) {
  ctx.beginPath();
  ctx.strokeStyle = 'lime';
  ctx.lineWidth = 2;
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  if (closed) {
    ctx.closePath();
  }
  ctx.stroke();
}

video.addEventListener('play', () => {
  const drawLoop = async () => {
	try{  
    
	   const detections = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks();
       ctx.clearRect(0, 0, canvas.width, canvas.height);
       ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
	   // Log detection info
       if (detections && detections.landmarks) {
          const landmarks = detections.landmarks;
	      applyFilter(landmarks);		
          console.log(`✅ Detected ${detections.length} face(s).`);
       } else {
          console.warn("⚠️ No face detected.");
       }
    }  catch (err) {
       console.error("❌ drawLoop error:", err);
    }
	/*
    detections.forEach(det => {
      const landmarks = det.landmarks;
      applyFilter(landmarks);
    });
	*/
	
    
    requestAnimationFrame(drawLoop);
  };

  drawLoop();
});

function applyFilter(landmarks) {
  // Draw green dots for each facial landmark
  
  const points = landmarks.positions;

  ctx.fillStyle = 'lime';
  points.forEach(point => {
    ctx.beginPath();
    ctx.arc(point.x, point.y, 2, 0, 2 * Math.PI);
    ctx.fill();
  });

  // Optional: connect face outline (jaw, eyes, etc.)
  drawLines(landmarks.getJawOutline(), true);
  drawLines(landmarks.getLeftEye(), true);
  drawLines(landmarks.getRightEye(), true);
  drawLines(landmarks.getNose(), false);
  drawLines(landmarks.getMouth(), true);
  switch (selectedFilter) {
    case 'sunglasses': drawSunglasses(landmarks); break;
    case 'hat': drawHat(landmarks); break;
    case 'moustache': drawMoustache(landmarks); break;
    case 'beard': drawBeard(landmarks); break;
    case 'eyeliner': drawEyeliner(landmarks); break;
    case 'makeup': drawBlush(landmarks); break;
  }
}

// --- Drawing Functions ---

function drawSunglasses(landmarks) {
  const left = landmarks.getLeftEye();
  const right = landmarks.getRightEye();
  ctx.fillStyle = 'rgba(0,0,0,0.85)';
  ctx.fillRect(left[0].x - 10, left[1].y - 20, right[3].x - left[0].x + 30, 30);
}

function drawHat(landmarks) {
  const top = landmarks.positions[10];
  ctx.fillStyle = 'purple';
  ctx.beginPath();
  ctx.ellipse(top.x, top.y - 80, 100, 40, 0, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillRect(top.x - 60, top.y - 80, 120, 30);
}

function drawMoustache(landmarks) {
  const nose = landmarks.positions[33];
  ctx.fillStyle = '#3e2f1c';
  ctx.beginPath();
  ctx.ellipse(nose.x, nose.y + 20, 40, 10, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBeard(landmarks) {
  const jaw = landmarks.getJawOutline();
  ctx.fillStyle = '#2c1f14';
  ctx.beginPath();
  ctx.moveTo(jaw[4].x, jaw[4].y);
  for (let i = 5; i <= 12; i++) {
    ctx.lineTo(jaw[i].x, jaw[i].y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawEyeliner(landmarks) {
  const left = landmarks.getLeftEye();
  const right = landmarks.getRightEye();
  ctx.strokeStyle = '#00ffff';
  ctx.lineWidth = 2;

  [left, right].forEach(eye => {
    ctx.beginPath();
    eye.forEach((pt, i) => i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
    ctx.closePath();
    ctx.stroke();
  });
}

function drawBlush(landmarks) {
  const leftCheek = landmarks.positions[2];
  const rightCheek = landmarks.positions[14];

  ctx.fillStyle = 'rgba(255,105,180,0.4)';
  ctx.beginPath();
  ctx.arc(leftCheek.x, leftCheek.y, 20, 0, 2 * Math.PI);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(rightCheek.x, rightCheek.y, 20, 0, 2 * Math.PI);
  ctx.fill();
}
