// What there is to play with at the fair besides the teacups: the crank of the gumball machine by the sweet shop (gumball.js,
// fair-street.js), and the ball bath on the garden's lawn. Both stand there in blank paper from the beginning.
//   the bath     deep enough to wade in (fair-bath.js), with an elephant in the hedge behind it that sprays the balls (fair-elephant.js)
//   the machine  a turn of its crank and a gumball rolls to her over the open street; chewed, it is a bubble that lifts her off her feet
import { gumballs } from './gumball.js';
import { bath } from './fair-bath.js';
import { armadillo } from './fair-armadillo.js';
import { elephant } from './fair-elephant.js';

export function fairPlay(S, fair, machine) {
  const { sfx } = S,
    pit = bath(S, fair),
    green = elephant(S, fair, pit.pit),
    dillo = armadillo(S, fair, pit.pit);
  /* ---------------- the machine's crank ---------------- */
  const gums = gumballs(S, machine);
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
      dillo.step(o.dt);
    },
    toys: { ...pit.toys, ...green.toys, ...dillo.toys, kauwgom: { state: gums.state } },
    spots: { ...pit.spots, ...green.spots, ...dillo.spots, ...gums.spots }
  };
}
