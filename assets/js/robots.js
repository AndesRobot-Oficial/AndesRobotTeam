
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var ROBOTS = {
    milo: {
      name: 'MILO', img: 'assets/img/design/milo-render.jpg', alt: 'MILO robot',
      tag: 'Mobilize, Integrate, Localize, Organize',
      blurb: 'A 1.65 m differential-drive platform with a 6-DOF arm and an emotional screen, built to talk with people and move safely around them.',
      specs: [[1.65, 2, 'm', 'height'], [37, 0, 'kg', 'total weight'], [1.7, 1, 'm/s', 'competition top speed'], [8, 0, 'GB', 'Jetson Orin Nano'], [42, 0, 'V', 'battery, 12.5 A'], [8.5, 1, 'kg', '6-DOF arm']],
      parts: [
        { n: 'Emotional screen', k: 'Interaction', x: 57.8, y: 13, d: 'The face of the robot. It shows emotions during the dialogue and carries an on-screen emergency stop.' },
        { n: 'Head camera', k: 'Sensor', x: 56, y: 7, d: 'Webcam on the head, used to detect people and objects.' },
        { n: '6-DOF arm', k: 'Manipulation', x: 47, y: 33, d: 'Toolbox Robotics EB-300 arm with EBG-20 gripper: open-source, 3D-printed, 6 DOF, driven by stepper motors and an Arduino Mega with TB6600 drivers. It is raised and lowered along the vertical column.' },
        { n: 'Depth camera', k: 'Sensor', x: 60, y: 55, d: 'Orbbec Astra S U3 depth camera, used for positioning assistance and arm control.' },
        { n: 'Emergency stop', k: 'Safety', x: 38, y: 50.7, d: 'Physical emergency stop button. There is also one on the screen, plus a 0.5 s automatic stop if the robot stops receiving commands.' },
        { n: 'Compute', k: 'Compute', x: 38.5, y: 63, inside: true, d: 'NVIDIA Jetson Orin Nano 8 GB running Ubuntu 22.04 and ROS 2 Humble. It coordinates the whole robot.' },
        { n: 'Inertial sensors', k: 'Sensor', x: 46, y: 70, inside: true, d: 'Two IMUs, an HFI-B9 and an MPU-9250, to estimate how the robot is moving and turning.' },
        { n: 'LiDAR', k: 'Sensor', x: 75, y: 81.5, d: 'RPLIDAR C1 2D LiDAR at the base. It feeds SLAM Toolbox, AMCL, Nav2 and the safety filter.' },
        { n: 'Drive motors', k: 'Locomotion', x: 57, y: 90, inside: true, d: 'Two 6.5-inch hoverboard BLDC hub motors with field-oriented control, plus a rear caster. A ROS 2 base driver talks to them at 50 Hz.' },
        { n: 'Batteries', k: 'Power', x: 40, y: 86, inside: true, d: '42 V, 12.5 A battery. Three voltage regulators supply 24 V, 12 V and 7 V to the different parts of the robot.' }
      ]
    },
    martha: {
      name: 'MARTHA', img: 'assets/img/design/martha-render.jpeg', alt: 'MARTHA robot',
      tag: 'Mobile Autonomous Robot for Tasks at Home, and Assistance',
      blurb: 'A light 1.25 m omnidirectional platform on four Mecanum wheels: it can move in any direction without turning first.',
      specs: [[1.25, 2, 'm', 'height'], [22, 0, 'kg', 'total weight'], [1.1, 1, 'm/s', 'competition top speed'], [4, 0, '', 'Mecanum wheels'], [100, 0, 'Hz', 'wheel control loop'], [50, 0, 'Hz', 'EKF pose estimate']],
      parts: [
        { n: 'Camera', k: 'Sensor', x: 32, y: 56.5, d: 'Intel RealSense D435i. Its images drive visual servoing (IBVS) to guide the arm toward objects.' },
        { n: 'Robot arm', k: 'Manipulation', x: 35.5, y: 46, d: 'Interbotix ReactorX 200 arm: 5 DOF, 550 mm reach, 150 g working payload and a gripper that opens from 30 to 74 mm. Dynamixel servos, controlled through a U2D2 interface.' },
        { n: 'Onboard PC', k: 'Compute', x: 56, y: 54, inside: true, d: 'HP Victus 16 laptop (Ryzen 7 7840HS, 16 GB RAM, RTX 3050 6 GB) running ROS 2 Humble. An Extended Kalman Filter fuses wheel odometry with the IMU at 50 Hz.' },
        { n: 'LiDAR', k: 'Sensor', x: 39, y: 74.5, d: 'RPLIDAR A2M8 2D LiDAR, used for mapping and navigation with SLAM Toolbox and Nav2.' },
        { n: 'Motor controller', k: 'Control', x: 56, y: 77.5, inside: true, d: 'An ESP32 runs a 100 Hz closed-loop PI controller with feedforward, decodes the encoders and applies safety protections.' },
        { n: 'IMU', k: 'Sensor', x: 47, y: 79, inside: true, d: 'MPU6050 IMU, used to correct the drift that Mecanum wheel slippage adds to the odometry.' },
        { n: 'Mecanum wheels', k: 'Locomotion', x: 49.5, y: 85.5, d: 'Four Mecanum wheels on 12 V 50:1 gear motors with quadrature encoders. Inverse kinematics turns base velocity into wheel commands.' }
      ]
    }
  };

  var stage = document.getElementById('robot-stage'); if (!stage) return;
  var cur = 'milo', sel = 0;
  var el = {
    tabs: document.querySelectorAll('[data-robot]'), panel: document.getElementById('robot-panel'),
    name: document.getElementById('r-name'), tag: document.getElementById('r-tag'), blurb: document.getElementById('r-blurb'),
    specs: document.getElementById('r-specs'), list: document.getElementById('r-parts'), dTitle: document.getElementById('d-title'),
    dKind: document.getElementById('d-kind'), dText: document.getElementById('d-text')
  };

  function countUp(node, end, dec) {
    if (reduce) { node.textContent = end.toFixed(dec); return; }
    var t0 = null;
    (function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / 1100, 1), e = 1 - Math.pow(1 - p, 3);
      node.textContent = (end * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  function pick(i) {
    sel = i; var r = ROBOTS[cur], p = r.parts[i];
    stage.querySelectorAll('.hotspot').forEach(function (h, k) { h.classList.toggle('on', k === i); });
    el.list.querySelectorAll('button').forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); });
    var box = document.getElementById('r-detail'); box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash');
    el.dTitle.textContent = p.n; el.dKind.textContent = p.k + (p.inside ? ' · inside the chassis' : ''); el.dText.textContent = p.d;
  }

  function render(key) {
    cur = key; var r = ROBOTS[key];
    el.tabs.forEach(function (t) { t.setAttribute('aria-pressed', t.dataset.robot === key); });
    el.panel.classList.remove('swap'); void el.panel.offsetWidth; el.panel.classList.add('swap');
    el.name.textContent = r.name; el.tag.textContent = r.tag; el.blurb.textContent = r.blurb;
    var inner = stage.querySelector('.stage-inner'); inner.innerHTML = '';
    var img = document.createElement('img'); img.src = r.img; img.alt = r.alt; inner.appendChild(img);
    r.parts.forEach(function (p, i) {
      var b = document.createElement('button'); b.type = 'button';
      b.className = 'hotspot' + (p.inside ? ' inside' : ''); b.style.left = p.x + '%'; b.style.top = p.y + '%';
      b.textContent = i + 1; b.setAttribute('data-label', p.n); b.setAttribute('aria-label', (i + 1) + '. ' + p.n);
      b.addEventListener('click', function () { pick(i); });
      inner.appendChild(b);
    });
    el.specs.innerHTML = '';
    r.specs.forEach(function (s) {
      var d = document.createElement('div'); d.className = 'spec';
      d.innerHTML = '<b><span class="num">0</span><small>' + (s[2] ? ' ' + s[2] : '') + '</small></b><span>' + s[3] + '</span>';
      el.specs.appendChild(d); countUp(d.querySelector('.num'), s[0], s[1]);
    });
    el.list.innerHTML = '';
    r.parts.forEach(function (p, i) {
      var li = document.createElement('li'), b = document.createElement('button'); b.type = 'button';
      b.innerHTML = '<i>' + (i + 1) + '</i>' + p.n; b.addEventListener('click', function () { pick(i); });
      li.appendChild(b); el.list.appendChild(li);
    });
    pick(0);
  }
  el.tabs.forEach(function (t) { t.addEventListener('click', function () { render(t.dataset.robot); }); });
  render('milo');


  var slider = document.getElementById('sf-range');
  if (slider) {
    var obst = document.getElementById('sf-obstacle'), ray = document.getElementById('sf-ray'), fill = document.getElementById('sf-fill'),
        vOut = document.getElementById('sf-speed'), dOut = document.getElementById('sf-dist'), state = document.getElementById('sf-state'), rot = document.getElementById('sf-rot');
    var X0 = 120, PX = 380, MAXV = 1.7, auto = !reduce, t0 = performance.now();
    function setDist(d) {
      var f = Math.max(0, Math.min(1, (d - 0.30) / 0.40)), v = f * MAXV;
      obst.setAttribute('transform', 'translate(' + (X0 + d * PX) + ',0)');
      ray.setAttribute('x2', X0 + d * PX);
      fill.style.width = (f * 100) + '%'; vOut.textContent = v.toFixed(2) + ' m/s'; dOut.textContent = d.toFixed(2) + ' m';
      slider.value = d;
      state.textContent = d >= 0.70 ? 'Full speed' : (d > 0.30 ? 'Slowing down' : 'Stopped, can only back away');
      state.className = 'sf-state ' + (d >= 0.70 ? 'ok' : (d > 0.30 ? 'mid' : 'stop'));
      rot.hidden = !(d < 0.51);
    }
    slider.addEventListener('input', function () { auto = false; setDist(parseFloat(slider.value)); });
    (function loop(ts) {
      if (auto) { var t = (ts - t0) / 1000; setDist(0.66 + 0.58 * Math.sin(t * 0.7)); requestAnimationFrame(loop); }
    })(t0);
    if (reduce) setDist(1.0);
  }

  var bars = document.querySelectorAll('.bar-fill');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.style.width = e.target.dataset.w + '%'; io.unobserve(e.target); } });
    }, { threshold: 0.4 });
    bars.forEach(function (b) { io.observe(b); });
  } else bars.forEach(function (b) { b.style.width = b.dataset.w + '%'; });
})();
