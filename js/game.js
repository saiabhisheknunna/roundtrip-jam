(() => {
  'use strict';

  const WORLD_W = 1120;
  const WORLD_H = 700;

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const clockCanvas = document.getElementById('clock-canvas');
  const clockCtx = clockCanvas.getContext('2d');

  // UI refs
  const $ = (id) => document.getElementById(id);
  const hud = $('hud');
  const tip = $('tip');
  const screens = {
    title: $('scr-title'),
    levels: $('scr-levels'),
    pause: $('scr-pause'),
    clear: $('scr-clear'),
    fail: $('scr-fail'),
    win: $('scr-win'),
  };

  let state = 'title'; // title | play | pause | clear | fail | win
  let dayNum = 1;
  let score = 0;
  let dayScore = 0;
  let catches = 0;
  let totalCatches = 0;
  let combo = 1;
  let timeLeft = 60;
  let elapsed = 0;
  let shake = 0;

  // Viewport scaling (world fits nicely with ocean around it)
  let viewScale = 1;
  let viewOffX = 0;
  let viewOffY = 0;

  // Input
  const keys = {};
  let mouseWorld = { x: WORLD_W / 2, y: WORLD_H / 2 };

  // Active day entities
  let level = null;
  let player = null;
  let letter = null;
  let houses = [];
  let dogs = [];
  let puddles = [];
  let trees = [];
  let crates = [];
  let boss = null;
  let puffs = [];
  let popups = [];
  let skidMarks = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    viewScale = Math.min(w / (WORLD_W + 40), h / (WORLD_H + 54));
    viewOffX = (w - WORLD_W * viewScale) / 2;
    viewOffY = (h - WORLD_H * viewScale) / 2 + 12;
  }
  window.addEventListener('resize', resize);
  resize();

  function setScreen(name) {
    Object.entries(screens).forEach(([k, el]) => {
      el.classList.toggle('hidden', k !== name);
    });
    hud.classList.toggle('hidden', !(state === 'play' || state === 'pause'));
    tip.classList.toggle('hidden', state !== 'play');
  }

  function buildDayList() {
    const list = $('day-list');
    list.innerHTML = '';
    const picks = [1, 2, 3, 4, 5, 10];
    picks.forEach((d) => {
      const lv = getLevel(d);
      const btn = document.createElement('button');
      btn.className = 'day-item';
      const badge =
        lv.bossType === 'boss' ? ' · BOSS' :
        lv.bossType === 'mini' ? ' · MINI-BOSS' : '';
      btn.innerHTML = `<span>Day ${d}: ${lv.name}${badge}</span><small>${lv.houses.length} houses · ${lv.time}s</small>`;
      btn.onclick = () => {
        SFX.unlock();
        startDay(d, true);
      };
      list.appendChild(btn);
    });
  }
  buildDayList();

  function startDay(num, resetTotals = false) {
    dayNum = Math.max(1, num);
    level = getLevel(dayNum);
    if (resetTotals) {
      score = 0;
      totalCatches = 0;
    }
    dayScore = 0;
    catches = 0;
    combo = 1;
    timeLeft = level.time;
    shake = 0;
    letter = null;
    crates = [];
    puffs = [];
    popups = [];
    skidMarks = [];

    player = {
      x: level.spawn.x,
      y: level.spawn.y,
      vx: 0,
      vy: 0,
      angle: level.spawn.angle || 0,
      hp: 5,
      maxHp: 5,
      hasLetter: true,
      bellCd: 0,
      bellFlash: 0,
      invuln: 0,
      scarf: [],
    };

    houses = level.houses.map((h) => ({ ...h, delivered: false }));
    puddles = level.puddles.map((p) => ({ ...p }));
    trees = level.trees.map((t) => ({ ...t }));
    dogs = level.dogs.map((d, i) => ({
      ...d,
      dir: 1,
      vx: d.speed,
      stunned: 0,
      phase: i * 1.4,
    }));

    if (level.boss) {
      boss = {
        kind: level.boss.kind,
        x: level.boss.x,
        y: level.boss.y,
        vx: 0,
        vy: 0,
        angle: 0,
        facing: 1,
        hp: level.boss.maxHp,
        maxHp: level.boss.maxHp,
        speed: level.boss.speed,
        state: 'wander', // wander | telegraph | charge | recover
        stateTimer: 1.4,
        chargeAng: 0,
        hitFlash: 0,
        phase: 1,
        crateTimer: 2.2,
        defeated: false,
      };
    } else {
      boss = null;
    }

    state = 'play';
    setScreen(null);
    updateHUD();

    if (boss) {
      $('tip-text').textContent = boss.kind === 'boss'
        ? `BOSS DAY ${dayNum}: Bonk Rival Van V8 with Space/Click & deliver every house!`
        : `MINI-BOSS DAY ${dayNum}: Bonk Big Gus with Space/Click & deliver every house!`;
      SFX.horn();
    } else {
      $('tip-text').textContent = 'Drive with WASD / Arrows · Toss boomerang mail with Space or Click · Shift = Bell boost';
    }
  }

  function addPuff(x, y, color = '#fff7e6', count = 6, spd = 70) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = spd * (0.35 + Math.random() * 0.8);
      puffs.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        r: 4 + Math.random() * 5,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        color,
      });
    }
  }

  function addPopup(x, y, text, color = '#2b211b') {
    popups.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
  }

  function updateHUD() {
    if (!level) return;
    const done = houses.filter((h) => h.delivered).length;
    const bossDone = !boss || boss.defeated;
    const allDone = done === houses.length && bossDone;

    $('ui-day').textContent = `${dayNum}`;
    $('ui-mail').textContent = `${done}/${houses.length}`;
    $('ui-score').textContent = score + dayScore;
    $('ui-time').textContent = `${Math.ceil(timeLeft)}s`;
    $('ui-home-pill').classList.toggle('hidden', !allDone);
    $('ui-combo').classList.toggle('hidden', combo < 2);
    $('ui-combo').textContent = `x${combo}`;

    if (player) {
      const pct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
      const fill = $('ui-hp-fill');
      fill.style.width = `${pct}%`;
      fill.style.background = pct > 50 ? '#4c956c' : pct > 25 ? '#f4b942' : '#d94c3d';
      $('ui-hp-text').textContent = `${player.hp}/${player.maxHp}`;
    }

    const bossPill = $('ui-boss-pill');
    if (boss && !boss.defeated) {
      bossPill.classList.remove('hidden');
      $('ui-boss-name').textContent = boss.kind === 'boss' ? 'V8 VAN' : 'BIG GUS';
      $('ui-boss-hp').textContent = `${boss.hp}/${boss.maxHp}`;
    } else {
      bossPill.classList.add('hidden');
    }

    // Draw tiny clock icon
    const c = clockCtx;
    const frac = 1 - Math.max(0, timeLeft / level.time);
    c.clearRect(0, 0, 38, 38);
    c.fillStyle = frac > 0.75 ? '#ffd4c9' : '#fff8e8';
    c.strokeStyle = ART.INK;
    c.lineWidth = 3;
    c.beginPath();
    c.arc(19, 19, 15, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // Sun progress pie
    c.fillStyle = frac > 0.75 ? '#d94c3d' : '#f4b942';
    c.beginPath();
    c.moveTo(19, 19);
    c.arc(19, 19, 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
    c.closePath();
    c.fill();

    // Hand
    const ha = -Math.PI / 2 + Math.PI * 2 * frac;
    c.beginPath();
    c.moveTo(19, 19);
    c.lineTo(19 + Math.cos(ha) * 10, 19 + Math.sin(ha) * 10);
    c.lineWidth = 2.6;
    c.stroke();
  }

  function throwLetter(aimAngle = null) {
    if (state !== 'play' || !player.hasLetter || letter) return;
    let ang = aimAngle;
    if (ang === null) {
      ang = player.angle;
      // Gentle auto-aim toward closest undelivered mailbox in range
      let bestDist = 260;
      for (const h of houses) {
        if (h.delivered) continue;
        const d = Math.hypot(h.mx - player.x, h.my - player.y);
        if (d < bestDist) {
          bestDist = d;
          ang = Math.atan2(h.my - player.y, h.mx - player.x);
        }
      }
    }

    const speed = 560;
    letter = {
      x: player.x + Math.cos(ang) * 18,
      y: player.y + Math.sin(ang) * 18,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      t: 0,
      returning: false,
      spin: 0,
      hitHouse: false,
    };
    player.hasLetter = false;
    SFX.throwMail();
    addPuff(letter.x, letter.y, '#fffdf7', 5, 65);
  }

  function ringBell() {
    if (state !== 'play' || player.bellCd > 0) return;
    player.bellCd = 2.0;
    player.bellFlash = 1.0;
    player.vx += Math.cos(player.angle) * 260;
    player.vy += Math.sin(player.angle) * 260;
    SFX.bell();
    addPuff(player.x, player.y, '#ffe599', 8, 95);

    // Startle nearby dogs
    for (const d of dogs) {
      if (Math.hypot(d.x - player.x, d.y - player.y) < 125) {
        d.stunned = 2.0;
        addPopup(d.x, d.y - 20, '!', '#d94c3d');
      }
    }
  }

  function damagePlayer(amount, fromX, fromY) {
    if (!player || player.invuln > 0 || state !== 'play') return;
    player.hp = Math.max(0, player.hp - amount);
    player.invuln = 1.25;
    combo = 1;
    const ka = Math.atan2(player.y - fromY, player.x - fromX);
    player.vx = Math.cos(ka) * 300;
    player.vy = Math.sin(ka) * 300;
    SFX.bump();
    shake = Math.max(shake, 7 + amount * 2);
    addPopup(player.x, player.y - 26, `-${amount} HP`, '#d94c3d');
    addPuff(player.x, player.y, '#ffd4c9', 8, 95);
    if (player.hp <= 0) {
      state = 'fail';
      SFX.fail();
      const badge = screens.fail.querySelector('.stamp-badge');
      const lead = screens.fail.querySelector('.lead');
      if (badge) badge.textContent = 'KNOCKED OUT!';
      if (lead) lead.textContent = 'Your scooter ran out of health before the shift ended.';
      setScreen('fail');
    }
    updateHUD();
  }

  function deliverHouse(h) {
    if (h.delivered) return;
    h.delivered = true;
    const pts = 100 * combo;
    dayScore += pts;
    SFX.deliver(combo);
    addPuff(h.mx, h.my - 8, '#ffe599', 12, 110);
    addPopup(h.mx, h.my - 28, `+${pts}`, '#4c956c');
    shake = 4;
    updateHUD();
  }

  function rectCirclePush(rx, ry, rw, rh, obj, rad) {
    const cx = Math.max(rx, Math.min(obj.x, rx + rw));
    const cy = Math.max(ry, Math.min(obj.y, ry + rh));
    const dx = obj.x - cx;
    const dy = obj.y - cy;
    const d = Math.hypot(dx, dy);
    if (d < rad && d > 0.001) {
      const push = rad - d;
      obj.x += (dx / d) * push;
      obj.y += (dy / d) * push;
      return true;
    }
    return false;
  }

  function update(dt) {
    elapsed += dt;
    shake = Math.max(0, shake - dt * 20);

    // Particles
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.life -= dt;
      if (p.life <= 0) { puffs.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.9;
      p.vy *= 0.9;
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.life -= dt;
      p.y -= 28 * dt;
      if (p.life <= 0) popups.splice(i, 1);
    }

    if (state !== 'play') return;

    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      state = 'fail';
      SFX.fail();
      const badge = screens.fail.querySelector('.stamp-badge');
      const lead = screens.fail.querySelector('.lead');
      if (badge) badge.textContent = 'SUNDOWN!';
      if (lead) lead.textContent = 'The post office closed before you looped back.';
      setScreen('fail');
      updateHUD();
      return;
    }

    // Player movement (snappy top-down with slight drift!)
    let ix = 0;
    let iy = 0;
    if (keys['arrowleft'] || keys['a']) ix -= 1;
    if (keys['arrowright'] || keys['d']) ix += 1;
    if (keys['arrowup'] || keys['w']) iy -= 1;
    if (keys['arrowdown'] || keys['s']) iy += 1;
    const mag = Math.hypot(ix, iy);
    if (mag > 0) { ix /= mag; iy /= mag; }

    // Check puddles for slippery splash!
    let inPuddle = false;
    for (const p of puddles) {
      const dx = (player.x - p.x) / p.rx;
      const dy = (player.y - p.y) / p.ry;
      if (dx * dx + dy * dy < 1) {
        inPuddle = true;
        if (Math.hypot(player.vx, player.vy) > 90 && Math.random() < 0.35) {
          addPuff(player.x, player.y + 8, '#8ecae6', 2, 45);
        }
      }
    }

    const maxSpeed = 290;
    const accel = inPuddle ? 4.2 : 10.5;
    player.vx += (ix * maxSpeed - player.vx) * Math.min(1, dt * accel);
    player.vy += (iy * maxSpeed - player.vy) * Math.min(1, dt * accel);

    player.x += player.vx * dt;
    player.y += player.vy * dt;

    // Keep inside island shoreline
    player.x = Math.max(58, Math.min(WORLD_W - 58, player.x));
    player.y = Math.max(58, Math.min(WORLD_H - 58, player.y));

    // Collide smoothly with buildings & trees
    for (const h of houses) rectCirclePush(h.x, h.y, h.w, h.h, player, 18);
    rectCirclePush(level.post.x, level.post.y, level.post.w, level.post.h, player, 18);
    for (const t of trees) {
      const dx = player.x - t.x;
      const dy = player.y - t.y;
      const d = Math.hypot(dx, dy);
      const minD = t.r * 0.72 + 15;
      if (d < minD && d > 0.001) {
        player.x += (dx / d) * (minD - d);
        player.y += (dy / d) * (minD - d);
      }
    }

    // Face movement direction
    const spd = Math.hypot(player.vx, player.vy);
    if (spd > 20) {
      const targetA = Math.atan2(player.vy, player.vx);
      let diff = targetA - player.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      player.angle += diff * Math.min(1, dt * 14);

      if (Math.random() < 0.25 && spd > 180) {
        skidMarks.push({ x: player.x, y: player.y + 8, life: 1.4 });
        if (skidMarks.length > 90) skidMarks.shift();
      }
    }

    // Scarf trail
    player.scarf.unshift({
      x: player.x - Math.cos(player.angle) * 8,
      y: player.y - Math.sin(player.angle) * 8,
    });
    if (player.scarf.length > 8) player.scarf.pop();

    player.bellCd = Math.max(0, player.bellCd - dt);
    player.bellFlash = Math.max(0, player.bellFlash - dt * 2.5);
    player.invuln = Math.max(0, player.invuln - dt);

    // Skid fade
    for (let i = skidMarks.length - 1; i >= 0; i--) {
      skidMarks[i].life -= dt;
      if (skidMarks[i].life <= 0) skidMarks.splice(i, 1);
    }

    // Close-range bike drop-off also works!
    for (const h of houses) {
      if (!h.delivered && Math.hypot(player.x - h.mx, player.y - h.my) < 42) {
        deliverHouse(h);
      }
    }

    // Boomerang letter physics!
    if (letter) {
      letter.t += dt;
      letter.spin += dt * 16;

      if (letter.t > 0.34) letter.returning = true;
      if (letter.returning) {
        const dx = player.x - letter.x;
        const dy = player.y - letter.y;
        const d = Math.hypot(dx, dy);
        const pull = 1650;
        letter.vx += (dx / Math.max(1, d)) * pull * dt;
        letter.vy += (dy / Math.max(1, d)) * pull * dt;
        // Clamp speed
        const ls = Math.hypot(letter.vx, letter.vy);
        if (ls > 620) {
          letter.vx = (letter.vx / ls) * 620;
          letter.vy = (letter.vy / ls) * 620;
        }
        // Catch boomerang back in hands!
        if (d < 30) {
          letter = null;
          player.hasLetter = true;
          catches += 1;
          totalCatches += 1;
          combo = Math.min(5, combo + 1);
          dayScore += 25;
          SFX.catchLetter();
          addPopup(player.x, player.y - 26, 'CATCH! +25', '#3b6ea5');
          // Mini catch zoom!
          player.vx *= 1.18;
          player.vy *= 1.18;
          updateHUD();
        }
      } else {
        letter.vx *= 0.96;
        letter.vy *= 0.96;
      }

      if (letter) {
        letter.x += letter.vx * dt;
        letter.y += letter.vy * dt;

        // Check mailbox hits
        for (const h of houses) {
          if (!h.delivered && Math.hypot(letter.x - h.mx, letter.y - h.my) < 38) {
            deliverHouse(h);
            letter.returning = true;
          }
        }
        // Bonk patrolling dogs!
        for (const d of dogs) {
          if (Math.hypot(letter.x - d.x, letter.y - d.y) < 28 && d.stunned <= 0) {
            d.stunned = 2.6;
            SFX.bark();
            addPuff(d.x, d.y, '#ffe599', 8, 90);
            addPopup(d.x, d.y - 24, 'BONK!', '#d94c3d');
            letter.returning = true;
          }
        }
        // Smash boss cardboard crates!
        for (let i = crates.length - 1; i >= 0; i--) {
          const c = crates[i];
          if (Math.hypot(letter.x - c.x, letter.y - c.y) < 26) {
            crates.splice(i, 1);
            dayScore += 50;
            SFX.bump();
            addPuff(c.x, c.y, '#d9b382', 10, 110);
            addPopup(c.x, c.y - 18, '+50', '#d97a3a');
            letter.returning = true;
          }
        }
        // Hit mini-boss or boss!
        if (boss && !boss.defeated && boss.hitFlash <= 0) {
          const hitRad = boss.kind === 'boss' ? 42 : 34;
          if (Math.hypot(letter.x - boss.x, letter.y - boss.y) < hitRad) {
            boss.hp -= 1;
            boss.hitFlash = 0.45;
            letter.returning = true;
            SFX.bossHit();
            shake = 8;
            addPuff(boss.x, boss.y, '#ffe599', 14, 130);
            addPopup(boss.x, boss.y - 38, boss.hp <= 0 ? 'K.O.!' : 'BONK! -1', '#d94c3d');
            dayScore += 150;

            if (boss.kind === 'boss' && boss.phase === 1 && boss.hp <= Math.ceil(boss.maxHp / 2) && boss.hp > 0) {
              boss.phase = 2;
              boss.speed += 65;
              SFX.horn();
              addPopup(boss.x, boss.y - 58, 'PHASE 2!', '#f4b942');
              dogs.push({
                x: boss.x, y: Math.max(170, boss.y - 70),
                ax: 220, ay: 155, bx: 900, by: 155,
                speed: 135, dir: 1, vx: 135, stunned: 0, phase: 0,
              });
            }

            if (boss.hp <= 0) {
              boss.defeated = true;
              boss.state = 'defeated';
              dayScore += boss.kind === 'boss' ? 800 : 400;
              crates = [];
              SFX.bossDown();
              addPuff(boss.x, boss.y, '#fff3c4', 28, 190);
              addPopup(boss.x, boss.y - 48, boss.kind === 'boss' ? 'BOSS CLEAR +800!' : 'DEFEATED +400!', '#4c956c');
            }
            updateHUD();
          }
        }
      }
    }

    // Crates slow down / bump player
    for (let i = crates.length - 1; i >= 0; i--) {
      const c = crates[i];
      if (Math.hypot(player.x - c.x, player.y - c.y) < 25) {
        const ka = Math.atan2(player.y - c.y, player.x - c.x);
        player.vx = Math.cos(ka) * 180;
        player.vy = Math.sin(ka) * 180;
        SFX.bump();
      }
    }

    // Mini-boss & Boss AI
    if (boss && !boss.defeated) {
      boss.hitFlash = Math.max(0, boss.hitFlash - dt);
      boss.stateTimer -= dt;

      if (boss.state === 'wander') {
        const dx = player.x - boss.x;
        const dy = player.y - boss.y;
        const d = Math.hypot(dx, dy) || 1;
        const ws = boss.kind === 'boss' ? 70 : 62;
        boss.vx = (dx / d) * ws;
        boss.vy = (dy / d) * ws;
        boss.x += boss.vx * dt;
        boss.y += boss.vy * dt;
        boss.facing = boss.vx >= 0 ? 1 : -1;
        boss.angle = Math.atan2(boss.vy, boss.vx);

        // Rival Van drops cardboard crates
        if (boss.kind === 'boss') {
          boss.crateTimer -= dt;
          if (boss.crateTimer <= 0 && crates.length < 5) {
            boss.crateTimer = boss.phase === 2 ? 2.4 : 3.2;
            crates.push({ x: boss.x, y: boss.y, rot: (Math.random() - 0.5) * 0.4 });
          }
        }

        if (boss.stateTimer <= 0) {
          boss.state = 'telegraph';
          boss.stateTimer = boss.kind === 'boss' ? (boss.phase === 2 ? 0.58 : 0.72) : 0.65;
          boss.chargeAng = Math.atan2(player.y - boss.y, player.x - boss.x);
          boss.facing = Math.cos(boss.chargeAng) >= 0 ? 1 : -1;
          boss.angle = boss.chargeAng;
          if (boss.kind === 'boss') SFX.horn();
          else SFX.bark();
        }
      } else if (boss.state === 'telegraph') {
        if (boss.stateTimer <= 0) {
          boss.state = 'charge';
          boss.stateTimer = boss.kind === 'boss' ? 0.85 : 0.65;
          boss.vx = Math.cos(boss.chargeAng) * boss.speed;
          boss.vy = Math.sin(boss.chargeAng) * boss.speed;
          addPuff(boss.x, boss.y + 10, '#fff7e6', 9, 95);
        }
      } else if (boss.state === 'charge') {
        boss.x += boss.vx * dt;
        boss.y += boss.vy * dt;
        if (Math.random() < 0.4) addPuff(boss.x, boss.y + 12, '#e6d3b1', 1, 35);
        if (boss.x < 110 || boss.x > WORLD_W - 110 || boss.y < 120 || boss.y > WORLD_H - 130) {
          boss.x = Math.max(110, Math.min(WORLD_W - 110, boss.x));
          boss.y = Math.max(120, Math.min(WORLD_H - 130, boss.y));
          boss.state = 'recover';
          boss.stateTimer = 0.75;
          shake = 5;
          addPuff(boss.x, boss.y, '#ffe599', 8, 90);
        } else if (boss.stateTimer <= 0) {
          boss.state = 'recover';
          boss.stateTimer = 0.7;
        }
      } else if (boss.state === 'recover') {
        if (boss.stateTimer <= 0) {
          boss.state = 'wander';
          boss.stateTimer = boss.kind === 'boss' ? (boss.phase === 2 ? 1.0 : 1.45) : 1.35;
        }
      }

      // Boss collision hurts player HP
      const hitDist = boss.kind === 'boss' ? 42 : 34;
      if (player.invuln <= 0 && Math.hypot(player.x - boss.x, player.y - boss.y) < hitDist) {
        damagePlayer(boss.kind === 'boss' ? 2 : 1, boss.x, boss.y);
      }
    }

    // Dogs patrolling
    for (const d of dogs) {
      if (d.stunned > 0) {
        d.stunned -= dt;
        continue;
      }
      const tx = d.dir > 0 ? d.bx : d.ax;
      const ty = d.dir > 0 ? d.by : d.ay;
      const dx = tx - d.x;
      const dy = ty - d.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 6) {
        d.dir *= -1;
      } else {
        d.vx = (dx / dist) * d.speed;
        const vy = (dy / dist) * d.speed;
        d.x += d.vx * dt;
        d.y += vy * dt;
      }

      if (player.invuln <= 0 && Math.hypot(player.x - d.x, player.y - d.y) < 26) {
        damagePlayer(1, d.x, d.y);
      }
    }

    // Check full-circle completion at Post Office!
    const allDone = houses.every((h) => h.delivered) && (!boss || boss.defeated);
    const po = level.post;
    const inZone =
      player.x >= po.zoneX &&
      player.x <= po.zoneX + po.zoneW &&
      player.y >= po.zoneY &&
      player.y <= po.zoneY + po.zoneH;

    if (allDone && inZone) {
      const timeBonus = Math.ceil(timeLeft) * 15;
      dayScore += timeBonus;
      score += dayScore;
      SFX.dayWin();
      addPuff(player.x, player.y, '#ffe599', 22, 160);

      state = 'clear';
      $('clear-name').textContent = boss
        ? `Day ${dayNum}: ${level.bossName} Defeated!`
        : `Day ${dayNum}: ${level.name}`;
      $('clear-time').textContent = `${Math.ceil(timeLeft)}s`;
      $('clear-catches').textContent = catches;
      $('clear-score').textContent = dayScore;
      setScreen('clear');
      return;
    }

    updateHUD();
  }

  function render() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const lv = level || LEVELS[0];

    // Bright sea backdrop with gentle wave lines
    ctx.fillStyle = '#5e9ec7';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const wx = ((i * 190 + elapsed * 24) % (w + 160)) - 80;
      const wy = ((i * 137) % h);
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + 24, wy - 6, wx + 48, wy);
      ctx.stroke();
    }

    ctx.save();
    if (shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }
    ctx.translate(viewOffX, viewOffY);
    ctx.scale(viewScale, viewScale);

    // Island sand shoreline
    ctx.fillStyle = '#f2d99b';
    ctx.strokeStyle = ART.INK;
    ctx.lineWidth = 5;
    ART.roundRect(ctx, 18, 18, WORLD_W - 36, WORLD_H - 36, 48);
    ctx.fill();
    ctx.stroke();

    // Grass island interior
    ctx.fillStyle = lv.grass;
    ART.roundRect(ctx, 36, 36, WORLD_W - 72, WORLD_H - 72, 36);
    ctx.fill();
    ctx.stroke();

    // Subtle striped meadow bands
    ctx.fillStyle = lv.grassAlt;
    ctx.save();
    ART.roundRect(ctx, 36, 36, WORLD_W - 72, WORLD_H - 72, 36);
    ctx.clip();
    for (let gx = 40; gx < WORLD_W; gx += 120) {
      ctx.fillRect(gx, 36, 44, WORLD_H - 72);
    }
    ctx.restore();

    // Continuous loop road (embodies Full Circle visually!)
    const drawLoopPath = () => {
      ctx.beginPath();
      lv.roadLoop.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.closePath();
    };
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    drawLoopPath();
    ctx.strokeStyle = ART.INK;
    ctx.lineWidth = lv.roadWidth + 8;
    ctx.stroke();

    drawLoopPath();
    ctx.strokeStyle = '#e6d3b1';
    ctx.lineWidth = lv.roadWidth;
    ctx.stroke();

    // Dashed cream road center line
    ctx.save();
    drawLoopPath();
    ctx.strokeStyle = '#fff8e8';
    ctx.lineWidth = 4;
    ctx.setLineDash([16, 16]);
    ctx.stroke();
    ctx.restore();

    // Tire skid marks
    for (const s of skidMarks) {
      ctx.fillStyle = `rgba(92, 74, 56, ${Math.min(0.28, s.life * 0.24)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Puddles
    const drawPuddles = puddles.length ? puddles : lv.puddles;
    for (const p of drawPuddles) ART.drawPuddle(ctx, p);

    // Post office
    const allDone = houses.length > 0 && houses.every((x) => x.delivered) && (!boss || boss.defeated);
    ART.drawPostOffice(ctx, lv.post, allDone, elapsed);

    // Trees
    const drawTrees = trees.length ? trees : lv.trees;
    for (const t of drawTrees) ART.drawTree(ctx, t, elapsed);

    // Houses & mailboxes
    const drawHouses = houses.length ? houses : lv.houses;
    for (const house of drawHouses) {
      ART.drawHouse(ctx, house, elapsed);
      ART.drawMailbox(ctx, house, elapsed);
    }

    // Crates dropped by Rival Van
    for (const c of crates) ART.drawCrate(ctx, c);

    // Dogs
    for (const d of dogs) ART.drawDog(ctx, d, elapsed);

    // Mini-boss or Boss
    if (boss) {
      if (boss.kind === 'boss') ART.drawBossVan(ctx, boss, elapsed);
      else ART.drawMiniBoss(ctx, boss, elapsed);
    }

    // Player (or cozy idle courier on title screen)
    if (player) {
      ART.drawPlayer(ctx, player, elapsed);
    } else {
      const dummy = {
        x: lv.spawn.x + Math.sin(elapsed * 1.3) * 140,
        y: lv.spawn.y,
        vx: Math.cos(elapsed * 1.3) * 120,
        vy: 0,
        angle: Math.cos(elapsed * 1.3) >= 0 ? 0 : Math.PI,
        hasLetter: true,
        bellFlash: 0,
        invuln: 0,
        scarf: [],
      };
      ART.drawPlayer(ctx, dummy, elapsed);
    }

    // Flying boomerang letter
    if (letter) ART.drawLetter(ctx, letter);

    // Puffs
    for (const p of puffs) {
      const t = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = t;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * t, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Popups
    for (const p of popups) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.font = '900 18px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#fff8eb';
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }

    // Warm golden-hour sunset tint as time runs low!
    if (state === 'play' && level) {
      const prog = 1 - Math.max(0, timeLeft / level.time);
      if (prog > 0.55) {
        const a = (prog - 0.55) * 0.45;
        ctx.fillStyle = `rgba(235, 118, 52, ${a.toFixed(3)})`;
        ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      }
    }

    ctx.restore();
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // Input handlers
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    keys[k] = true;
    SFX.unlock();

    if (k === ' ' && state === 'play') throwLetter(null);
    if (k === 'shift' && state === 'play') ringBell();
    if (k === 'r' && (state === 'play' || state === 'fail' || state === 'pause')) startDay(dayNum, false);
    if (k === 'm') {
      const muted = SFX.toggleMute();
      $('btn-mute').textContent = muted ? 'OFF' : 'SND';
    }
    if ((k === 'p' || k === 'escape') && (state === 'play' || state === 'pause')) {
      state = state === 'play' ? 'pause' : 'play';
      setScreen(state === 'pause' ? 'pause' : null);
    }
  });
  window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
  });

  canvas.addEventListener('mousemove', (e) => {
    mouseWorld.x = (e.clientX - viewOffX) / viewScale;
    mouseWorld.y = (e.clientY - viewOffY) / viewScale;
  });
  canvas.addEventListener('mousedown', (e) => {
    if (state !== 'play' || e.button !== 0) return;
    SFX.unlock();
    const ang = Math.atan2(mouseWorld.y - player.y, mouseWorld.x - player.x);
    throwLetter(ang);
  });

  // Buttons
  $('btn-start').onclick = () => { SFX.unlock(); startDay(1, true); };
  $('btn-levels').onclick = () => { SFX.unlock(); state = 'levels'; setScreen('levels'); };
  $('btn-levels-back').onclick = () => { state = 'title'; setScreen('title'); };
  $('btn-mute').onclick = () => {
    SFX.unlock();
    const muted = SFX.toggleMute();
    $('btn-mute').textContent = muted ? 'OFF' : 'SND';
  };
  $('btn-retry-top').onclick = () => startDay(dayNum, false);
  $('btn-pause').onclick = () => {
    if (state === 'play') { state = 'pause'; setScreen('pause'); }
  };
  $('btn-resume').onclick = () => { state = 'play'; setScreen(null); };
  $('btn-pause-restart').onclick = () => startDay(dayNum, false);
  $('btn-pause-menu').onclick = () => { state = 'title'; setScreen('title'); };
  $('btn-next').onclick = () => startDay(dayNum + 1, false);
  $('btn-replay').onclick = () => startDay(dayNum, false);
  $('btn-fail-retry').onclick = () => startDay(dayNum, false);
  $('btn-fail-menu').onclick = () => { state = 'title'; setScreen('title'); };
  $('btn-win-again').onclick = () => startDay(1, true);
  $('btn-win-menu').onclick = () => { state = 'title'; setScreen('title'); };

  setScreen('title');
})();
