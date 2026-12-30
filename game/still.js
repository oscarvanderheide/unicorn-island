// What nobody sees costs nothing: two sums three.js makes sixty times a second for every piece of paper, made only where they can matter. The picture
// is the same to the last dot. A phone's processor used more for a picture than its graphics chip did (docs/plan/build.md, "A cool phone").
import { THREE } from './kit.js';

const PLAIN = THREE.Object3D.prototype.updateMatrixWorld,
  ADD = THREE.Object3D.prototype.add;

/** Where every piece stands: only a piece that moved, and what is in it, is worked out again. Whether it moved is read from its own matrix, so
 *  code that works one out by itself in between changes nothing. Only the renderer's own round goes this way */
export function movedOnly(scene) {
  // (one put into another group stands somewhere else without having moved itself)
  THREE.Object3D.prototype.add = function (...them) {
    ADD.apply(this, them);
    for (const o of them) if (o?.isObject3D) o.matrixWorldNeedsUpdate = true;
    return this;
  };
  const walk = (o, force) => {
    if (o.updateMatrixWorld !== PLAIN) return void o.updateMatrixWorld(force);
    if (!o.matrixAutoUpdate) {
      // (its matrix is written by hand)
      force = true;
    } else {
      const m = o.matrix.elements,
        p = o.position,
        s = o.scale,
        q = o.quaternion,
        { x, y, z, w } = q,
        x2 = x + x,
        y2 = y + y,
        z2 = z + z,
        xx = x * x2,
        xy = x * y2,
        xz = x * z2,
        yy = y * y2,
        yz = y * z2,
        zz = z * z2,
        wx = w * x2,
        wy = w * y2,
        wz = w * z2;
      if (
        m[12] !== p.x ||
        m[13] !== p.y ||
        m[14] !== p.z ||
        m[0] !== (1 - (yy + zz)) * s.x ||
        m[1] !== (xy + wz) * s.x ||
        m[2] !== (xz - wy) * s.x ||
        m[4] !== (xy - wz) * s.y ||
        m[5] !== (1 - (xx + zz)) * s.y ||
        m[6] !== (yz + wx) * s.y ||
        m[8] !== (xz + wy) * s.z ||
        m[9] !== (yz - wx) * s.z ||
        m[10] !== (1 - (xx + yy)) * s.z
      ) {
        o.updateMatrix();
        force = true;
      }
    }
    if (force || o.matrixWorldNeedsUpdate) {
      o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix);
      o.matrixWorldNeedsUpdate = false;
      force = true;
    }
    const kids = o.children;
    for (let i = 0; i < kids.length; i++) if (force || kids[i].matrixWorldAutoUpdate === true) walk(kids[i], force);
  };
  scene.updateMatrixWorld = function (force) {
    if (force || this.matrixAutoUpdate || this.matrixWorldNeedsUpdate) return PLAIN.call(this, force);
    for (const o of this.children) if (o.matrixWorldAutoUpdate === true) walk(o, false);
  };
}

/** The sun's sheet of shadows is forty steps wide and the picture shows a part of it: what throws its shadow wholly outside the picture is not
 *  drawn on it. `view`: the planes of the camera's picture, as they are when the sheet is drawn; `low()`: nothing that a shadow falls on lies lower */
export function shadowsInView(light, view, low) {
  const sheet = light.shadow.getFrustum(),
    ball = new THREE.Sphere(),
    a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    way = new THREE.Vector3();
  const inView = {
    on: true,
    intersectsObject(o) {
      if (!sheet.intersectsObject(o)) return false;
      if (!inView.on) return true;
      if (o.boundingSphere !== undefined) ball.copy(o.boundingSphere);
      else ball.copy(o.geometry.boundingSphere);
      ball.applyMatrix4(o.matrixWorld);
      // (the ball it fits in, drawn out along the light down to the lowest ground: beside one of the picture's edges with both its ends, it is outside)
      const c = ball.center,
        // (a little more: a shadow's edge is soft)
        r = ball.radius + 0.3;
      way.subVectors(a.setFromMatrixPosition(light.target.matrixWorld), b.setFromMatrixPosition(light.matrixWorld)).normalize();
      if (way.y > -0.05) return true;
      const end = b.copy(c).addScaledVector(way, Math.max(0, (c.y + r - low()) / -way.y));
      for (const p of view.planes) if (p.distanceToPoint(c) < -r && p.distanceToPoint(end) < -r) return false;
      return true;
    }
  };
  light.shadow.getFrustum = () => inView;
  return inView;
}
