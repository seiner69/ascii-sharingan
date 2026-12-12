const NativeEye = (() => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', {alpha:false});
  const SECTIONS = [
    {
      title: "01 普通写轮眼与永恒万花筒",
      items: [
        { id: "tomoe1",     name: "单勾玉写轮眼",   note: "幼年佐助、早期佐良娜", spin: 0.45 },
        { id: "tomoe2",     name: "双勾玉写轮眼",   note: "少年带土、少年佐助",   spin: 0.48 },
        { id: "tomoe3",     name: "三勾玉写轮眼",   note: "佐助、鼬、卡卡西等",   spin: 0.52 },
        { id: "madara_ems", name: "斑·永恒万花筒",  note: "斑 + 泉奈移植合成",    spin: 0.65 },
        { id: "sasuke_ems", name: "佐助·永恒万花筒", note: "佐助 + 鼬移植合成",   spin: 0.65 },
      ]
    },
    {
      title: "02 《火影忍者》漫画本篇与外传 · 八人万花筒",
      items: [
        { id: "itachi",     name: "宇智波鼬",       note: "三片黑色弯刃 · 月读/天照", spin: 0.78 },
        { id: "obito",      name: "宇智波带土",     note: "三支尖刃连外圈 · 神威",   spin: 0.85 },
        { id: "shisui",     name: "宇智波止水",     note: "四片黑刃风车 · 别天神",   spin: 0.72 },
        { id: "sasuke_ms",  name: "宇智波佐助",     note: "黑底六尖红星 · 天照/加具", spin: 0.65 },
        { id: "madara_ms",  name: "宇智波斑",       note: "黑环嵌三圆",             spin: 0.62 },
        { id: "izuna",      name: "宇智波泉奈",     note: "中央黑盘三条粗辐",       spin: 0.58 },
        { id: "indra",      name: "大筒木因陀罗",   note: "漫画第462话 · 连续螺旋纹", spin: 0.95 },
        { id: "shin",       name: "宇智波信",       note: "黑圆盘伸出三尖角",       spin: 0.60 },
      ]
    },
    {
      title: "03 续作、动画与游戏原创",
      items: [
        { id: "sarada",     name: "宇智波佐良娜",   note: "八枚黑三角太阳纹 · 大日孁", spin: 0.58 },
        { id: "fugaku",     name: "宇智波富岳",     note: "动画455集 · 三点三弧",   spin: 0.65 },
        { id: "naori",      name: "宇智波治里",     note: "动画338集 · 黑底三红瓣", spin: 0.55 },
        { id: "naka",       name: "宇智波那卡",     note: "动画338集 · 旋出三红叶", spin: 0.72 },
        { id: "rai",        name: "宇智波雷",       note: "动画338集 · 三粗弧三细线", spin: 0.75 },
        { id: "baru",       name: "宇智波巴鲁",     note: "动画338集 · 三角加三黑弧", spin: 0.55 },
        { id: "hikari",     name: "宇智波光(无名)", note: "三支回钩 · 八千矛",      spin: 0.82 },
      ]
    },
    {
      title: "04 轮回眼与轮回写轮眼",
      items: [
        { id: "rinnegan",        name: "轮回眼",         note: "紫色同心圆 · 无勾玉",     spin: 0.0,  fullEye: true, accent: [0.778, 0.695, 0.996], rinne: true },
        { id: "sasuke_rinne",    name: "六勾玉轮回眼",   note: "佐助左眼 · 内两圈六勾玉", spin: 0.25, fullEye: true, accent: [0.778, 0.695, 0.996], rinne: true },
        { id: "rinne_sharingan", name: "轮回写轮眼",     note: "辉夜/十尾 · 红底九勾玉",  spin: 0.28, fullEye: true, accent: [0.86, 0.06, 0.08] },
      ]
    }
  ];

  const ALL_EYES = SECTIONS.flatMap((s) => s.items);
  const DEFAULT_CRIMSON = [0.98, 0.073, 0.052];

  // =========================================================================
  // 2. HIGH-PRECISION VECTOR RENDERER FOR ALL 23 EYES (512x512 mask & thumbnails)
  // =========================================================================
  // Color convention:
  //   mode === "mask": RED (#ff0000) = crimson/violet iris pigment, BLACK (#000000) = ink cutout
  //   mode === "thumb": uses actual deep red or lavender color for crisp HUD thumbnails
  function drawTomoeShape(g, rRing, angle, scale, tiltOffset = Math.PI * 0.39) {
    // Exact canonical Naruto Sharingan tomoe (勾玉) calibrated to reference diagram:
    // Plump round head on rRing, tail sweeping radially outward & hooking clockwise (1:00->3:30, 5:00->7:30, 9:00->11:30)
    const headR = 0.120 * scale;
    const hx = Math.cos(angle) * rRing;
    const hy = Math.sin(angle) * rRing;

    g.save();
    g.translate(hx, hy);
    g.rotate(angle + tiltOffset);
    g.scale(headR, headR);

    // Plump circular head
    g.beginPath();
    g.arc(0, 0, 1.0, 0, Math.PI * 2);
    g.fill();

    // Sculptural comma tail: bold convex outer arc + crisp C-shaped concave inner hook
    g.beginPath();
    g.moveTo(0.0, 0.0);
    g.lineTo(-0.985, 0.17);
    g.bezierCurveTo(
      -1.15, -1.12,
      -0.42, -2.20,
       0.86, -2.06
    );
    g.bezierCurveTo(
       0.12, -1.72,
      -0.06, -1.04,
       0.76, -0.65
    );
    g.closePath();
    g.fill();

    g.restore();
  }

  function drawVesica(g, len, halfW) {
    // Pointed almond/lens shape centered at origin along X-axis
    g.beginPath();
    g.moveTo(-len, 0);
    g.quadraticCurveTo(0, -halfW * 1.92, len, 0);
    g.quadraticCurveTo(0,  halfW * 1.92, -len, 0);
    g.closePath();
  }

  function drawItachiBlades(g, scale, outerTouch, fillCol) {
    // 3 iconic curved black scythe blades sweeping from center hub to rim
    g.fillStyle = fillCol;
    for (let k = 0; k < 3; k++) {
      g.save();
      g.rotate(k * (Math.PI * 2 / 3) - Math.PI / 2);
      g.beginPath();
      // Start on central hub
      g.moveTo(0.0, -0.17 * scale);
      // Outer sweeping convex arc toward tip
      g.bezierCurveTo(
        0.34 * scale, -0.22 * scale,
        0.58 * scale, -0.58 * scale,
        0.36 * scale, -outerTouch
      );
      // Inner sharp concave scythe curve back to hub
      g.bezierCurveTo(
        0.38 * scale, -0.50 * scale,
        0.16 * scale, -0.28 * scale,
        -0.14 * scale, -0.10 * scale
      );
      g.closePath();
      g.fill();
      g.restore();
    }
  }

  function drawEyeVector(g, size, eyeId, isThumb = false) {
    const cx = size * 0.5;
    const cy = size * 0.5;
    const R = size * 0.49;

    const item = ALL_EYES.find((e) => e.id === eyeId) || ALL_EYES[2];
    const RED = isThumb ? (item.rinne ? "#c5b9ee" : "#ed2823") : "#ff0000";
    const BLK = "#000000";

    g.clearRect(0, 0, size, size);
    g.save();
    g.translate(cx, cy);
    g.scale(R, R);

    // Clip to unit circle
    g.beginPath();
    g.arc(0, 0, 1.0, 0, Math.PI * 2);
    g.clip();

    // Helper: outer black limbal ring
    const drawOuterRim = (width = 0.085) => {
      g.strokeStyle = BLK;
      g.lineWidth = width;
      g.beginPath();
      g.arc(0, 0, 1.0 - width * 0.48, 0, Math.PI * 2);
      g.stroke();
    };

    // Helper: fill full circle
    const fillDisk = (r, col) => {
      g.fillStyle = col;
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.fill();
    };

    switch (eyeId) {
      // -------------------------------------------------------------------
      // 01. Standard 1 / 2 / 3 Tomoe Sharingan
      // -------------------------------------------------------------------
      case "tomoe1":
      case "tomoe2":
      case "tomoe3": {
        const count = eyeId === "tomoe1" ? 1 : eyeId === "tomoe2" ? 2 : 3;
        fillDisk(1.0, RED);

        // Subtle dark-crimson radial depth around the pupil (matches reference diagram)
        const grad = g.createRadialGradient(0, 0, 0.16, 0, 0, 0.54);
        grad.addColorStop(0.0, isThumb ? "rgba(65, 4, 6, 0.72)" : "rgb(185, 0, 0)");
        grad.addColorStop(1.0, isThumb ? "rgba(65, 4, 6, 0.0)"  : "rgba(255, 0, 0, 0)");
        g.fillStyle = grad;
        g.beginPath();
        g.arc(0, 0, 0.56, 0, Math.PI * 2);
        g.fill();

        // Delicate hairline dark-crimson connecting ring
        g.strokeStyle = isThumb ? "rgba(45, 0, 2, 0.55)" : "rgb(125, 0, 0)";
        g.lineWidth = 0.027;
        g.beginPath();
        g.arc(0, 0, 0.55, 0, Math.PI * 2);
        g.stroke();

        // Sleek black center pupil + bold canonical outward-clockwise tomoe (1:00 / 5:00 / 9:00)
        fillDisk(0.18, BLK);
        g.fillStyle = BLK;
        const baseA = -Math.PI / 3;
        for (let k = 0; k < count; k++) {
          drawTomoeShape(g, 0.55, baseA + k * (Math.PI * 2 / count), 1.10, Math.PI * 0.39);
        }
        drawOuterRim(0.080);
        break;
      }

      // -------------------------------------------------------------------
      // 01. Madara's Eternal Mangekyou (Exact match to reference: Madara MS inside + 3 outer stub bars at 2/6/10)
      // -------------------------------------------------------------------
      case "madara_ems": {
        fillDisk(1.0, RED);
        // 3 thick straight black outer bars connecting Madara's ring (r=0.66) to the outer rim (r=0.96) at 2:00 / 6:00 / 10:00
        g.fillStyle = BLK;
        for (let k = 0; k < 3; k++) {
          g.save();
          g.rotate(k * (Math.PI * 2 / 3) + Math.PI / 3);
          g.fillRect(-0.135, -0.96, 0.27, 0.34);
          g.restore();
        }
        // Identical Madara MS interior: 3 tapering clockwise crescent tails connecting 12:00 -> 4:00 -> 8:00
        for (let k = 0; k < 3; k++) {
          const a0 = k * (Math.PI * 2 / 3) - Math.PI / 2;
          const steps = 30;
          const span = (Math.PI * 2) / 3;
          const outerPts = [], innerPts = [];
          for (let i = 0; i <= steps; i++) {
            const u = i / steps;
            const a = a0 + u * span;
            const rOut = 0.80 - 0.03 * Math.sin(u * Math.PI);
            const thick = 0.28 * Math.pow(1.0 - u, 1.45) + 0.055;
            const rIn = rOut - thick;
            outerPts.push([Math.cos(a) * rOut, Math.sin(a) * rOut]);
            innerPts.push([Math.cos(a) * rIn, Math.sin(a) * rIn]);
          }
          g.fillStyle = BLK;
          g.beginPath();
          g.moveTo(outerPts[0][0], outerPts[0][1]);
          for (let i = 1; i <= steps; i++) g.lineTo(outerPts[i][0], outerPts[i][1]);
          for (let i = steps; i >= 0; i--) g.lineTo(innerPts[i][0], innerPts[i][1]);
          g.closePath();
          g.fill();
        }
        // 3 bold hollow red circles at 12:00, 4:00, 8:00
        for (let k = 0; k < 3; k++) {
          const a = k * (Math.PI * 2 / 3) - Math.PI / 2;
          const x = Math.cos(a) * 0.59;
          const y = Math.sin(a) * 0.59;
          g.fillStyle = BLK;
          g.beginPath();
          g.arc(x, y, 0.24, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = RED;
          g.beginPath();
          g.arc(x, y, 0.145, 0, Math.PI * 2);
          g.fill();
        }
        // Clean uninterrupted red swirling interior + solid black center pupil
        fillDisk(0.20, BLK);
        drawOuterRim(0.082);
        break;
      }

      // -------------------------------------------------------------------
      // 01. Sasuke's Eternal Mangekyou (Sasuke 6-star + Itachi inner 3-blade)
      // -------------------------------------------------------------------
      case "sasuke_ems": {
        fillDisk(1.0, BLK);
        // 3 intersecting red vesicas forming the 6-pointed star
        for (let k = 0; k < 3; k++) {
          g.save();
          g.rotate(k * (Math.PI / 3));
          drawVesica(g, 0.93, 0.30);
          g.fillStyle = RED;
          g.fill();
          g.restore();
        }
        // Intersecting black star outlines
        g.strokeStyle = BLK;
        g.lineWidth = 0.044;
        for (let k = 0; k < 3; k++) {
          g.save();
          g.rotate(k * (Math.PI / 3));
          drawVesica(g, 0.93, 0.30);
          g.stroke();
          g.restore();
        }
        // Inner sharpened 3-point black triskelion (Itachi overlay)
        g.fillStyle = BLK;
        for (let k = 0; k < 3; k++) {
          g.save();
          g.rotate(k * (Math.PI * 2 / 3) - Math.PI / 2);
          g.beginPath();
          g.moveTo(0, -0.78);
          g.quadraticCurveTo(0.14, -0.32, 0.22, -0.10);
          g.lineTo(-0.22, -0.10);
          g.quadraticCurveTo(-0.08, -0.30, 0, -0.78);
          g.closePath();
          g.fill();
          g.restore();
        }
        fillDisk(0.22, BLK);
        fillDisk(0.085, RED);
        drawOuterRim(0.06);
        break;
      }

      // -------------------------------------------------------------------
      // 02. Itachi Uchiha (3 curved black scythe blades sweeping to rim)
      // -------------------------------------------------------------------
      case "itachi": {
        fillDisk(1.0, RED);
        g.fillStyle = BLK;
        for (let k = 0; k < 3; k++) {
          g.save();
          g.rotate(k * (Math.PI * 2 / 3) - Math.PI / 2);
          g.beginPath();
          g.moveTo(0.0, -0.20);
          // Smooth sweeping convex back of the scythe curving cleanly to the outer rim
          g.bezierCurveTo(0.42, -0.24, 0.82, -0.02, 0.94, 0.34);
          // Crisp concave inner scythe edge sweeping back into the hub
          g.bezierCurveTo(0.72, 0.08, 0.40, -0.02, 0.14, 0.16);
          g.closePath();
          g.fill();
          g.restore();
        }
        fillDisk(0.21, BLK);
        fillDisk(0.082, RED);
        drawOuterRim(0.085);
        break;
      }

      // -------------------------------------------------------------------
      // 02. Obito / Kakashi (unified bold 3-blade Kamui pinwheel + sweeping clockwise rim-arcs, red gap outside)
      // -------------------------------------------------------------------
      case "obito": {
        fillDisk(1.0, RED);
        g.fillStyle = BLK;
        for (let k = 0; k < 3; k++) {
          g.save();
          g.rotate(k * (Math.PI * 2 / 3));
          // Single seamless silhouette: bold central blade rising to kiss rim at 12:00 + sweeping clockwise crescent tail
          g.beginPath();
          g.moveTo(-0.24, 0.08);
          // Concave left flank rising smoothly to sharp top elbow kissing the outer rim
          g.bezierCurveTo(-0.26, -0.34, -0.20, -0.68, -0.04, -0.94);
          // Outer sweeping clockwise curve hugging inside the rim with a clean red margin
          g.bezierCurveTo(0.46, -0.84, 0.80, -0.46, 0.72, 0.22);
          // Inner concave arch returning from sharp tail tip back to blade's right flank
          g.bezierCurveTo(0.68, -0.24, 0.46, -0.52, 0.19, -0.56);
          // Right flank descending back into central hub
          g.bezierCurveTo(0.24, -0.32, 0.25, -0.06, 0.20, 0.14);
          g.closePath();
          g.fill();
          g.restore();
        }
        fillDisk(0.30, BLK);
        fillDisk(0.175, RED);
        drawOuterRim(0.072);
        break;
      }

      // -------------------------------------------------------------------
      // 02. Shisui Uchiha (bold aggressive 4-blade pinwheel touching rim + red ring with small black pupil)
      // -------------------------------------------------------------------
      case "shisui": {
        fillDisk(1.0, RED);
        g.fillStyle = BLK;
        for (let k = 0; k < 4; k++) {
          g.save();
          g.rotate(k * (Math.PI / 2));
          // Bold wide sweeping blade with straight-concave inner notch and long convex leading edge
          g.beginPath();
          g.moveTo(0.0, 0.0);
          g.lineTo(-0.56, -0.08);
          g.quadraticCurveTo(-0.22, -0.52, 0.06, -0.95);
          g.quadraticCurveTo(0.18, -0.54, 0.22, -0.24);
          g.lineTo(0.56, 0.08);
          g.closePath();
          g.fill();
          g.restore();
        }
        // Iconic red center circle with small black pupil dot inside
        fillDisk(0.22, RED);
        fillDisk(0.085, BLK);
        drawOuterRim(0.075);
        break;
      }

      // -------------------------------------------------------------------
      // 02. Sasuke Mangekyou (6-pointed red star on black)
      // -------------------------------------------------------------------
      case "sasuke_ms": {
        fillDisk(1.0, BLK);
        for (let k = 0; k < 3; k++) {
          g.save();
          g.rotate(k * (Math.PI / 3));
          drawVesica(g, 0.94, 0.31);
          g.fillStyle = RED;
          g.fill();
          g.restore();
        }
        g.strokeStyle = BLK;
        g.lineWidth = 0.048;
        for (let k = 0; k < 3; k++) {
          g.save();
          g.rotate(k * (Math.PI / 3));
          drawVesica(g, 0.94, 0.31);
          g.stroke();
          g.restore();
        }
        fillDisk(0.075, BLK);
        drawOuterRim(0.055);
        break;
      }

      // -------------------------------------------------------------------
      // 02. Madara Mangekyou (3 giant interlocking hollow-headed tomoe spiraling clockwise)
      // -------------------------------------------------------------------
      case "madara_ms": {
        fillDisk(1.0, RED);
        // 3 fat tapering curved black crescent tails sweeping clockwise from each hollow circle to the next
        for (let k = 0; k < 3; k++) {
          const a0 = k * (Math.PI * 2 / 3) - Math.PI / 2;
          const steps = 30;
          const span = (Math.PI * 2) / 3;
          const outerPts = [], innerPts = [];
          for (let i = 0; i <= steps; i++) {
            const u = i / steps;
            const a = a0 + u * span;
            // Sweeps smoothly along r ~ 0.78 outer arc, fat near origin circle and tapering cleanly to thin neck
            const rOut = 0.80 - 0.03 * Math.sin(u * Math.PI);
            const thick = 0.28 * Math.pow(1.0 - u, 1.45) + 0.055;
            const rIn = rOut - thick;
            outerPts.push([Math.cos(a) * rOut, Math.sin(a) * rOut]);
            innerPts.push([Math.cos(a) * rIn, Math.sin(a) * rIn]);
          }
          g.fillStyle = BLK;
          g.beginPath();
          g.moveTo(outerPts[0][0], outerPts[0][1]);
          for (let i = 1; i <= steps; i++) g.lineTo(outerPts[i][0], outerPts[i][1]);
          for (let i = steps; i >= 0; i--) g.lineTo(innerPts[i][0], innerPts[i][1]);
          g.closePath();
          g.fill();
        }

        // 3 bold hollow circular heads sitting cleanly at 12:00, 4:00, 8:00
        for (let k = 0; k < 3; k++) {
          const a = k * (Math.PI * 2 / 3) - Math.PI / 2;
          const x = Math.cos(a) * 0.59;
          const y = Math.sin(a) * 0.59;
          g.fillStyle = BLK;
          g.beginPath();
          g.arc(x, y, 0.24, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = RED;
          g.beginPath();
          g.arc(x, y, 0.145, 0, Math.PI * 2);
          g.fill();
        }
        fillDisk(0.19, BLK);
        drawOuterRim(0.082);
        break;
      }

      // -------------------------------------------------------------------
      // 02. Izuna Uchiha (HUGE black central disc + small red center dot + 3 bold radial bars at 12/4/8)
      // -------------------------------------------------------------------
      case "izuna": {
        fillDisk(1.0, RED);
        g.fillStyle = BLK;
        for (let k = 0; k < 3; k++) {
          g.save();
          g.rotate(k * (Math.PI * 2 / 3));
          g.fillRect(-0.125, -0.96, 0.25, 0.96);
          g.restore();
        }
        // Huge central black disc with small crisp red center dot (leaving sleek outer red crescents)
        fillDisk(0.56, BLK);
        fillDisk(0.135, RED);
        drawOuterRim(0.072);
        break;
      }

      // -------------------------------------------------------------------
      // 02. Indra Otsutsuki (Manga Ch.462 continuous spiral)
      // -------------------------------------------------------------------
      case "indra": {
        fillDisk(1.0, RED);
        g.strokeStyle = BLK;
        g.lineWidth = 0.082;
        g.lineCap = "round";
        g.beginPath();
        const turns = 3.15;
        const maxTheta = turns * Math.PI * 2;
        for (let i = 0; i <= 240; i++) {
          const th = (i / 240) * maxTheta;
          const r = 0.03 + (th / maxTheta) * 0.85;
          const x = Math.cos(th) * r;
          const y = Math.sin(th) * r;
          if (i === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.stroke();
        drawOuterRim(0.085);
        break;
      }

      // -------------------------------------------------------------------
      // 02. Shin Uchiha (large solid black disc + 3 sharp spikes at 12/4/8 + concentric ring at r=0.73)
      // -------------------------------------------------------------------
      case "shin": {
        fillDisk(1.0, RED);
        // Concentric thin ring encircling the black disc & crossing midway through the 3 spikes!
        g.strokeStyle = BLK;
        g.lineWidth = 0.023;
        g.beginPath();
        g.arc(0, 0, 0.73, 0, Math.PI * 2);
        g.stroke();

        // Large solid black central disc + 3 sharp straight-sided triangular spikes stopping cleanly at r=0.87
        fillDisk(0.55, BLK);
        g.fillStyle = BLK;
        for (let k = 0; k < 3; k++) {
          g.save();
          g.rotate(k * (Math.PI * 2 / 3));
          g.beginPath();
          g.moveTo(0, -0.87);
          g.lineTo(0.185, -0.49);
          g.lineTo(-0.185, -0.49);
          g.closePath();
          g.fill();
          g.restore();
        }
        drawOuterRim(0.078);
        break;
      }

      // -------------------------------------------------------------------
      // 03. Sarada Uchiha (RED background + 8 outward BLACK sun triangles + big red center + black pupil)
      // -------------------------------------------------------------------
      case "sarada": {
        fillDisk(1.0, RED);
        // 8 bold outward-pointing black triangles forming the sun crown around a big red central circle
        g.fillStyle = BLK;
        for (let k = 0; k < 8; k++) {
          g.save();
          g.rotate(k * (Math.PI / 4));
          g.beginPath();
          g.moveTo(0, -0.93);
          g.lineTo(0.20, -0.45);
          g.lineTo(-0.20, -0.45);
          g.closePath();
          g.fill();
          g.restore();
        }
        // Large clean red center disc enclosing the black pupil
        fillDisk(0.50, RED);
        fillDisk(0.195, BLK);
        drawOuterRim(0.075);
        break;
      }

      // -------------------------------------------------------------------
      // 03. Fugaku Uchiha (center ring + 3 sweeping curved arcs to rim + 3 dots in sectors)
      // -------------------------------------------------------------------
      case "fugaku": {
        fillDisk(1.0, RED);
        // 3 bold curved arcs sweeping directly out from the central ring to the outer rim
        g.strokeStyle = BLK;
        g.lineWidth = 0.078;
        g.lineCap = "round";
        for (let k = 0; k < 3; k++) {
          g.save();
          g.rotate(k * (Math.PI * 2 / 3));
          g.beginPath();
          g.moveTo(0.0, -0.24);
          g.bezierCurveTo(-0.18, -0.46, -0.32, -0.72, -0.58, -0.82);
          g.stroke();

          // Companion bold black dot nestled in each crimson sector
          g.fillStyle = BLK;
          g.beginPath();
          g.arc(0.42, -0.40, 0.125, 0, Math.PI * 2);
          g.fill();
          g.restore();
        }
        // Bullseye center: black ring -> red ring -> black pupil
        fillDisk(0.27, BLK);
        fillDisk(0.20, RED);
        fillDisk(0.105, BLK);
        drawOuterRim(0.085);
        break;
      }

      // -------------------------------------------------------------------
      // 03. Naori Uchiha (black background + 3 separated red circles + subtle hairline ring + black pupil)
      // -------------------------------------------------------------------
      case "naori": {
        fillDisk(1.0, BLK);
        for (let k = 0; k < 3; k++) {
          const a = k * (Math.PI * 2 / 3) - Math.PI / 2;
          const x = Math.cos(a) * 0.48;
          const y = Math.sin(a) * 0.48;
          g.fillStyle = RED;
          g.beginPath();
          g.arc(x, y, 0.39, 0, Math.PI * 2);
          g.fill();
        }
        // Subtle hairline dark-red ring passing cleanly through all 3 red lobes
        g.strokeStyle = isThumb ? "rgba(45, 0, 2, 0.55)" : "rgb(175, 0, 0)";
        g.lineWidth = 0.024;
        g.beginPath();
        g.arc(0, 0, 0.52, 0, Math.PI * 2);
        g.stroke();

        fillDisk(0.21, BLK);
        break;
      }

      // -------------------------------------------------------------------
      // 03. Naka Uchiha (Measured 1:1 exact contour from reference: 3 broad clockwise red leaves + tight ring & sleek pupil)
      // -------------------------------------------------------------------
      case "naka": {
        fillDisk(1.0, BLK);
        // Continuous 3-fold symmetric red pinwheel matching measured polar profile (valley r=0.50 @ 12° -> tip r=0.94 @ 120°)
        g.fillStyle = RED;
        g.beginPath();
        const steps = 28;
        for (let k = 0; k < 3; k++) {
          const base = k * (Math.PI * 2 / 3);
          const aStart = base + (12 * Math.PI) / 180;
          const aTip   = base + (120 * Math.PI) / 180;
          const aNext  = base + (132 * Math.PI) / 180;

          for (let i = 0; i <= steps; i++) {
            const u = i / steps;
            const a = aStart + u * (aTip - aStart);
            const r = 0.50 + 0.44 * Math.pow(u, 1.38);
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (k === 0 && i === 0) g.moveTo(px, py);
            else g.lineTo(px, py);
          }

          // Smooth concave hook returning from sharp tip (120°, 0.94) through (114°, 0.72) into next valley (132°, 0.50)
          const c1a = base + (113 * Math.PI) / 180, c1r = 0.78;
          const c2a = base + (116 * Math.PI) / 180, c2r = 0.54;
          g.bezierCurveTo(
            Math.cos(c1a) * c1r, Math.sin(c1a) * c1r,
            Math.cos(c2a) * c2r, Math.sin(c2a) * c2r,
            Math.cos(aNext) * 0.50, Math.sin(aNext) * 0.50
          );
        }
        g.closePath();
        g.fill();

        // Tight delicate black circle (r=0.195) & sleek center black pupil (r=0.105)
        g.strokeStyle = BLK;
        g.lineWidth = 0.022;
        g.beginPath();
        g.arc(0, 0, 0.195, 0, Math.PI * 2);
        g.stroke();
        fillDisk(0.105, BLK);
        break;
      }

      // -------------------------------------------------------------------
      // 03. Rai Uchiha (camera-aperture: 3 thick tapered black arcs + 3 thin curved lines around ringed center)
      // -------------------------------------------------------------------
      case "rai": {
        fillDisk(1.0, RED);
        g.fillStyle = BLK;
        g.strokeStyle = BLK;
        for (let k = 0; k < 3; k++) {
          g.save();
          g.rotate(k * (Math.PI * 2 / 3));
          // Thick tapered aperture wedge sweeping from outer rim tangentially into the center ring (r = 0.34)
          g.beginPath();
          g.moveTo(-0.32, -0.94);
          g.quadraticCurveTo(-0.54, -0.42, -0.33, 0.08);
          g.quadraticCurveTo(-0.34, -0.38, -0.02, -0.96);
          g.closePath();
          g.fill();

          // Alternating thin curved aperture line (60° offset) from outer rim to center ring
          g.save();
          g.rotate(Math.PI / 3);
          g.lineWidth = 0.032;
          g.beginPath();
          g.moveTo(-0.18, -0.95);
          g.quadraticCurveTo(-0.42, -0.44, -0.34, 0.02);
          g.stroke();
          g.restore();
          g.restore();
        }
        // Clean ringed red center circle + small black pupil
        fillDisk(0.34, RED);
        g.strokeStyle = BLK;
        g.lineWidth = 0.038;
        g.beginPath();
        g.arc(0, 0, 0.34, 0, Math.PI * 2);
        g.stroke();
        fillDisk(0.09, BLK);
        drawOuterRim(0.08);
        break;
      }

      // -------------------------------------------------------------------
      // 03. Baru Uchiha (BLACK bg + 3 large asymmetric outer red crescents + full-span red triangle + black pupil)
      // -------------------------------------------------------------------
      case "baru": {
        fillDisk(1.0, BLK);
        // 3 large sweeping red circular lobes hugging the leading 75% of each triangle edge (leaving bold black corners!)
        g.fillStyle = RED;
        for (let k = 0; k < 3; k++) {
          g.save();
          g.rotate(k * (Math.PI * 2 / 3));
          g.beginPath();
          g.arc(-0.36, -0.34, 0.56, 0, Math.PI * 2);
          g.fill();
          g.restore();
        }
        // Outer black ring trims the lobes cleanly into crescents
        drawOuterRim(0.095);

        // Full-span crisp red equilateral triangle whose 3 vertices touch the outer rim at 12:00 / 4:00 / 8:00
        g.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = k * (Math.PI * 2 / 3) - Math.PI / 2;
          const x = Math.cos(a) * 0.93;
          const y = Math.sin(a) * 0.93;
          if (k === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.closePath();
        g.fillStyle = RED;
        g.fill();
        g.strokeStyle = BLK;
        g.lineWidth = 0.052;
        g.lineJoin = "miter";
        g.stroke();

        fillDisk(0.19, BLK);
        break;
      }

      // -------------------------------------------------------------------
      // 03. Hikari / Nanashi Uchiha (3 double-barbed hooked boomerang claws touching outer rim)
      // -------------------------------------------------------------------
      case "hikari": {
        fillDisk(1.0, RED);
        g.fillStyle = BLK;
        for (let k = 0; k < 3; k++) {
          g.save();
          g.rotate(k * (Math.PI * 2 / 3));
          // Bold elbow touching outer rim at ~11:30, splitting into 1 sharp inner hook + 1 sharp outer rim crescent
          g.beginPath();
          // Start at inner hook tip curving around pupil
          g.moveTo(0.24, 0.16);
          // Inner edge sweeping out to elbow on rim
          g.bezierCurveTo(0.24, -0.18, 0.18, -0.58, -0.10, -0.94);
          // Sweeping outer rim crescent arm curving counter-clockwise to needle tip
          g.bezierCurveTo(-0.56, -0.82, -0.86, -0.44, -0.82, 0.08);
          // Concave cutout inside the hook returning back to the elbow ridge
          g.bezierCurveTo(-0.68, -0.34, -0.42, -0.58, -0.12, -0.58);
          // Sweeping back inward along the inner claw back to the inner hook tip
          g.bezierCurveTo(0.10, -0.34, 0.18, -0.06, 0.24, 0.16);
          g.closePath();
          g.fill();
          g.restore();
        }
        fillDisk(0.15, BLK);
        drawOuterRim(0.075);
        break;
      }

      // -------------------------------------------------------------------
      // 04. Sasuke's 6-Tomoe Rinnegan (bold crisp 6 tomoe hugging inner 2 concentric rings)
      // -------------------------------------------------------------------
      case "sasuke_rinne": {
        fillDisk(1.0, RED);
        fillDisk(0.09, BLK);
        const rings = [0.24, 0.41, 0.57, 0.72, 0.86, 0.96];
        g.strokeStyle = BLK;
        g.lineWidth = 0.028;
        for (const rr of rings) {
          g.beginPath();
          g.arc(0, 0, rr, 0, Math.PI * 2);
          g.stroke();
        }
        // Dedicated tangential ring-hugging magatama so all 6 tomoe are bold & never cross neighboring rings
        const drawRinneTomoe = (rRing, ang, headR, span) => {
          const steps = 20;
          g.fillStyle = BLK;
          g.beginPath();
          g.arc(Math.cos(ang) * rRing, Math.sin(ang) * rRing, headR, 0, Math.PI * 2);
          g.fill();
          const outP = [], inP = [];
          for (let i = 0; i <= steps; i++) {
            const u = i / steps;
            const a = ang + u * span;
            const rO = rRing + headR * (0.92 * Math.cos(u * Math.PI * 0.55) - 0.30 * u * u);
            const thick = headR * 1.48 * Math.pow(1.0 - u, 1.65);
            const ca = Math.cos(a), sa = Math.sin(a);
            outP.push([ca * rO, sa * rO]);
            inP.push([ca * (rO - thick), sa * (rO - thick)]);
          }
          g.beginPath();
          g.moveTo(outP[0][0], outP[0][1]);
          for (let i = 1; i <= steps; i++) g.lineTo(outP[i][0], outP[i][1]);
          for (let i = steps; i >= 0; i--) g.lineTo(inP[i][0], inP[i][1]);
          g.closePath();
          g.fill();
        };
        // 3 bold tomoe on 1st inner ring (12:00 / 4:00 / 8:00) + 3 staggered on 2nd ring (2:00 / 6:00 / 10:00)
        for (let k = 0; k < 3; k++) {
          drawRinneTomoe(rings[0], -Math.PI / 2 + k * (Math.PI * 2 / 3), 0.057, 0.93);
          drawRinneTomoe(rings[1], -Math.PI / 6 + k * (Math.PI * 2 / 3), 0.061, 0.74);
        }
        break;
      }

      // -------------------------------------------------------------------
      // 04. Rinnegan & Rinne Sharingan (LOCKED — untouched!)
      // -------------------------------------------------------------------
      case "rinnegan":
      case "rinne_sharingan": {
        fillDisk(1.0, RED);
        fillDisk(0.11, BLK);
        const rings = [0.24, 0.39, 0.54, 0.69, 0.84, 0.96];
        g.strokeStyle = BLK;
        g.lineWidth = 0.036;
        for (const rr of rings) {
          g.beginPath();
          g.arc(0, 0, rr, 0, Math.PI * 2);
          g.stroke();
        }
        g.fillStyle = BLK;
        if (eyeId === "rinne_sharingan") {
          // 9 Tomoe: 3 on each of the 3 inner rings
          for (let k = 0; k < 3; k++) {
            drawTomoeShape(g, rings[0], -Math.PI / 3 + k * (Math.PI * 2 / 3), 0.40, Math.PI * 0.42);
            drawTomoeShape(g, rings[1],  0.0          + k * (Math.PI * 2 / 3), 0.46, Math.PI * 0.42);
            drawTomoeShape(g, rings[2], -Math.PI / 3 + k * (Math.PI * 2 / 3), 0.50, Math.PI * 0.42);
          }
        }
        break;
      }
    }

    g.restore();
  }

  // =========================================================================
  // 3. RASTERIZE ACTIVE EYE INTO 512x512 FAST LOOKUP MASK
  // =========================================================================
  const MASK_SIZE = 512;
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = MASK_SIZE;
  maskCanvas.height = MASK_SIZE;
  const maskCtx = maskCanvas.getContext("2d", { willReadFrequently: true });
  let irisMask = new Uint8Array(MASK_SIZE * MASK_SIZE);

  function rebuildIrisMask(eyeId) {
    drawEyeVector(maskCtx, MASK_SIZE, eyeId, false);
    const data = maskCtx.getImageData(0, 0, MASK_SIZE, MASK_SIZE).data;
    for (let i = 0, p = 0; i < irisMask.length; i++, p += 4) {
      irisMask[i] = data[p]; // Red channel: 255 = colored pigment, 0 = black ink
    }
  }

  // =========================================================================
  // 4. PRE-RENDERED GLYPH ATLAS & PROCEDURAL XEROX SKIN
  // =========================================================================
  const cfg = {
    eyeIndex: 2, // default: 三勾玉写轮眼
    accent: DEFAULT_CRIMSON.slice(),
    asciiDetail: 268,
    eyeSize: 1.00,
    mouseSens: 1.0,
    autoBlink: true,
    blinkSpeed: 0.58,
    blinkInterval: 7.8,
    bloodTear: false,
    autoSpin: true,
    antiFlicker: false,
  };

  const RAMP_RAW  = " .'`^,:;i!l><~+-_?][}{1)(|/tfjrxnvczXJCLQ0OZmwq*#MW&8%B@$";
  const RAMP_SOFT = " .·:-=+*#%@";
  let activeRamp = RAMP_RAW;
  let activeRampLen = activeRamp.length;

  const PAL_GRAY = 16;
  const PAL_ACC  = 16;
  const PAL_MIX  = 16;
  const PAL_TOTAL = PAL_GRAY + PAL_ACC + PAL_MIX;
  const atlasCanvas = document.createElement("canvas");
  const atlasCtx = atlasCanvas.getContext("2d");
  let atlasCellW = 6, atlasCellH = 9;

  function buildGlyphAtlas() {
    activeRamp = cfg.antiFlicker ? RAMP_SOFT : RAMP_RAW;
    activeRampLen = activeRamp.length;
    atlasCellW = Math.max(4, Math.ceil(CELL_W));
    atlasCellH = Math.max(6, Math.ceil(CELL_H));
    atlasCanvas.width = activeRampLen * atlasCellW;
    atlasCanvas.height = PAL_TOTAL * atlasCellH;

    atlasCtx.clearRect(0, 0, atlasCanvas.width, atlasCanvas.height);
    atlasCtx.font = `${cfg.antiFlicker ? "" : "bold "}${FONT_SIZE}px Consolas, "Courier New", monospace`;
    atlasCtx.textBaseline = "top";
    atlasCtx.textAlign = "left";

    const [ar, ag, ab] = cfg.accent;
    const dim = cfg.antiFlicker ? 0.80 : 1.0;

    for (let p = 0; p < PAL_TOTAL; p++) {
      let r = 0, g = 0, b = 0;
      if (p < PAL_GRAY) {
        const k = (0.16 + (p / (PAL_GRAY - 1)) * 0.78) * dim;
        r = k * 0.95; g = k * 0.96; b = k * 0.99;
      } else if (p < PAL_GRAY + PAL_ACC) {
        const idx = p - PAL_GRAY;
        const k = (0.16 + (idx / (PAL_ACC - 1)) * 0.94) * (cfg.antiFlicker ? 0.86 : 1.0);
        r = Math.min(1, ar * k);
        g = Math.min(1, (ag + 0.012) * k);
        b = Math.min(1, (ab + 0.016) * k);
      } else {
        const idx = p - (PAL_GRAY + PAL_ACC);
        const m = idx / (PAL_MIX - 1);
        r = Math.min(1, (ar * 0.96 * (1 - m) + 0.90 * m) * dim);
        g = Math.min(1, ((ag + 0.02) * (1 - m) + 0.90 * m) * dim);
        b = Math.min(1, ((ab + 0.025) * (1 - m) + 0.93 * m) * dim);
      }
      atlasCtx.fillStyle = `rgb(${(r * 255) | 0},${(g * 255) | 0},${(b * 255) | 0})`;
      const py = p * atlasCellH;
      for (let i = 1; i < activeRampLen; i++) {
        atlasCtx.fillText(activeRamp[i], i * atlasCellW, py);
      }
    }
  }

  // Procedural gothic xerox skin texture
  const texW = 512, texH = 512;
  const texData = new Uint8ClampedArray(texW * texH * 4);
  function hashNoise(x, y, s) {
    return 0.5 + 0.5 * (
      Math.sin(x * 2.3 + y * 3.1 + s) * 0.45 +
      Math.cos(x * 5.7 - y * 4.9 + s * 1.6) * 0.30 +
      Math.sin(x * 13.1 + y * 11.7 - s * 2.1) * 0.15 +
      Math.cos(x * 27.3 - y * 23.9 + s * 0.7) * 0.10
    );
  }
  function smoothstep(e0, e1, x) {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0 + 1e-6)));
    return t * t * (3 - 2 * t);
  }

  (() => {
    for (let y = 0; y < texH; y++) {
      const v = y / (texH - 1);
      for (let x = 0; x < texW; x++) {
        const u = x / (texW - 1);
        const fbm =
          0.52 * hashNoise(u * 6.5, v * 6.5, 1.3) +
          0.32 * hashNoise(u * 14.0, v * 14.0, 3.7) +
          0.16 * hashNoise(u * 29.0, v * 29.0, 7.1);
        const duC = u - 0.26, dvC = v - 0.78;
        const duB = u - 0.72, dvB = v - 0.22;
        const cheekBias = Math.exp(-(duC * duC / 0.08 + dvC * dvC / 0.06)) * 0.42;
        const browBias = Math.exp(-(duB * duB / 0.10 + dvB * dvB / 0.05)) * 0.24;
        const skinV = Math.max(0, Math.min(1, fbm * 0.88 + cheekBias + browBias - 0.16));
        const p = (y * texW + x) * 4;
        texData[p]     = (Math.min(1, skinV * 1.12) * 255) | 0;
        texData[p + 1] = (Math.max(0, Math.min(1, (skinV - 0.28) * 1.25)) * 255) | 0;
        texData[p + 2] = (Math.max(0, Math.min(1, (skinV - 0.26) * 1.25)) * 255) | 0;
        texData[p + 3] = 255;
      }
    }
  })();

  let sr = 0.35, sg = 0.08, sb = 0.09;
  function sampleTexBilinear(u, v) {
    const fx = Math.max(0, Math.min(texW - 1.001, u * (texW - 1)));
    const fy = Math.max(0, Math.min(texH - 1.001, v * (texH - 1)));
    const x0 = fx | 0, y0 = fy | 0;
    const dx = fx - x0, dy = fy - y0;
    const w00 = (1 - dx) * (1 - dy), w10 = dx * (1 - dy);
    const w01 = (1 - dx) * dy,       w11 = dx * dy;
    const p00 = (y0 * texW + x0) * 4;
    const p10 = p00 + 4;
    const p01 = p00 + texW * 4;
    const p11 = p01 + 4;
    const inv = 1 / 255;
    sr = (texData[p00] * w00 + texData[p10] * w10 + texData[p01] * w01 + texData[p11] * w11) * inv;
    sg = (texData[p00 + 1] * w00 + texData[p10 + 1] * w10 + texData[p01 + 1] * w01 + texData[p11 + 1] * w11) * inv;
    sb = (texData[p00 + 2] * w00 + texData[p10 + 2] * w10 + texData[p01 + 2] * w01 + texData[p11 + 2] * w11) * inv;
  }

  // Precomputed per-cell LUT
  let W = 0, H = 0, eyeCols = 300, eyeRows = 120;
  let CELL_W = 6, CELL_H = 9, FONT_SIZE = 9, offX = 0, offY = 0;
  let grain, tAx, tAy, tNx, tNy, tNz, tTiltX, tTiltY, tArch, tSkinN, tLashU, tLashL, tVignette, tPullMask;
  let rowShift = new Int16Array(400);

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.0);
    W = 1536;
    H = 864;
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = false;

    eyeCols = cfg.asciiDetail;
    CELL_W = W / eyeCols;
    CELL_H = CELL_W * 1.46;
    eyeRows = Math.max(40, Math.ceil(H / CELL_H));
    FONT_SIZE = Math.max(6, Math.round(CELL_H * 1.08));
    offX = 0;
    offY = Math.floor((H - eyeRows * CELL_H) * 0.5);

    const n = eyeCols * eyeRows;
    grain = new Float32Array(n);
    tAx = new Float32Array(n);
    tAy = new Float32Array(n);
    tNx = new Float32Array(n);
    tNy = new Float32Array(n);
    tNz = new Float32Array(n);
    tTiltX = new Float32Array(n);
    tTiltY = new Float32Array(n);
    tArch = new Float32Array(n);
    tSkinN = new Float32Array(n);
    tLashU = new Float32Array(n);
    tLashL = new Float32Array(n);
    tVignette = new Float32Array(n);
    tPullMask = new Float32Array(n);
    rowShift = new Int16Array(eyeRows + 4);

    const unitPx = Math.min(W * 0.5625, H) * 0.50 * cfg.eyeSize;
    const invUnit = 1.0 / Math.max(10, unitPx);
    const halfW = W * 0.5, halfH = H * 0.5;
    const rSphere = 1.18, rSphere2 = rSphere * rSphere, invR = 1.0 / rSphere;
    let s = 6661337;

    for (let r = 0; r < eyeRows; r++) {
      const py = offY + (r + 0.5) * CELL_H;
      const ay = (py - halfH) * invUnit;
      const nyScreen = (py - halfH) / Math.max(1, halfH);
      for (let c = 0; c < eyeCols; c++) {
        const idx = r * eyeCols + c;
        const px = (c + 0.5) * CELL_W;
        const ax = (px - halfW) * invUnit;
        const nxScreen = (px - halfW) / Math.max(1, halfW);

        tAx[idx] = ax;
        tAy[idx] = ay;
        tNx[idx] = ax * invR;
        tNy[idx] = ay * invR;
        const r2 = ax * ax + ay * ay;
        tNz[idx] = r2 < rSphere2 ? Math.sqrt(rSphere2 - r2) * invR : 0.0;

        const tx = ax * 0.97 + ay * 0.19;
        const ty = -ax * 0.19 + ay * 0.97;
        tTiltX[idx] = tx;
        tTiltY[idx] = ty;
        const abx = Math.abs(tx);
        if (abx < 1.46) {
          const u = 1.0 - (tx / 1.46) * (tx / 1.46);
          tArch[idx] = Math.pow(Math.max(0, u), 0.86);
        } else {
          tArch[idx] = 0.0;
        }

        tPullMask[idx] = smoothstep(1.68, 0.95, abx) * smoothstep(1.55, 0.35, Math.abs(ty));
        const ed = Math.hypot(nxScreen * 0.92, nyScreen * 0.96);
        tVignette[idx] = 1.0 - smoothstep(0.68, 1.18, ed) * 0.82;
        tSkinN[idx] = hashNoise(ax * 7.8, ay * 8.8, 2.4);

        tLashU[idx] =
          Math.sin(tx * 28.0 + Math.sin(ty * 17.0) * 2.2) +
          0.62 * Math.cos(tx * 53.0 - ty * 12.0) +
          0.25 * Math.sin(tx * 89.0 + ty * 7.0);
        tLashL[idx] =
          Math.sin(tx * 24.0 - Math.cos(ty * 15.0) * 1.9) +
          0.55 * Math.cos(tx * 47.0 + ty * 11.0);

        s = (s * 1664525 + 1013904223) >>> 0;
        grain[idx] = ((s / 4294967296) - 0.5) * 0.12;
      }
    }
    buildGlyphAtlas();
  }

  resize();
  let current = null;
  function setEye(item) {
    if (current === item.id) return;
    current = item.id;
    const newAcc = item.accent ? item.accent.slice() : DEFAULT_CRIMSON.slice();
    const accentChanged =
      Math.abs(newAcc[0] - cfg.accent[0]) > 0.01 ||
      Math.abs(newAcc[1] - cfg.accent[1]) > 0.01 ||
      Math.abs(newAcc[2] - cfg.accent[2]) > 0.01;
    cfg.accent = newAcc;
    if (accentChanged) buildGlyphAtlas();

    rebuildIrisMask(item.id);

  }
  function paint(id,t,age,params) {
    const curItem = ALL_EYES.find(e => e.id === id);
    setEye(curItem);
    const proximity = .83;
    const strength = params.noAwaken ? 0 : (params.strength ?? .36);
    const clickPulse = strength*Math.max(0,.72-2.1*age);
    const glitchPulse = 0;
    const awakenPulse = strength*Math.max(0,1-1.7*age);
    const threat = Math.min(1.35,proximity*.80+clickPulse*.90+awakenPulse*.75);
    const base = curItem.spin + proximity*1.45;
    const spinAngle = params.angle ?? (curItem.spin ? base*age+(8.8-base)*(1-Math.exp(-2.8*age))/2.8 : 0);
    const pitch = params.pitch, yaw = params.yaw, manualBlink = params.blink;
    cfg.bloodTear = params.tear;
    const baseOpen = .855 + 0.13 * clickPulse - 0.04 * proximity;
    const lidOpen = Math.max(0.0, Math.min(0.95, baseOpen * (1.0 - manualBlink)));
    const openFactor = Math.min(1.0, lidOpen / 0.30);

    ctx.fillStyle = "#030304";
    ctx.fillRect(0, 0, W, H);

    rowShift.fill(0);
    if (!cfg.antiFlicker && glitchPulse > 0.05) {
      let seed = ((t * 48) | 0) * 2654435761;
      const count = (6 + glitchPulse * 20) | 0;
      for (let k = 0; k < count; k++) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const rr = 2 + (seed % (eyeRows - 4));
        seed = (seed * 1664525 + 1013904223) >>> 0;
        rowShift[rr] = ((seed % 45) - 22);
      }
    }

    const cy = Math.cos(-yaw), sy = Math.sin(-yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cosSpin = Math.cos(-spinAngle), sinSpin = Math.sin(-spinAngle);
    const isFullEye = Boolean(curItem.fullEye);
    const patternRadius = (isFullEye ? .409 : .261)*(1+(params.focus ?? 0));
    const invPatRad = 1.0 / patternRadius;
    const irisOuter = patternRadius;
    const gazeLidShift = pitch * 0.30;
    const cornerY = gazeLidShift * 0.22;
    const cw = atlasCellW, ch = atlasCellH;
    const blinkPull = (0.855 - lidOpen) * 0.20;
    const halfMask = MASK_SIZE * 0.5;
    const maskLimit = MASK_SIZE - 1;

    for (let r = 0; r < eyeRows; r++) {
      const py = (offY + r * CELL_H) | 0;
      const shC = rowShift[r];
      const rowOff = r * eyeCols;
      ctx.fillStyle = isFullEye ? "#483e66" : "#54030a";
      const rowBoost = (glitchPulse > 0.05 && shC !== 0 && (r % 3 === 0)) ? glitchPulse * 0.45 : 0.0;

      for (let c = 0; c < eyeCols; c++) {
        const sc = shC === 0 ? c : (c - shC + eyeCols) % eyeCols;
        const idx = rowOff + sc;

        const ax = tAx[idx], ay = tAy[idx];
        const tiltX = tTiltX[idx], tiltY = tTiltY[idx];
        const absTiltX = Math.abs(tiltX);
        const arch = tArch[idx];

        // The upper lid travels further than the lower one when they meet.
        const midShift = (gazeLidShift * .38 * openFactor + .294 * manualBlink) * arch;
        const upperY = cornerY + midShift - lidOpen * 0.90 * arch;
        const lowerY = cornerY + midShift + lidOpen * 0.78 * arch;
        const insideLids = (lidOpen > 0.012) && (tiltY > upperY) && (tiltY < lowerY) && (absTiltX < 1.46);

        let toneMode = 0;
        let lum = 0.02;
        let mixWhite = 0.0;

        if (insideLids) {
          const nx = tNx[idx], ny = tNy[idx], nz = tNz[idx];
          const x1 = nx * cy + nz * sy;
          const z1 = -nx * sy + nz * cy;
          const y2 = ny * cp - z1 * sp;
          const z2 = ny * sp + z1 * cp;

          const proj = 0.54 / Math.max(0.35, z2 + 0.50);
          const du = x1 * proj;
          const dv = y2 * proj;
          const rad = Math.hypot(du, dv);
          const ang = Math.atan2(dv, du);

          if (isFullEye || rad < irisOuter) {
            // Rotate iris coordinates by current Sharingan spin angle & sample 512x512 exact vector mask
            const reflex = 1 - (params.dilate ?? 0) * Math.max(0,1-rad*invPatRad*2);
            const rx = (du * cosSpin - dv * sinSpin) * invPatRad * reflex;
            const ry = (du * sinSpin + dv * cosSpin) * invPatRad * reflex;
            const mxPix = ((rx * 0.49 + 0.5) * MASK_SIZE) | 0;
            const myPix = ((ry * 0.49 + 0.5) * MASK_SIZE) | 0;

            let maskVal = 0;
            if (mxPix >= 0 && mxPix <= maskLimit && myPix >= 0 && myPix <= maskLimit && (!isFullEye || rad < patternRadius * .98)) {
              maskVal = irisMask[myPix * MASK_SIZE + mxPix];
            } else if (isFullEye) {
              // Beyond outermost drawn ring of Rinnegan: continue subtle concentric ripple
              const wave = Math.abs(Math.sin((rad/patternRadius-.96)*20.96));
              maskVal = wave > 0.24 ? 213 : 0;
            }

            if (maskVal < 115) {
              // Razor-sharp ink-black Sharingan motif cutout
              lum = 0.01;
            } else {
              // Rich Gothic Xerox radial iris texture modulated by subtle mask shading (delicate ring & depth)
              ctx.fillRect((offX + c * CELL_W) | 0, py, cw, ch);
              const maskShade = 0.15 + 0.85 * (maskVal / 255.0);
              const normR = Math.min(1.0, rad * invPatRad);
              const az = ang - spinAngle;
              const fib = Math.abs(Math.sin(az*47+Math.sin(az*19+normR*9)*1.8+Math.sin(normR*21)*.64));
              const sphereShade = .68+.32*nz;
              const edgeShade = isFullEye ? (1.035 - normR * 0.21) : (.61+.39*smoothstep(.96,.63,normR));
              toneMode = 1;
              const sweep = params.wave ?? -2;
              const ring = Math.max(0,1-Math.abs(rad*invPatRad-sweep)*6.7);
              lum = Math.min(.99, ((isFullEye ? .78+.14*fib : .64+.32*fib)+.18*ring) * maskShade * sphereShade * edgeShade * (1.0 + .17 * threat));
              if(ring>.05){
                toneMode=2;
                mixWhite=ring*(isFullEye?.46:.34);
              }

              if (awakenPulse > 0.06) {
                toneMode = 2;
                mixWhite = Math.min(0.62, awakenPulse * 0.50);
                lum = Math.min(1.0, lum + awakenPulse * 0.24);
              }
            }
          } else {
            // Sclera with gothic crimson veins
            const uIris = 0.50 + du;
            const vIris = 0.50 + dv;
            const mainVeins = Math.pow(Math.abs(Math.sin(ang * 15.0 + Math.sin(rad * 24.0) * 2.3)), 10.0);
            const microVeins = 0.55 * Math.pow(Math.abs(Math.sin(ang * 31.0 - Math.cos(rad * 36.0) * 1.9)), 12.0);
            const veinBoost = cfg.bloodTear ? 1.45 : 1.0;
            const veins = Math.min(1.0, (mainVeins + microVeins) * veinBoost * smoothstep(irisOuter, irisOuter + 0.16, rad));

            const splat = hashNoise(uIris * 28.0, vIris * 28.0, 3.1);
            const scratch = (Math.abs(Math.sin(vIris * 120.0 + Math.cos(uIris * 18.0))) > 0.968) && (splat > 0.62);
            if (splat > 0.89 || scratch) {
              lum = 0.02;
            } else {
              const sh = Math.max(0.18, Math.min(0.94, 0.95 - (rad - irisOuter) * 1.18 - 0.22 * (1.0 - nz)));
              if (veins > 0.24) {
                toneMode = 1;
                lum = Math.min(0.88, sh * 0.78 + veins * 0.35);
              } else if (veins > 0.13) {
                toneMode = 2;
                lum = sh * 0.90;
                mixWhite = Math.max(0.0, 1.0 - veins * 2.5);
              } else {
                toneMode = 0;
                lum = sh;
              }
            }
          }

          // Dual corneal specular glints positioned cleanly off-center
          const light = params.mirror ? -1 : 1;
          const s1dx = ax + light*.398 - yaw * .49, s1dy = ay + .282 - pitch * .44;
          const s2dx = ax + light*.296 - yaw * .48, s2dy = ay + .36 - pitch * .43;
          const glint = Math.min(1.0,
            1.44*Math.exp(-(s1dx*s1dx*.83+s1dy*s1dy*1.36+s1dx*s1dy*.85*light)/.0024) +
            .95 * Math.exp(-(s2dx*s2dx+s2dy*s2dy)/.00081)
          );
          if (glint > 0.32) {
            toneMode = 0;
            lum = Math.min(1.0, Math.max(lum, glint * 1.04));
          }

          const lidSh = smoothstep(0.0, 0.14, tiltY - upperY) * smoothstep(0.0, 0.06, lowerY - tiltY);
          lum *= (.23 + .77 * lidSh) * (1-.26*(1-smoothstep(.05,.35,tiltY-upperY)));
        } else {
          // Outer Gothic Xerox skin + tangled lashes + optional blood tear
          let inkBlack = false;
          if (absTiltX < 1.48) {
            const rimScale = 0.65 + 0.35 * arch;
            if (Math.abs(tiltY - upperY) < 0.042 * rimScale || Math.abs(tiltY - lowerY) < 0.032 * rimScale) {
              inkBlack = true;
            } else if (tiltY <= upperY + 0.04 && tiltY > upperY - 0.38 * (0.35 + 0.65 * arch) && absTiltX < 1.42) {
              if (tLashU[idx] > 0.28 + (upperY - tiltY) * 1.95) inkBlack = true;
            } else if (tiltY >= lowerY - 0.03 && tiltY < lowerY + 0.30 * (0.35 + 0.65 * arch) && absTiltX < 1.40) {
              if (tLashL[idx] > 0.38 + (tiltY - lowerY) * 2.25) inkBlack = true;
            }
          }

          if (!inkBlack) {
            const vig = tVignette[idx];
            const nearEye = smoothstep(2.45, 1.35, Math.abs(ax)) * smoothstep(1.85, 0.95, Math.abs(ay));
            let sLum = 0.0;
            if (nearEye > 0.01) {
              const midLid = (upperY + lowerY) * 0.5;
              const pullSign = Math.tanh((tiltY - midLid) * 8.0);
              const vShift = blinkPull * pullSign * tPullMask[idx];
              sampleTexBilinear(
                Math.max(0.02, Math.min(0.98, 0.50 + ax * 0.30)),
                Math.max(0.02, Math.min(0.98, 0.50 + ay * 0.40 + vShift))
              );
              const refSkin = 0.35 * sr + 0.50 * sg + 0.35 * tSkinN[idx];
              const outerSkin = tSkinN[idx] * 0.54;
              sLum = Math.min(1.0, (refSkin * nearEye + outerSkin * (1.0 - nearEye)) * vig);
            } else {
              sLum = Math.min(1.0, tSkinN[idx] * 0.52 * vig);
            }

            if (sLum > 0.63) {
              toneMode = 0;
              lum = 0.86 * vig;
            } else if (sLum > 0.27) {
              toneMode = 1;
              lum = Math.max(0.16, Math.min(0.58, sLum * 0.70 * (1.0 + 0.14 * threat)));
            }

            if (cfg.bloodTear && tiltY > lowerY + 0.01 && ay > 0.12 && ay < 0.53 + Math.min(1.5,age*1.22)) {
              const streamX = -0.30 + Math.sin(ay * 4.5 - t * 1.1) * 0.042 + Math.cos(ay * 10.0) * 0.014;
              const dStream = Math.abs(ax - streamX);
              const dripBulge = 0.028 * Math.pow(0.5 + 0.5 * Math.sin(ay * 5.2 - t * 3.0), 2.0);
              const width = 0.062 + dripBulge;
              if (dStream < width + 0.030) {
                const fade = smoothstep(2.15, 0.32, ay);
                if (dStream < width) {
                  const flow = 0.65 + 0.35 * Math.sin(ay * 16.0 - t * 6.0);
                  const core = smoothstep(width, width * 0.18, dStream);
                  const tearLum = (0.72 + 0.28 * flow) * core * fade;
                  if (tearLum > 0.18) {
                    if (dStream < width * 0.24 && flow > 0.86) {
                      toneMode = 2;
                      mixWhite = 0.42;
                      lum = Math.min(1.0, tearLum + 0.16);
                    } else {
                      toneMode = 1;
                      lum = Math.min(1.0, Math.max(lum, tearLum));
                    }
                  }
                } else {
                  lum *= 0.25;
                }
              }
            }
          }
        }

        if (rowBoost > 0) {
          lum = Math.min(1.0, lum + rowBoost);
          if (toneMode === 0) { toneMode = 2; mixWhite = 0.55; }
        }

        const grainAmt = cfg.antiFlicker ? 0.12 : 0.50;
        const density = Math.max(0, Math.min(1, lum + grain[idx] * grainAmt));
        if (density <= 0.09) continue;

        const chIdx = (density * (activeRampLen - 1)) | 0;
        if (chIdx === 0) continue;

        let palIdx = 0;
        if (toneMode === 0) {
          palIdx = Math.max(0, Math.min(PAL_GRAY - 1, (lum * (PAL_GRAY - 1)) | 0));
        } else if (toneMode === 1 || lum < 0.48) {
          palIdx = PAL_GRAY + Math.max(0, Math.min(PAL_ACC - 1, (lum * (PAL_ACC - 1)) | 0));
        } else {
          const effMix = mixWhite * Math.min(1.0, (lum - 0.35) / 0.65);
          palIdx = PAL_GRAY + PAL_ACC + Math.max(0, Math.min(PAL_MIX - 1, (effMix * (PAL_MIX - 1)) | 0));
        }

        ctx.drawImage(
          atlasCanvas,
          chIdx * cw, palIdx * ch, cw, ch,
          (offX + c * CELL_W) | 0, py, cw, ch
        );
      }
    }


    return canvas;
  }
  const icons = new Map();
  function icon(id) {
    if (!icons.has(id)) {
      const c = document.createElement('canvas');
      c.width=c.height=1350;
      drawEyeVector(c.getContext('2d'),1350,id,true);
      icons.set(id,c);
    }
    return icons.get(id);
  }
  return {paint,icon,catalog:ALL_EYES};
})();
