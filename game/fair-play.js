// What there is to play with at the fair besides the teacups: the crank of the gumball machine by the sweet shop (gumball.js,
// fair-street.js), and the ball bath on the garden's lawn. Both stand there in blank paper from the beginning.
//   the bath     deep enough to wade in (fair-bath.js), with an elephant in the hedge behind it that sprays the balls (fair-elephant.js)
//   the ice house  in the street's first house on the right she makes an ice cream of her own (fair-ice.js)
//   the party house  the street's first house on the left, where clothes are sold (fairshop.js)
//   the machine  a turn of its crank and a gumball rolls to her over the open street; chewed, it is a bubble that lifts her off her feet
import { gumballs } from './gumball.js';
import { bath } from './fair-bath.js';
import { elephant } from './fair-elephant.js';
import { iceHouse } from './fair-ice.js';
import { fairShop } from './fairshop.js';

/** how a ride comes to rest after a tap: from the pace `v` it has, over `d` more, never faster. It goes on as it was and then eases
 *  off, so that it stands still after `time` seconds (sooner for a short way). Call the result every frame: { by, v, done } */
export function coast(v, d, time = 3.2) {
  const brake = d <= (v * time) / 2 ? (2 * d) / v : Math.max(0.6, 2 * (time - d / v)),
    hold = Math.max(0, d / v - brake / 2);
  let t = 0,
    gone = 0;
  return dt => {
    t += dt;
    const u = Math.min(brake, Math.max(0, t - hold)),
      s = t < hold ? v * t : v * hold + (v / 2) * (u + (brake / Math.PI) * Math.sin((Math.PI * u) / brake)),
      by = s - gone,
      done = t >= hold + brake;
    gone = s;
    return {
      by: done ? by + d - s : by,
      v: done ? 0 : t < hold ? v : (v / 2) * (1 + Math.cos((Math.PI * u) / brake)),
      done
    };
  };
}

export function fairPlay(S, fair, machine) {
  const { sfx } = S,
    pit = bath(S, fair),
    green = elephant(S, fair, pit.pit);
  /* ---------------- the machine's crank ---------------- */
  const gums = gumballs(S, machine),
    ice = iceHouse(S, fair),
    outfits = fairShop(S, fair);
  for (const g of machine.faces)
    S.tap(
      g,
      () => {
        if (!fair.white()) return gums.crank();
        // (stiff card: it knocks, and somebody laughs)
        sfx.knock();
        setTimeout(() => sfx.giggle(), 300);
      },
      'kauwgomautomaat'
    );

  return {
    step(o) {
      gums.step(o);
      pit.step(o.dt);
      green.step(o.dt);
      ice.step(o.dt);
      outfits.step(o.dt);
    },
    toys: { ...pit.toys, ...green.toys, kauwgom: { state: gums.state }, ijshuis: ice.toy, feesthuis: outfits.toy },
    spots: { ...pit.spots, ...green.spots, ...gums.spots, ...ice.spots, ...outfits.spots }
  };
}
