// Hand-inked flat cartoon drawing helpers for ROUNDTRIP.
// Thick espresso outlines + flat sunlit fills + hard shadows.
const ART = (() => {
  const INK = '#2b211b';

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawShadow(ctx, x, y, rx, ry) {
    ctx.fillStyle = 'rgba(43, 33, 27, 0.22)';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHouse(ctx, h, time) {
    const { x, y, w, h: bh, roof, wall } = h;
    // Ground drop shadow
    ctx.fillStyle = 'rgba(43, 33, 27, 0.24)';
    roundRect(ctx, x + 6, y + 8, w, bh, 8);
    ctx.fill();

    // Base walls
    ctx.fillStyle = wall || '#fff3dc';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    roundRect(ctx, x, y, w, bh, 6);
    ctx.fill();
    ctx.stroke();

    // Pitched roof (top 68%)
    ctx.fillStyle = roof || '#d95d43';
    roundRect(ctx, x - 5, y - 6, w + 10, bh * 0.68, 7);
    ctx.fill();
    ctx.stroke();

    // Roof ridge line
    ctx.beginPath();
    ctx.moveTo(x + 2, y + bh * 0.26);
    ctx.lineTo(x + w - 2, y + bh * 0.26);
    ctx.strokeStyle = 'rgba(43, 33, 27, 0.35)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Roof highlight stripe
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    roundRect(ctx, x + 2, y - 2, w - 4, 8, 4);
    ctx.fill();

    // Chimney
    ctx.fillStyle = '#9c624e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    roundRect(ctx, x + w - 20, y - 14, 14, 18, 3);
    ctx.fill();
    ctx.stroke();

    // Cozy smoke puff if delivered
    if (h.delivered) {
      for (let i = 0; i < 2; i++) {
        const t = (time * 0.8 + i * 0.5) % 1;
        ctx.fillStyle = `rgba(255, 250, 240, ${(1 - t) * 0.7})`;
        ctx.beginPath();
        ctx.arc(x + w - 13 + Math.sin(time * 2 + i) * 4, y - 18 - t * 22, 4 + t * 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Little door + windows on front strip
    const frontY = y + bh * 0.66;
    ctx.fillStyle = '#7c4d32';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    roundRect(ctx, x + w * 0.5 - 7, frontY, 14, bh * 0.32, 3);
    ctx.fill();
    ctx.stroke();

    // Windows
    ctx.fillStyle = h.delivered ? '#ffd97a' : '#8ec5e6';
    roundRect(ctx, x + 10, frontY + 3, 12, 10, 2);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, x + w - 22, frontY + 3, 12, 10, 2);
    ctx.fill();
    ctx.stroke();
  }

  function drawPostOffice(ctx, po, open, time) {
    const { x, y, w, h } = po;
    // Welcome mat zone (glows green when ready to loop home!)
    ctx.save();
    ctx.strokeStyle = open ? '#4c956c' : 'rgba(43, 33, 27, 0.35)';
    ctx.lineWidth = open ? 4 + Math.sin(time * 8) * 1.5 : 3;
    ctx.setLineDash([8, 6]);
    roundRect(ctx, po.zoneX, po.zoneY, po.zoneW, po.zoneH, 12);
    ctx.stroke();
    ctx.fillStyle = open ? 'rgba(76, 149, 108, 0.25)' : 'rgba(255, 247, 230, 0.35)';
    ctx.fill();
    ctx.restore();

    // Shadow
    ctx.fillStyle = 'rgba(43, 33, 27, 0.25)';
    roundRect(ctx, x + 7, y + 9, w, h, 8);
    ctx.fill();

    // Main building
    ctx.fillStyle = '#fff5e0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    // Classic postal blue roof
    ctx.fillStyle = '#3b6ea5';
    roundRect(ctx, x - 6, y - 8, w + 12, h * 0.58, 8);
    ctx.fill();
    ctx.stroke();

    // Red-and-white striped awning
    const ay = y + h * 0.52;
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#d94c3d' : '#fff8ec';
      ctx.fillRect(x + 4 + i * ((w - 8) / 6), ay, (w - 8) / 6 + 0.5, 11);
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(x + 4, ay, w - 8, 11);

    // Label
    ctx.fillStyle = '#fff8eb';
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('POST', x + w / 2, y + h * 0.28);

    // Little clock medallion
    ctx.fillStyle = '#fff8eb';
    ctx.beginPath();
    ctx.arc(x + w / 2, y - 6, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y - 6);
    ctx.lineTo(x + w / 2, y - 12);
    ctx.moveTo(x + w / 2, y - 6);
    ctx.lineTo(x + w / 2 + 5, y - 6);
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawMailbox(ctx, m, time) {
    const x = m.mx;
    const y = m.my;
    drawShadow(ctx, x + 2, y + 10, 10, 5);

    // Post
    ctx.fillStyle = '#7c4d32';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.fillRect(x - 3, y - 2, 6, 13);
    ctx.strokeRect(x - 3, y - 2, 6, 13);

    // Box body
    ctx.fillStyle = m.delivered ? '#4c956c' : '#3b6ea5';
    roundRect(ctx, x - 9, y - 12, 18, 13, 4);
    ctx.fill();
    ctx.stroke();

    // Flag (up & bouncing red if still needs mail!)
    if (!m.delivered) {
      const bob = Math.sin(time * 7 + m.mx) * 2;
      ctx.fillStyle = '#d94c3d';
      roundRect(ctx, x + 9, y - 18 + bob, 5, 11, 1);
      ctx.fill();
      ctx.stroke();

      // Tiny floating envelope icon above house mailbox
      ctx.save();
      ctx.translate(x, y - 29 + bob);
      ctx.fillStyle = '#fffaf0';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      roundRect(ctx, -9, -6, 18, 12, 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-8, -5);
      ctx.lineTo(0, 1);
      ctx.lineTo(8, -5);
      ctx.stroke();
      ctx.restore();
    } else {
      // Little checkmark star when delivered
      ctx.fillStyle = '#ffe599';
      ctx.font = '900 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✓', x, y - 18);
    }
  }

  function drawTree(ctx, t, time) {
    const sway = Math.sin(time * 1.8 + t.x * 0.05) * 1.8;
    drawShadow(ctx, t.x + 5, t.y + 8, t.r * 0.9, t.r * 0.6);

    ctx.fillStyle = t.c || '#5ca365';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(t.x + sway, t.y, t.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sunny top-left highlight blob
    ctx.fillStyle = t.hi || '#7ec479';
    ctx.beginPath();
    ctx.arc(t.x + sway - t.r * 0.25, t.y - t.r * 0.25, t.r * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPuddle(ctx, p) {
    ctx.save();
    ctx.fillStyle = 'rgba(110, 181, 224, 0.72)';
    ctx.strokeStyle = 'rgba(43, 33, 27, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx, p.ry, p.rot || 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.beginPath();
    ctx.ellipse(p.x - p.rx * 0.25, p.y - p.ry * 0.2, p.rx * 0.32, p.ry * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawDog(ctx, d, time) {
    drawShadow(ctx, d.x, d.y + 9, 12, 6);
    const hop = Math.abs(Math.sin(time * 9 + d.phase)) * 2.5;
    ctx.save();
    ctx.translate(d.x, d.y - hop);
    if (d.vx < -2) ctx.scale(-1, 1);

    // Body
    ctx.fillStyle = d.stunned > 0 ? '#d8cfc5' : '#c98a4b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    roundRect(ctx, -12, -7, 24, 15, 7);
    ctx.fill();
    ctx.stroke();

    // Wagging tail
    const wag = Math.sin(time * 18) * 0.5;
    ctx.save();
    ctx.translate(-11, -3);
    ctx.rotate(wag);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-7, -6);
    ctx.stroke();
    ctx.restore();

    // Head + floppy ear
    ctx.beginPath();
    ctx.arc(9, -6, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#754822';
    ctx.beginPath();
    ctx.ellipse(5, -6, 3.5, 6, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eye & nose
    ctx.fillStyle = INK;
    if (d.stunned > 0) {
      ctx.font = '900 8px sans-serif';
      ctx.fillText('x', 9, -6);
    } else {
      ctx.beginPath();
      ctx.arc(12, -8, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(17, -5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawLetter(ctx, l) {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.spin);
    ctx.fillStyle = 'rgba(43, 33, 27, 0.2)';
    roundRect(ctx, -9, -4, 18, 12, 2);
    ctx.fill();

    ctx.fillStyle = '#fffdf7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    roundRect(ctx, -10, -7, 20, 14, 2);
    ctx.fill();
    ctx.stroke();

    // Red wax/airmail flap
    ctx.beginPath();
    ctx.moveTo(-9, -6);
    ctx.lineTo(0, 1);
    ctx.lineTo(9, -6);
    ctx.stroke();
    ctx.fillStyle = '#d94c3d';
    ctx.beginPath();
    ctx.arc(0, 1, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPlayer(ctx, p, time) {
    drawShadow(ctx, p.x, p.y + 13, 15, 7);

    // Trailing scarf
    ctx.save();
    if (p.scarf.length > 1) {
      ctx.strokeStyle = '#d94c3d';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      p.scarf.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.translate(p.x, p.y);
    const speed = Math.hypot(p.vx, p.vy);
    const bob = speed > 20 ? Math.sin(time * 20) * 1.6 : 0;
    ctx.translate(0, bob);
    if (p.invuln > 0 && Math.floor(p.invuln * 14) % 2 === 0) ctx.globalAlpha = 0.55;
    ctx.rotate(p.angle);

    // Bike tires
    ctx.fillStyle = '#332a24';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    roundRect(ctx, -18, -5, 10, 10, 4);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 8, -5, 10, 10, 4);
    ctx.fill();
    ctx.stroke();

    // Red postal scooter body
    ctx.fillStyle = '#d94c3d';
    roundRect(ctx, -15, -10, 28, 20, 8);
    ctx.fill();
    ctx.stroke();

    // Mail basket on the front
    ctx.fillStyle = '#f4b942';
    roundRect(ctx, 8, -9, 9, 18, 3);
    ctx.fill();
    ctx.stroke();

    // Cute letter peeking out if player holds boomerang
    if (p.hasLetter) {
      ctx.fillStyle = '#fffdf7';
      ctx.fillRect(10, -5, 6, 10);
      ctx.strokeRect(10, -5, 6, 10);
    }

    // Rider helmet (classic postal blue!)
    ctx.fillStyle = '#3b6ea5';
    ctx.beginPath();
    ctx.arc(-2, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Visor + highlight
    ctx.fillStyle = '#fff8eb';
    ctx.beginPath();
    ctx.arc(3, -3, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Boost bell ring
    if (p.bellFlash > 0) {
      ctx.strokeStyle = `rgba(244, 185, 66, ${p.bellFlash})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 22 + (1 - p.bellFlash) * 32, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawCrate(ctx, c) {
    drawShadow(ctx, c.x + 2, c.y + 8, 15, 7);
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot || 0);
    ctx.fillStyle = '#c89b6e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    roundRect(ctx, -14, -14, 28, 28, 4);
    ctx.fill();
    ctx.stroke();

    // Tape strips
    ctx.fillStyle = '#f2deb6';
    ctx.fillRect(-13, -4, 26, 8);
    ctx.strokeRect(-13, -4, 26, 8);
    ctx.beginPath();
    ctx.moveTo(-9, 6);
    ctx.lineTo(9, 6);
    ctx.stroke();
    ctx.restore();
  }

  function drawBossHealth(ctx, x, y, hp, maxHp, w = 54) {
    const pct = Math.max(0, hp / maxHp);
    ctx.save();
    ctx.fillStyle = '#2b211b';
    roundRect(ctx, x - w / 2 - 2, y - 2, w + 4, 10, 4);
    ctx.fill();
    ctx.fillStyle = '#fff5e0';
    roundRect(ctx, x - w / 2, y, w, 6, 3);
    ctx.fill();
    ctx.fillStyle = pct > 0.4 ? '#d94c3d' : '#ff6b4a';
    if (pct > 0) {
      roundRect(ctx, x - w / 2, y, Math.max(4, w * pct), 6, 3);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawMiniBoss(ctx, b, time) {
    // Big Gus the grumpy bulldog!
    if (b.state === 'telegraph') {
      ctx.save();
      ctx.strokeStyle = 'rgba(217, 76, 61, 0.72)';
      ctx.lineWidth = 5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x + Math.cos(b.chargeAng) * 185, b.y + Math.sin(b.chargeAng) * 185);
      ctx.stroke();
      ctx.restore();
    }

    drawShadow(ctx, b.x, b.y + 18, 25, 11);
    const bounce = b.state === 'charge' ? Math.abs(Math.sin(time * 28)) * 5 : Math.abs(Math.sin(time * 8)) * 3;
    ctx.save();
    ctx.translate(b.x, b.y - bounce);
    if (b.hitFlash > 0) ctx.filter = 'brightness(1.5)';
    if (b.facing < 0) ctx.scale(-1, 1);

    // Chunky body
    ctx.fillStyle = b.defeated ? '#e2d8ce' : '#b87643';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    roundRect(ctx, -26, -18, 52, 34, 14);
    ctx.fill();
    ctx.stroke();

    // Red bandana
    ctx.fillStyle = '#d94c3d';
    ctx.beginPath();
    ctx.moveTo(10, -14);
    ctx.lineTo(24, -4);
    ctx.lineTo(12, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = b.defeated ? '#e2d8ce' : '#c98852';
    ctx.beginPath();
    ctx.arc(18, -10, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Floppy ears
    ctx.fillStyle = '#6f4120';
    ctx.beginPath();
    ctx.ellipse(8, -20, 7, 10, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Grumpy eyes / brows
    ctx.fillStyle = INK;
    if (b.defeated) {
      ctx.font = '900 11px sans-serif';
      ctx.fillText('z', 18, -12);
    } else {
      ctx.beginPath();
      ctx.arc(22, -13, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(16, -19);
      ctx.lineTo(28, -16);
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Snout
    ctx.fillStyle = '#f2d9b8';
    ctx.beginPath();
    ctx.ellipse(30, -6, 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(34, -8, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    if (b.state === 'telegraph') {
      ctx.fillStyle = '#d94c3d';
      ctx.font = '900 24px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#fff8eb';
      ctx.lineWidth = 5;
      ctx.strokeText('!', b.x, b.y - 42);
      ctx.fillText('!', b.x, b.y - 42);
    }

    if (!b.defeated) drawBossHealth(ctx, b.x, b.y - 40, b.hp, b.maxHp, 58);
  }

  function drawBossVan(ctx, b, time) {
    // Telegraph honk lane
    if (b.state === 'telegraph') {
      ctx.save();
      ctx.strokeStyle = 'rgba(217, 76, 61, 0.78)';
      ctx.lineWidth = 8;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x + Math.cos(b.chargeAng) * 240, b.y + Math.sin(b.chargeAng) * 240);
      ctx.stroke();
      ctx.restore();
    }

    drawShadow(ctx, b.x + 5, b.y + 18, 42, 22);
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    if (b.hitFlash > 0) ctx.filter = 'brightness(1.55)';

    const rumble = b.state === 'telegraph' ? Math.sin(time * 55) * 2.5 : 0;
    ctx.translate(0, rumble);

    // Wheels
    ctx.fillStyle = '#2b211b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    [[-24, -24], [14, -24], [-24, 18], [14, 18]].forEach(([wx, wy]) => {
      roundRect(ctx, wx, wy, 14, 8, 3);
      ctx.fill();
      ctx.stroke();
    });

    // Main Rival Van body (angry plum-purple & brass!)
    ctx.fillStyle = b.phase === 2 ? '#7a2c4f' : '#53355c';
    ctx.lineWidth = 3.8;
    roundRect(ctx, -38, -22, 76, 44, 9);
    ctx.fill();
    ctx.stroke();

    // Racing stripe
    ctx.fillStyle = '#f4b942';
    ctx.fillRect(-35, -5, 70, 10);
    ctx.strokeRect(-35, -5, 70, 10);

    // Front cab windshield
    ctx.fillStyle = '#9be7ff';
    roundRect(ctx, 18, -16, 14, 32, 4);
    ctx.fill();
    ctx.stroke();

    // Glowing headlights when telegraphing / charging
    if (b.state === 'telegraph' || b.state === 'charge') {
      ctx.fillStyle = 'rgba(255, 228, 122, 0.45)';
      ctx.beginPath();
      ctx.moveTo(38, -14);
      ctx.lineTo(105, -34);
      ctx.lineTo(105, 34);
      ctx.lineTo(38, 14);
      ctx.closePath();
      ctx.fill();
    }

    // Angry bumper grille
    ctx.fillStyle = '#ffd166';
    roundRect(ctx, 35, -14, 7, 28, 3);
    ctx.fill();
    ctx.stroke();

    // Rear open cargo warning glow
    ctx.fillStyle = '#d94c3d';
    ctx.font = '900 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('V8', -14, 4);

    ctx.restore();

    if (!b.defeated) drawBossHealth(ctx, b.x, b.y - 46, b.hp, b.maxHp, 76);
  }

  return {
    INK,
    roundRect,
    drawHouse,
    drawPostOffice,
    drawMailbox,
    drawTree,
    drawPuddle,
    drawDog,
    drawLetter,
    drawPlayer,
    drawCrate,
    drawMiniBoss,
    drawBossVan,
    drawBossHealth,
  };
})();
