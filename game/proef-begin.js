// The new castle island's first part (docs/islands/kasteel-nieuw-plan.md): landing before the wall of mist, going in and coming
// out again behind her sister, the princess who is suddenly in the row, the walk through the white, the front door that sticks,
// and the whole castle flat on its back.
import { TRY } from './proef-cards.js';
import { AT, EDGE, DOORZ } from './proef-land.js';
import { soft, clamp, mix, past, reach } from './proef-kit.js';
import { run } from './sister.js';

export function beginning(S, K, L, I) {
  const { girl, uni, sfx, confetti } = S,
    { princess, queen, king, quails, neck, hut, knob, cloud } = I,
    { R, me } = K,
    // (whom the mist parts for: nobody, high in the sky)
    GONE = [0, 900, 0],
    all = () => [girl, K.sis(), princess, uni];
    /* ---------------- step by step ---------------- */
    let idle = 0,
      tries = 0,
      seenTree = false,
      seenHut = false,
      seenGreen = false,
      soapT = 0,
      leads = 0;
    const to = I.to;
    // they have just come down, and there is only white. Nothing starts and nobody points: she finds out by walking
    const arrive = () => {
      const z = K.sister();
      K.put(girl, 0.2, 22.6);
      K.put(uni, -1.3, 23.1);
      K.put(z, 1.5, 22.9);
      K.stand(girl, 'back');
      K.stand(z, 'back');
      cloud.her = GONE;
      to('wei');
    };

    /** she goes in by herself: gone; and out she comes behind her sister, who still stares at the place */
    const alone = () => {
      const z = K.sister(),
        x0 = clamp(girl.x, 0.4, 3.4),
        sx = x0 - 1.7;
      I.to('film');
      cloud.her = GONE;
      K.play({}, [
        [null, (dt, t, first) => {
          if (first) K.look(x0 - 1.6, EDGE + 0.9, { span: 11.5, tall: 9, rise: 0.13, ly: 0.75 });
          const a = K.go(z, sx, EDGE + 1.7, dt, 3),
            c = K.go(uni, sx - 2.6, EDGE + 2.8, dt, 2.6);
          K.go(girl, x0, EDGE + 1.5, dt, 1.6);
          return a && c && t > 1;
        }],
        [2.6, (dt, t) => {
          K.stand(z, 'side', 1);
          K.stand(uni, null, 1);
          K.go(girl, x0, EDGE - 5, dt, 1.9);
        }],
        [2.6, (dt, t, first) => {
          // (nothing at all happens; her sister bends forward a little)
          z.lean = -0.1 * soft(0.4, 1.4, t);
          if (first) K.put(girl, sx - 3.4, EDGE - 3.4);
          K.stand(girl);
        }],
        [null, dt => {
          if (girl.z < EDGE + 1.55) return void K.go(girl, sx - 3, EDGE + 1.7, dt, 2);
          return K.go(girl, sx - 0.95, EDGE + 1.72, dt, 1.5);
        }],
        [0.7, (dt, t, first) => first && K.stand(girl, 'side', 1)],
        [0.5, (dt, t, first) => first && ((girl.poseName = 'duw'), sfx.knock?.())],
        [1.1, (dt, t, first) => {
          if (first) {
            girl.poseName = null;
            z.lean = 0;
            z.hopV = 4.6;
            uni.hopV = 2.6;
            z.face = -1;
            sfx.squeak();
          }
        }],
        [1.8, (dt, t, first) => {
          if (first || (t > 0.8 && t < 0.8 + dt)) {
            sfx.giggle();
            girl.hopV = 1.8;
            z.hopV = 1.8;
          }
        }]
      ], () => {
        tries++;
        I.to('wei');
      });
    };

    /** all together, and there is one more when they come out */
    const together = () => {
      const z = K.sister(),
        x0 = clamp(girl.x, 0.6, 3.4),
        row = () => [[z, 0], [girl, 1.05], [uni, 2.3]];
      let flop = 0;
      I.to('film');
      cloud.her = GONE;
      K.play({}, [
        [null, (dt, t, first) => {
          if (first) K.look(x0 - 1.8, EDGE + 0.9, { span: 12.5, tall: 9, rise: 0.13, ly: 0.75 });
          let all = true;
          row().forEach(([f, d]) => (all = K.go(f, x0 - d * 0.75, EDGE + 1.7 + d * 0.25, dt, 2.6) && all));
          return all;
        }],
        [0.8, () => row().forEach(([f]) => K.stand(f, 'side', 1))],
        [3.6, (dt, t) => row().forEach(([f, d]) => t > d * 0.35 && K.go(f, x0 - d * 0.75, EDGE - 5, dt, 1.7))],
        // all white: feet, hooves, and then something else
        [4.2, (dt, t, first) => {
          if (first) {
            flop = 0;
            [z, girl, uni].forEach(f => K.stand(f));
          }
          const n = Math.floor(t / 0.36);
          if (n > flop) {
            flop = n;
            if (t < 2) sfx.rustle(0.6);
            else {
              sfx.squeak();
              sfx.rustle(1);
            }
          }
        }],
        [null, (dt, t, first) => {
          const line = [[z, 0], [girl, 1.15], [princess, 2.4], [uni, 3.7]];
          if (first) {
            princess.g.visible = true;
            princess.show = 1;
            line.forEach(([f, d]) => K.put(f, x0 - 6.6 - d, EDGE - 2.4));
          }
          let all = true;
          line.forEach(([f, d]) => {
            // (out of the white on a slant, and along its edge)
            const x = x0 + 0.4 - d * 1.0;
            const near = f.z < EDGE + 1.6 && f.x < x - 2.4;
            all = (near ? (K.go(f, f.x + 1, f.z + 1.1, dt, 1.9), false) : K.go(f, x, EDGE + 1.75, dt, 1.9)) && all;
          });
          return all;
        }],
        // nobody notices
        [1.9, (dt, t, first) => first && [z, girl, princess, uni].forEach(f => K.stand(f, 'side', 1))],
        [1.5, (dt, t, first) => first && K.stand(girl, 'side', -1)],
        [1.7, (dt, t, first) => first && K.stand(z, 'side', -1)],
        [1.3, (dt, t, first) => {
          if (!first) return;
          princess.show = 2;
          K.hop(4.4, all());
          sfx.squeak();
          sfx.squawk?.();
          confetti(princess.x, 1.7, princess.z, ['#f4a6c4', '#f2c65c', '#9ed9cf'], 8, S.starGeo, 1.6);
        }],
        [2.8, (dt, t, first) => {
          if (first) princess.show = 0;
          if (first || Math.floor(t / 0.75) > Math.floor((t - dt) / 0.75)) {
            sfx.giggle();
            K.hop(1.7, all());
          }
        }],
        // she has lost her front door
        [4.2, (dt, t, first) => {
          if (first) {
            I.door.show(4, princess, princess.H);
            princess.face = 1;
          }
        }],
        // and there, that is her mother
        [3.6, (dt, t, first) => {
          if (first) {
            K.singNow();
            princess.show = 3;
            princess.face = 1;
            K.stand(girl, 'side', 1);
          }
          if (t > 0.4 && (soapT -= dt) <= 0) {
            soapT = 0.42;
            K.soap(x0 + 1.6 + R() * 2, 0.9 + R(), EDGE + 0.4, -0.35, 0.5);
          }
        }]
      ], begin);
    };
    const begin = () => {
      I.met = true;
      if (!past('mist')) reach('mist');
      princess.show = 0;
      cloud.her = null;
      K.lineUp([princess, K.sis(), uni]);
      I.to('mist');
    };

    /** a nice tree to lean on */
    const leanOn = () => {
      const z = K.sis(),
        [x, y] = AT.neck;
      I.to('film');
      seenTree = true;
      K.play({}, [
        [null, (dt, t, first) => {
          if (first) K.look(x + 1.9, y + 0.8, { span: 12.5, tall: 9, rise: 0.17, ly: 0.9 });
          const all = [K.go(girl, x + 0.72, y + 0.5, dt), K.go(z, x + 1.5, y + 0.8, dt, 2.8), K.go(princess, x + 2.6, y + 0.7, dt, 2.8), K.go(uni, x + 3.8, y + 0.9, dt, 2.8)];
          return all.every(Boolean);
        }],
        [2.6, (dt, t, first) => {
          if (first) {
            K.stand(girl, 'side', 1);
            K.stand(z, 'side', 1);
            K.stand(princess, 'side', -1);
            K.stand(uni, null, -1);
            sfx.sigh?.();
          }
          girl.lean = 0.16 * soft(0, 0.6, t);
        }],
        [2.4, (dt, t, first) => {
          if (first) sfx.whale?.(150);
          neck.lean = Math.sin(t * 5) * 0.03;
          if (t > 0.9) {
            girl.lean = 0;
            K.stand(girl, 'side', -1);
            K.stand(z, 'side', -1);
            princess.show = 1;
          }
        }],
        // off it goes, humming
        [4.2, (dt, t, first) => {
          if (first) {
            sfx.splash(1);
            sfx.hum?.(0.6);
            K.hop(2.4, all());
          }
          neck.lift = Math.sin(t * 3.2) * 0.12 + 0.12;
          neck.lean = Math.sin(t * 3.2) * 0.035;
          neck.x = x - 2.1 * soft(0, 3.6, t) * t * 0.9;
          if (Math.floor(t / 0.95) > Math.floor((t - dt) / 0.95)) sfx.splash(0.6);
        }],
        [2, (dt, t, first) => {
          if (first) {
            neck.g.visible = false;
            neck.solid.move(90, 90);
            K.stand(z, 'side', 1);
            princess.show = 0;
          }
          if (t > 0.6 && t < 0.6 + dt) sfx.giggle();
        }]
      ], () => {
        K.lineUp([princess, K.sis(), uni]);
        I.to('mist');
      });
    };

    /** a horn in the white, and a mane: the baby thinks it is mama. It is a tree in a pot */
    const greenOne = () => {
      const z = K.sis(),
        [x, y] = AT.green;
      I.to('film');
      seenGreen = true;
      K.play({}, [
        [null, (dt, t, first) => {
          if (first) K.look(x + 1.9, y + 1, { span: 10.5, tall: 8.5, rise: 0.15, ly: 1 });
          cloud.clear += (3.9 - cloud.clear) * Math.min(1, dt * 1.4);
          const all = [K.go(girl, x + 3.7, y + 1.3, dt), K.go(z, x + 4.7, y + 1.1, dt, 2.8), K.go(princess, x + 5.8, y + 1.2, dt, 2.8), K.go(uni, x + 2.9, y + 1.9, dt, 2.8)];
          return all.every(Boolean);
        }],
        // she sees it before the others do
        [1.9, (dt, t, first) => {
          if (first) {
            K.stand(girl, 'side', -1);
            K.stand(z, 'side', -1);
            K.stand(princess, 'side', -1);
            K.stand(uni, null, -1);
          }
          if (K.at(0.5, t, dt)) {
            uni.hopV = 3.2;
            sfx.squeak?.();
            confetti(uni.x - 0.2, 1.4, uni.z + 0.1, ['#f4a6c4', '#f8dde4'], 4, S.heartGeo, 0.8);
          }
          if (K.at(1.2, t, dt)) uni.hopV = 2.6;
        }],
        // and runs to it, and the white gives way
        [null, dt => {
          cloud.clear += (5.6 - cloud.clear) * Math.min(1, dt * 2);
          if (uni.hop < 0.02 && uni.x > x + 2) uni.hopV = 1.7;
          return K.go(uni, x + 1.35, y + 0.45, dt, 3.6);
        }],
        [2.4, (dt, t, first) => {
          if (first) K.stand(uni, null, -1);
          // (nose against it: it smells of leaves)
          uni.lean = 0.12 * soft(0.3, 0.8, t) - 0.12 * soft(1.4, 1.7, t);
          if (K.at(0.9, t, dt)) sfx.rustle();
          if (K.at(1.6, t, dt)) K.stand(uni, null, 1);
        }],
        [null, (dt, t, first) => {
          if (first) sfx.sigh?.();
          uni.lean = -0.08 * soft(0, 0.5, t);
          return t > 0.5 && K.go(girl, x + 2.35, y + 0.5, dt, 2);
        }],
        // a cheek against the baby's; and then it is funny
        [2.6, (dt, t, first) => {
          if (first) K.stand(girl, 'side', -1);
          girl.lean = 0.12 * soft(0, 0.5, t) - 0.12 * soft(1.5, 1.9, t);
          uni.lean = -0.08 * soft(1.4, 0.9, t);
          if (K.at(0.7, t, dt)) confetti(uni.x + 0.4, 1.3, uni.z + 0.1, ['#f4a6c4', '#f8dde4'], 4, S.heartGeo, 0.8);
          if (K.at(1.8, t, dt)) {
            sfx.giggle();
            uni.hopV = 2.6;
            girl.hopV = 1.6;
            z.hopV = 1.8;
          }
        }]
      ], () => {
        girl.lean = uni.lean = 0;
        K.lineUp([princess, K.sis(), uni]);
        I.to('mist');
      });
    };

    /** a door! the wrong one */
    const wrongDoor = () => {
      const z = K.sis(),
        q = quails[0],
        [x, y] = AT.hut;
      I.to('film');
      seenHut = true;
      if (seenTree && !past('deur')) reach('deur');
      K.play({}, [
        [null, (dt, t, first) => {
          if (first) {
            K.look(x - 0.9, y + 0.9, { span: 9.5, tall: 8.5, rise: 0.17, ly: 0.5 });
            princess.show = 2;
            princess.hopV = 3.2;
            sfx.giggle();
          }
          if (t > 0.7) princess.show = 0;
          const all = [K.go(girl, x - 2.1, y + 1.5, dt), K.go(z, x - 3, y + 1.3, dt, 2.8), K.go(uni, x - 4.2, y + 1.6, dt, 2.8), t > 0.6 && K.go(princess, x - 0.95, y + 1.15, dt, 2.8)];
          return all.every(Boolean);
        }],
        [1.5, (dt, t, first) => {
          if (first) {
            K.stand(girl, 'side', 1);
            K.stand(z, 'side', 1);
            K.stand(uni, null, 1);
            K.stand(princess, 'side', 1);
            princess.show = 3;
          }
          for (const s of [0.2, 0.5, 0.8]) if (t < s && t + dt >= s) sfx.knock?.();
        }],
        // open. Up and down it looks at her
        [3.4, (dt, t, first) => {
          if (first) {
            hut.open = true;
            sfx.door(true);
            princess.show = 0;
            q.g.visible = true;
            K.put(q, x + 0.05, y + 0.32);
            q.face = -1;
          }
          q.lean = t < 0.7 ? 0 : t < 1.6 ? 0.28 : t < 2.6 ? -0.2 : 0;
          if (t < 2.7 && t + dt >= 2.7) sfx.cluck();
        }],
        [1.6, (dt, t, first) => {
          if (first) {
            hut.open = false;
            q.g.visible = false;
            sfx.door(false);
            sfx.thud?.(0.6);
            princess.show = 1;
          }
        }],
        [1.8, (dt, t, first) => {
          if (first) {
            sfx.giggle();
            z.hopV = girl.hopV = 1.8;
            princess.show = 0;
            K.stand(princess, 'side', -1);
          }
        }]
      ], () => {
        K.lineUp([princess, K.sis(), uni]);
        I.to('mist');
      });
    };

    /* ---------------- the front door: it sticks ---------------- */
    const HERE = () => [[girl, -0.42], [K.sis(), 0.5], [princess, 1.42], [uni, -1.55]];
    const atDoor = () => {
      const z = K.sis();
      I.to('film');
      K.play({}, [
        [null, (dt, t, first) => {
          if (first) {
            K.look(0, DOORZ + 1.6, { span: 12.5, tall: 9, rise: 0.12, ly: 1.5 });
            princess.show = 2;
            princess.hopV = 3.4;
            sfx.cheer?.();
          }
          cloud.clear = Math.min(10, cloud.clear + dt * 2.4);
          const all = [K.go(girl, -1.7, DOORZ + 2.1, dt), K.go(z, -2.6, DOORZ + 2.3, dt, 2.8), K.go(uni, -3.9, DOORZ + 2.2, dt, 2.8), t > 0.9 && ((princess.show = 0), K.go(princess, 0.15, DOORZ + 0.85, dt, 2.6))];
          return all.every(Boolean);
        }],
        [1.2, (dt, t, first) => {
          if (!first) return;
          K.stand(girl, 'side', 1);
          K.stand(z, 'side', 1);
          K.stand(uni, null, 1);
          K.stand(princess, 'back');
          princess.show = 1;
          sfx.click?.();
        }],
        // she pushes. Nothing
        [1.7, (dt, t, first) => {
          for (const s of [0.1, 0.8])
            if (t <= s && t + dt > s) {
              princess.hopV = 1.2;
              sfx.thud?.(0.7);
            }
          L.house.set(0.012 * Math.max(0, Math.sin(t * 7)));
        }],
        [1.4, (dt, t, first) => {
          if (!first) return;
          L.house.set(0);
          K.stand(princess, 'side', -1);
          princess.show = 0;
        }],
        [null, dt => HERE().map(([f, x]) => K.go(f, x, DOORZ + 0.85, dt, 2.4)).every(Boolean)]
      ], push);
    };

    /** every tap is one push of all of them together. The castle swings like a real thing: a push as it goes away from
     *  them counts for more, but any tap gets it over in the end */
    const push = () => {
      let om = 0,
        n = 0,
        wait = 0,
        kick = 0,
        creak = 0;
      I.to('duw');
      const shove = who => {
        n++;
        wait = 0;
        kick = 1;
        om += 0.26 * (1 + 0.34 * n) * (om >= -0.02 ? 1.25 : 0.75) * (who ? 0.8 : 1);
        sfx.thud?.(0.8 + n * 0.1);
        if (n > 2) sfx.rumble?.(0.4);
        confetti((R() - 0.5) * 2, 0.15, DOORZ + 0.7, ['#e6dccb', '#d4bb8e'], 6, undefined, 1.2);
      };
      const toy = {
        rate: 1.1,
        look: [0, DOORZ + 0.9],
        shot: { span: 12.5, tall: 10, rise: 0.12, ly: 1.7, fx: 1, fz: 1, lag: 1, yaw: 0, dof: 0.4, range: 3 },
        touch() {
          shove();
          return true;
        },
        step(dt, q) {
          uni.busy = true;
          if (q?.act || (q && (q.y < 0 && !this.was))) shove();
          this.was = !!(q && q.y < 0);
          wait += dt;
          // (nobody pushes for a while: her sister does, with her back against it)
          if (wait > 5) shove(true);
          for (let i = 0; i < 4; i++) {
            const h = dt / 4;
            om += (-8 * L.house.lean - 0.9 * om) * h;
            L.house.set(L.house.lean + om * h);
            if (L.house.lean < 0) {
              L.house.set(0);
              if (om < -0.12) sfx.thud?.(0.5);
              om = Math.max(0, -om * 0.15);
            }
          }
          creak -= dt;
          if (Math.abs(om) > 0.12 && creak <= 0) {
            creak = 0.55;
            sfx.door(om > 0);
          }
          kick = Math.max(0, kick - dt * 3.4);
          // (the more it moves, the more of it there is to see)
          cloud.clear += (10 + Math.min(1, L.house.lean / 0.26) * 8 - cloud.clear) * Math.min(1, dt * 1.5);
          // the higher it leans, the more of it is in the picture
          const k = soft(0.02, 0.26, L.house.lean) * 0.75 + Math.min(0.25, n * 0.04);
          this.shot = { ...this.shot, span: mix(12.5, 33, k), ly: mix(1.7, 5, k), rise: mix(0.12, 0.07, k) };
          for (const [f, x] of HERE()) {
            f.x = x;
            f.z = DOORZ + 0.85 - 0.16 * Math.sin(kick * Math.PI) - L.house.lean * 0.7;
            K.stand(f, 'back');
            if (f.kid) f.poseName = 'up';
          }
          princess.show = 1;
          if (L.house.lean > 0.3) over(om);
        }
      };
      S.play(toy);
    };



    /* ---------------- whoomp ---------------- */
    const over = om0 => {
      const z = K.sis();
      let om = Math.max(0.35, om0),
        hit = 0;
      S.stopPlay();
      to('film');
      K.play({ rate: 1.6, clearAir: true }, [
        // it stands on its edge; and then it goes
        [null, (dt, t, first) => {
          if (first) {
            K.look(0, DOORZ - 2, { span: 42, tall: 24, rise: 0.17, ly: 6, dof: 0 });
            sfx.whistle?.(1.5);
          }
          for (const [f] of HERE()) f.kid && (f.poseName = 'up');
          cloud.clear += (24 - cloud.clear) * Math.min(1, dt * 2);
          om += 2.6 * Math.sin(L.house.lean) * dt;
          L.house.set(Math.min(1.5708, L.house.lean + om * dt));
          return L.house.lean >= 1.57;
        }],
        [2.9, (dt, t, first) => {
          if (first) {
            L.house.down();
            sfx.boom();
            sfx.rumble?.(1);
            setTimeout(() => sfx.whoosh(), 120);
            for (let i = 0; i < 7; i++) confetti(-7.5 + i * 2.5, 0.3, DOORZ - 1 - i * 2, ['#e6dccb', '#d4bb8e', '#fcf8f1'], 10, undefined, 3);
            K.hop(4.6, all());
            girl.poseName = z.poseName = null;
            princess.show = 2;
            K.look(0, DOORZ - 1, { span: 56, tall: 30, rise: 0.32, ly: 1.4, dof: 0 });
          }
          // it bounces once, a hand high
          L.house.set(1.5708 - 0.05 * Math.abs(Math.sin(t * 9)) * Math.exp(-t * 3.5));
          hit += dt;
          // (its ring begins where the clear air round them ended)
          cloud.clear = 0;
          cloud.her = GONE;
          I.blow(21 + hit * 23);
          if (K.at(0.5, t, dt)) {
            // (the ways and the gardens come out from under it)
            L.later.visible = true;
            I.settle();
            const [qx, qz] = [queen.x, queen.z];
            queen.floatY = undefined;
            K.bow(queen, [-2, 0.4, -24], [qx, 0.02, qz], 13, 4.2, () => {
              sfx.splash(1.6);
              S.drops?.(qx, 0.1, qz, 12, 1.4, 0, 0);
              confetti(qx, 0.4, qz, ['#8fc3cc', '#f6efe2', '#fffdf8'], 26, S.bitGeo, 3);
              K.singNow(0.7);
            });
            I.M.mattress?.fly?.();
            K.bow(quails[1], [-2.6, 0.4, -19], [-4.6, 0, -6.4], 4.6, 2.2, () => sfx.cluck());
            K.bow(quails[2], [2, 0.4, -19], [4.4, 0, -6.2], 5.4, 2.6, () => sfx.cluck());
          }
        }],
        // after the queen, in her tub, all the way to the lake
        [4.4, (dt, t, first) => {
          I.blow(21 + (hit += dt) * 23);
          const k = soft(0, 2.2, t);
          K.look(mix(0, queen.x + 1.5, k), mix(DOORZ - 1, queen.z + 1, k), { span: mix(56, 17, k), tall: 14, rise: 0.22, ly: mix(3.4, 0.9, soft(0.4, 2.2, t)), dof: 0 });
          K.film().rate = 2.8;
        }],
        // and last of all the king
        [5.4, (dt, t, first) => {
          const [x, y, zz] = I.M.king.seat();
          if (first) {
            king.floatY = undefined;
            I.blow(0, true);
            K.bow(king, [0, 0.4, -26], [x, y, zz], 11, 3.4, () => {
              sfx.rustle(2);
              sfx.boing?.();
              king.hopV = 2;
              king.show = 2;
              king.face = -1;
              I.M.king.sit();
            });
          }
          const k = soft(0, 2.6, t);
          K.look(mix(queen.x + 1.5, x - 1.4, k), mix(queen.z + 1, zz + 1.4, k), { span: mix(24, 14, k), tall: 13, rise: 0.17, ly: mix(3, 2.1, k), dof: 0 });
        }],
        // his beard comes down after him, all the way to where they stand
        [5.6, (dt, t, first) => {
          if (first) sfx.hoho?.();
          if (K.every(0.5, t, dt, first) && t < 4.6) sfx.rustle(0.7);
          I.M.king.roll(soft(0, 4.6, t));
          const [x, , zz] = I.M.king.seat(),
            k = soft(0.5, 4.8, t);
          K.look(mix(x - 1.4, 3, k), mix(zz + 1.4, DOORZ + 2.6, k), { span: 15, tall: 12, rise: 0.26, ly: mix(1.8, 0.5, k), dof: 0 });
        }],
        // the whole island, for the first time. Nobody does anything
        [7, (dt, t, first) => {
          if (!first) return;
          king.show = 1;
          princess.show = 1;
          for (const [f, x] of HERE()) {
            K.put(f, x * 1.15, DOORZ + 1.9);
            K.stand(f, 'back');
          }
          K.look(0, -5, { span: 82, tall: 50, rise: 0.44, ly: 0, dof: 0 });
          K.film().rate = 0.9;
        }],
        // oops
        [2.8, (dt, t, first) => {
          if (first) {
            K.look(0.2, DOORZ + 1.9, { span: 8.5, tall: 7.5, rise: 0.14, ly: 0.35, dof: 0.6 });
            K.film().rate = 1.3;
            K.stand(princess, 'side', -1);
            princess.show = 1;
            knob.g.visible = true;
            K.stand(girl, 'side', 1);
            K.stand(z, 'side', 1);
            K.stand(uni, null, 1);
          }
        }],
        [1.4, (dt, t, first) => first && [girl, z].forEach(f => K.stand(f, 'back'))],
        [1.5, (dt, t, first) => first && (K.stand(girl, 'side', 1), K.stand(z, 'side', -1))],
        [3.2, (dt, t, first) => {
          princess.show = 0;
          if (K.every(0.8, t, dt, first)) {
            sfx.giggle();
            K.hop(1.9, all());
          }
        }],
        // and then her unicorn thinks of it: up there her mama was to be, and there is no up there any more
        [4.6, (dt, t, first) => {
          if (first) {
            knob.g.visible = false;
            I.tower.show(4.4, uni, uni.H);
            K.stand(uni, null, 1);
            girl.view = z.view = 'side';
            girl.face = z.face = -1;
            K.look(-0.4, DOORZ + 1.9, { span: 9, tall: 8, rise: 0.14, ly: 0.8, dof: 0.5 });
          }
        }],
        [2.6, (dt, t, first) => {
          if (first) {
            [girl, z, princess, uni].forEach(f => K.stand(f, 'back'));
            K.look(0, DOORZ - 1.5, { span: 24, tall: 16, rise: 0.36, ly: 0.2, dof: 0.2 });
          }
        }],
        // something twitches at their feet
        [3, (dt, t, first) => {
          if (first) {
            [girl, z, princess, uni].forEach(f => K.stand(f, 'side', 1));
            K.look(1.6, DOORZ + 1.9, { span: 10, tall: 8, rise: 0.2, ly: 0.3, dof: 0.5 });
          }
          I.M.king.twitch(t % 1.5 < 0.7 ? 1 : 0);
          if (K.at(0.05, t, dt) || K.at(1.55, t, dt)) sfx.rustle(1.2);
        }]
      ], () => {
        cloud.k[0] = 0;
        cloud.her = null;
        reach('om');
        K.buttons(true);
        to('om');
      });
    };
    /** where the bubbles come from now */
    const goal = () => (!seenTree ? [AT.neck[0] + 1.4, AT.neck[1] + 0.7] : !seenHut ? [AT.hut[0] - 1.5, AT.hut[1] + 1.4] : [0, DOORZ + 1.6]);
    let best = 99,
      goalWas = '';
    return {
      arrive,
      begin,
      /** a start in the middle: what has been done already */
      seen: () => (seenTree = seenHut = seenGreen = true),
      info: () => ({ tries, seenGreen, seenTree, seenHut, idle: +idle.toFixed(1) }),
      step(dt) {
        const z = K.sis();
        if (S.playing()) return;
        if (I.stage === 'wei') {
          idle = girl.walking ? 0 : idle + dt;
          const side = girl.x > 0.8 ? -1.15 : 1.15;
          if (idle > 26 && z.poseName !== 'wijs') {
            // (she stands about: her sister runs to the mist and points at it)
            if (K.go(z, clamp(girl.x + 1.4, -4, 5), EDGE + 1.2, dt, 3)) {
              K.stand(z, 'side', 1);
              z.poseName = 'wijs';
              z.hopV = 2.4;
              sfx.giggle();
            }
          } else if (idle < 26) {
            z.poseName = null;
            const d = Math.hypot(z.x - girl.x - side, z.z - girl.z - 0.25);
            if (d > (z.follows ? 0.1 : 0.8)) z.follows = !run(z, girl.x + side, girl.z + 0.25, dt, 3);
            else K.walks(z, false);
          }
          if (girl.z < EDGE + 0.3) {
            z.poseName = null;
            if (tries) together();
            else alone();
          }
          return;
        }
        // through the white
        uni.busy = true;
        cloud.her = null;
        cloud.clear += (4.6 - cloud.clear) * Math.min(1, dt * 1.2);
        const [gx, gz] = goal(),
          d = Math.hypot(gx - girl.x, gz - girl.z),
          key = gx + ',' + gz;
        if (key !== goalWas) {
          goalWas = key;
          best = d;
          idle = 0;
        }
        // (idle: how long she has not come nearer)
        if (d < best - 0.5) {
          best = d;
          idle = 0;
        } else idle += dt;
        leads = idle > 22 ? 1 : 0;
        if (leads) {
          // the princess goes in front, and looks round for them
          const px = girl.x + ((gx - girl.x) / d) * Math.min(d, 2),
            pz = girl.z + ((gz - girl.z) / d) * Math.min(d, 2);
          if (Math.hypot(px - princess.x, pz - princess.z) > 0.5) K.go(princess, px, pz, dt, 3);
          else K.stand(princess, 'side', girl.x > princess.x ? 1 : -1);
          K.row([[z, 1.05], [uni, 2.3]], dt);
        } else K.row([[princess, 1.05], [z, 1.95], [uni, 2.8]], dt);
        // the bubbles: out of the white, from there, towards her
        if ((soapT -= dt) <= 0) {
          const more = idle > 9;
          soapT = more ? 0.45 : 0.9;
          const a = Math.atan2(gz - girl.z, gx - girl.x) + (R() - 0.5) * 0.5,
            far = Math.min(d + 0.6, 4.1);
          K.soap(girl.x + Math.cos(a) * far, 0.7 + R() * 0.9, girl.z + Math.sin(a) * far, -Math.cos(a) * 0.42, -Math.sin(a) * 0.42, (more ? 0.2 : 0.14) + R() * 0.12);
        }
        if (!seenGreen && !past('deur') && Math.hypot(girl.x - AT.green[0], girl.z - AT.green[1]) < 5.4) greenOne();
        else if (!seenTree && !past('deur') && Math.hypot(girl.x - AT.neck[0], girl.z - AT.neck[1]) < 5) leanOn();
        else if (!seenHut && Math.hypot(girl.x - AT.hut[0], girl.z - AT.hut[1]) < 3.4) wrongDoor();
        else if (girl.z < DOORZ + 3.8 && Math.abs(girl.x) < 7) atDoor();
      }
    };
}
