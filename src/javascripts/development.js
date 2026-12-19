import terrain from '../assets/development-terrain.webp'
import grading from '../assets/development-grade.webp'

/* Each roof is traced in the finished photograph's 1024 × 600 coordinate space.
   Heights are projected distances from the roof to its footprint in this view. */
(() => {
  const section = document.querySelector('.development');
  if (!section) return;
  const story = section.parentElement;
  const intro = story.querySelector('.fz-method');
  const frame = section.querySelector('.development-frame');
  const poster = frame.querySelector('img');
  const canvas = frame.querySelector('canvas');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const context = canvas.getContext('2d', {alpha: false});
  if (!context) return;

  story.classList.add('has-track');
  const width = 1024, height = 600;
  const roofs = [[], []];
  // Roof materials belong to the architectural rendering and match the final image.
  const colors = {
    rose: [189,128,127], sand: [202,188,174], blush: [232,212,206], white: [239,242,244]
  };
  let material = 'rose';
  function roof(wave, rise, outline) {
    const coords = outline.split(' ').map(pair => pair.split(',').map(Number));
    const base = Math.max(...coords.map(point => point[1])) + rise;
    roofs[wave].push({coords, rise, base, color: colors[material]});
  }
  function bar(wave, rise, x, y, ux, uy, vx, vy) {
    roof(wave, rise, [[x,y], [x+ux,y+uy], [x+ux+vx,y+uy+vy], [x+vx,y+vy]].map(p => p.join(',')).join(' '));
  }

  // The northern courtyard, its connecting wings and the first boulevard frontage.
  roof(0, 3, '379,175 447,191 522,153 530,168 452,202 376,183');
  bar(0, 12, 390,139, 43,-21, 7,9);
  bar(0, 16, 429,115, 44,-20, 7,10);
  bar(0, 19, 477,90, 43,-19, 4,11);
  roof(0, 36, '368,134 390,123 400,134 400,145 381,153 368,142');
  bar(0, 20, 421,112, 14,-6, 14,23);
  bar(0, 18, 467,85, 14,-6, 15,21);
  bar(0, 21, 513,71, 13,-5, 15,18);
  bar(0, 30, 430,153, 14,-6, 14,20);
  bar(0, 19, 478,116, 13,-5, 15,17);
  bar(0, 20, 491,154, 32,-14, 8,12);
  material = 'sand';
  bar(0, 17, 554,54, 60,-28, 12,13);
  bar(0, 26, 617,16, 12,-4, 15,17);
  bar(0, 26, 542,115, 12,-5, 14,21);
  bar(0, 20, 563,119, 78,-35, 10,13);
  bar(0, 16, 632,69, 12,-5, 18,22);
  bar(0, 14, 648,25, 12,-6, 8,11);

  bar(0, 35, 450,204, 20,-1, 2,12);
  bar(0, 34, 496,220, 18,-1, 2,13);
  bar(0, 31, 539,236, 19,-1, 1,13);
  bar(0, 32, 424,242, 19,-2, 1,14);
  bar(0, 8, 513,206, 44,13, -2,7);
  bar(0, 9, 430,285, 21,8, -3,7);
  bar(0, 25, 469,275, 15,6, -7,11);
  bar(0, 23, 495,270, 18,6, -6,12);
  bar(0, 16, 594,258, 18,7, -44,70);
  bar(0, 25, 620,268, 42,15, -6,12);
  bar(0, 8, 575,342, 43,16, -5,9);
  bar(0, 27, 699,281, 17,6, -51,82);

  // The small houses on the west side share a low podium.
  material = 'blush';
  const west = [[241,247],[253,254],[247,260],[238,269],[226,278],
    [266,260],[277,266],[289,271],[301,278],[314,285],[329,291],
    [221,305],[238,304],[251,299],[268,291],[285,290],[301,291],
    [268,303],[284,304],[300,302],[319,302],[336,298]];
  west.forEach(([x,y]) => bar(0, 4, x,y, 7,-1, 2,6));
  [[244,313,5,16],[261,311,3,14],[277,324,5,15],[298,323,6,22],[316,313,4,16]]
    .forEach(([x,y,vx,vy]) => bar(0, 6, x,y, 8,-2, vx,vy));

  // The southeast group: towers, low street walls, and the southern residential courts.
  material = 'sand';
  bar(1, 28, 771,300, 22,8, -8,12);
  bar(1, 25, 823,315, 23,8, -9,13);
  bar(1, 25, 851,347, 20,8, -8,12);
  bar(1, 24, 871,378, 20,8, -8,10);
  bar(1, 9, 669,380, 24,8, -5,8);
  bar(1, 22, 710,368, 18,6, -7,11);
  bar(1, 20, 736,363, 18,7, -7,10);
  bar(1, 9, 805,372, 23,8, -22,32);
  bar(1, 24, 770,402, 19,7, -7,11);
  material = 'rose';
  roof(1, 8, '820,448 824,441 839,435 858,432 870,437 873,446 866,455 845,462 828,461 821,456');

  material = 'white';
  const white = [
    [375,317,10,3,-10,17,7],[350,340,19,6,-5,10,13],
    [332,364,11,3,-9,16,8],[353,376,12,4,-10,17,8],
    [402,327,13,4,-14,22,10],[417,326,14,5,-12,20,10],
    [385,382,13,4,-11,19,9],[410,396,14,4,-5,9,15],
    [452,328,15,5,-6,10,15],[475,348,14,5,-7,11,12],
    [496,360,22,7,-9,13,39],[442,404,17,5,-13,22,9],
    [485,421,14,5,-15,23,9],[554,372,18,6,-7,10,15],
    [505,443,15,5,-6,10,10],[580,393,14,5,-18,28,12],
    [549,428,12,4,-10,17,9],[535,457,12,4,-9,16,10],
    [559,472,12,4,-9,16,10],[583,455,16,5,-6,10,9],
    [603,450,42,16,-4,8,9],[599,475,14,4,-12,19,11],
    [624,482,14,5,-11,19,10],[650,472,43,16,-5,8,10],
    [650,495,13,4,-12,19,11],[678,504,12,4,-11,17,10]
  ];
  white.forEach(([x,y,ux,uy,vx,vy,rise]) => bar(1,rise,x,y,ux,uy,vx,vy));
  material = 'blush';
  [[610,406],[631,414],[655,423],[678,430],[698,440]]
    .forEach(([x,y]) => bar(1,9,x,y,10,-3,6,21));
  roof(1, 8, '435,455 441,452 448,453 453,457 455,465 451,471 444,474 437,470 434,464');
  roofs.forEach(group => group.sort((a,b) => a.base - b.base));

  const clamp = value => Math.max(0, Math.min(1, value));
  function ease(value) {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  }
  function surface(points) {
    const path = new Path2D();
    path.moveTo(...points[0]);
    points.slice(1).forEach(p => path.lineTo(...p));
    path.closePath();
    return path;
  }
  function tone(rgb, factor) {
    return 'rgb('+rgb.map(value => Math.round(value*factor)).join(',')+')';
  }
  for (const group of roofs) {
    for (const building of group) {
      const {coords, rise, color} = building;
      building.top = surface(coords);
      building.topColor = tone(color, 1 + .014*Math.sin(building.base));
      building.faces = [];
      coords.forEach(([x,y], i) => {
        const [endX,endY] = coords[(i+1) % coords.length];
        if (endX >= x) return;
        const slope = (endY-y)/(endX-x);
        const light = (endY-y)/Math.hypot(endX-x,endY-y);
        building.faces.push({
          path: surface([[x,y],[endX,endY],[endX,endY+rise],[x,y+rise]]),
          slope, intercept: y+rise-slope*x,
          color: tone(color, .89 + .12*light)
        });
      });
    }
  }

  let landscape, grade, finished, plates;
  let prepared = false, preparing = false, visible = false, frameId = 0;
  let lastProgress = -1;
  function sheet(w,h) {
    const el = document.createElement('canvas');
    el.width = w; el.height = h;
    return el;
  }
  function makePlates() {
    // Split along the perimeter streets, so the two construction waves meet at road level.
    const southeast = surface([[1024,173],[900,245],[734,278],[702,280],[630,399],
      [530,362],[378,307],[303,393],[300,600],[1024,600]]);
    const w = Math.min(finished.naturalWidth, 1720), h = Math.round(w * height/width);
    const zone = sheet(w,h), z = zone.getContext('2d');
    z.setTransform(w/width,0,0,h/height,0,0);
    z.fillStyle = '#181916'; z.fill(southeast);
    function isolateZone(image, index) {
      const layer = sheet(w,h);
      const ctx = layer.getContext('2d');
      ctx.drawImage(image,0,0,w,h);
      ctx.globalCompositeOperation = index ? 'destination-in' : 'destination-out';
      ctx.drawImage(zone,0,0);
      return layer;
    }
    return roofs.map((_,index) => ({ground:isolateZone(grade,index), full:isolateZone(finished,index)}));
  }
  function drawPhoto(photo) { context.drawImage(photo,0,0,width,height); }
  function buildings(group,t) {
    const growth = group.map((building,index) =>
      ease((t-.05-.19*index/Math.max(1,group.length-1))/.67));
    const shadows = new Path2D();
    group.forEach(({coords,rise},index) => {
      const g = growth[index];
      if (g < .012) return;
      const dx = -.58*rise*g, dy = -.29*rise*g;
      const footprint = coords.map(([x,y]) => [x,y+rise]);
      shadows.addPath(surface(footprint.map(([x,y]) => [x+dx,y+dy])));
      footprint.forEach(([x,y],i) => {
        const [xx,yy] = footprint[(i+1) % footprint.length];
        if ((xx-x)*dy - (yy-y)*dx < 0)
          shadows.addPath(surface([[xx,yy],[x,y],[x+dx,y+dy],[xx+dx,yy+dy]]));
      });
    });
    context.fillStyle = 'rgb(24 25 22 / 20%)';
    context.fill(shadows);
    group.forEach(({rise,faces,top,topColor},index) => {
      const g = growth[index];
      if (g < .002) return;
      context.globalAlpha = ease(g/.09);
      for (const face of faces) {
        context.save();
        context.transform(1,(1-g)*face.slope,0,g,0,(1-g)*face.intercept);
        context.fillStyle = face.color;
        context.fill(face.path);
        context.restore();
      }
      context.save();
      context.translate(0,rise*(1-g));
      context.fillStyle = topColor;
      context.fill(top);
      context.restore();
    });
    context.globalAlpha = 1;
  }
  function paint() {
    frameId = 0;
    if (!prepared || motion.matches) return;
    const rect = section.getBoundingClientRect();
    const travel = clamp(-rect.top / Math.max(1,rect.height-frame.offsetHeight));
    // Reserve the last quarter for the motto, then hold under the next section.
    const progress = clamp(travel / .76);
    frame.style.setProperty('--motto', ease(clamp((travel - .77) / .13)));
    frame.classList.toggle('has-motto', travel > .835);
    if (Math.abs(progress-lastProgress) < .00005) return;
    lastProgress = progress;
    const w = canvas.width, h = canvas.height;
    const fit = Math.max(w/width,h/height);
    // A restrained lateral track keeps both construction zones in the portrait crop.
    const portrait = clamp((1.1-w/h)/.6);
    const focus = .5 + portrait * (-.008 + .066*ease(progress));
    context.setTransform(fit,0,0,fit,(w-width*fit)*focus,(h-height*fit)/2);
    context.globalAlpha = 1;
    if (progress >= .975) { drawPhoto(finished); return; }
    drawPhoto(landscape);
    const states = [clamp((progress-.035)/.445), clamp((progress-.495)/.465)];
    states.forEach((t,index) => {
      if (t <= 0) return;
      if (t >= 1) { context.globalAlpha = 1; drawPhoto(plates[index].full); return; }
      // Planting and paths arrive from the clean plate, beneath the rising volumes.
      context.globalAlpha = ease((t-.04)/.68);
      drawPhoto(plates[index].ground);
      context.globalAlpha = 1;
      buildings(roofs[index],t);
      context.globalAlpha = ease((t-.73)/.27);
      if (context.globalAlpha > 0) drawPhoto(plates[index].full);
      context.globalAlpha = 1;
    });
  }
  function schedule() {
    if (prepared && visible && !frameId && !motion.matches) frameId = requestAnimationFrame(paint);
  }
  function size() {
    story.style.setProperty('--approach-height', intro.offsetHeight+'px');
    if (motion.matches) frame.style.removeProperty('--motto');
    if (!prepared || motion.matches) return;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2, 2400/Math.max(1,frame.clientWidth));
    const w = Math.max(1,Math.round(frame.clientWidth*pixelRatio));
    const h = Math.max(1,Math.round(frame.clientHeight*pixelRatio));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    lastProgress = -1;
    paint();
  }
  function loadImage(url) {
    return new Promise((resolve,reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = url;
    });
  }
  async function prepare() {
    if (preparing || prepared || motion.matches) return;
    preparing = true;
    try {
      [landscape,grade,finished] = await Promise.all([
        loadImage(terrain), loadImage(grading),
        loadImage(poster.currentSrc || poster.src)
      ]);
      plates = makePlates();
      prepared = true;
      story.classList.add('has-track');
      if (!motion.matches) story.classList.add('has-model');
      size();
    } catch { story.classList.remove('has-model','has-track'); }
    finally { preparing = false; }
  }
  function mode() {
    story.classList.toggle('has-model', prepared && !motion.matches);
    if (!motion.matches && visible && !prepared) prepare();
    size();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) { prepare(); schedule(); }
    }, {rootMargin:'140% 0px'}).observe(section);
  } else { visible = true; prepare(); }
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(size);
    observer.observe(intro); observer.observe(frame);
  }
  addEventListener('resize',size,{passive:true});
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('pageshow',size);
  motion.addEventListener('change',mode);
})();
